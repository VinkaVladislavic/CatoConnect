import { apiRequest } from '../lib/api'
import {
    uploadPostImage,
    deletePostImages,
    validatePostImage
} from './storageService'

export async function getCategories() {
    return await apiRequest(
        'categories?select=*&order=id.asc'
    )
}

export async function getPosts(spaceId = null) {
    const spaceFilter = spaceId
        ? `space_id=eq.${spaceId}`
        : 'space_id=is.null'

    return await apiRequest(
        `posts?select=*,profiles!posts_user_id_fkey(full_name,avatar_path,updated_at),categories(name),likes(user_id),favorites(user_id),comments!comments_post_id_fkey(count),post_attachments(id,file_path,position)&${spaceFilter}&order=created_at.desc,id.desc`
    )
}

export async function createPost(postData, images = []) {
    if (!postData.content.trim() && images.length === 0) {
        throw new Error('Agrega texto o una imagen')
    }

    if (images.length > 5) {
        throw new Error('Solo puedes agregar hasta 5 imágenes')
    }

    const postId = crypto.randomUUID()
    const uploadedPaths = []

    await apiRequest('posts', 'POST', {
        ...postData,
        id: postId
    })

    try {
        const attachments = []

        for (let i = 0; i < images.length; i++) {
            const filePath = await uploadPostImage(
                postData.user_id,
                postId,
                images[i]
            )

            uploadedPaths.push(filePath)

            attachments.push({
                post_id: postId,
                file_path: filePath,
                position: i + 1
            })
        }

        if (attachments.length > 0) {
            await apiRequest(
                'post_attachments',
                'POST',
                attachments
            )
        }

    } catch (error) {
        try {
            await deletePostImages(uploadedPaths)
        } catch (cleanupError) {
            console.error(cleanupError.message)
        }

        try {
            await apiRequest(
                `posts?id=eq.${postId}`,
                'DELETE'
            )
        } catch (cleanupError) {
            console.error(cleanupError.message)
        }

        throw error
    }

    return postId
}

export async function updatePost(
    postId,
    postData,
    userId,
    existingImages = null,
    newImages = []
) {
    if (existingImages === null) {
        return await apiRequest(
            `posts?id=eq.${postId}`,
            'PATCH',
            postData
        )
    }

    const totalImages =
        existingImages.length + newImages.length

    if (!postData.content.trim() && totalImages === 0) {
        throw new Error('Agrega texto o al menos una imagen')
    }

    if (totalImages > 5) {
        throw new Error('Solo puedes agregar hasta 5 imágenes')
    }

    newImages.forEach(validatePostImage)

    const originalImages = await apiRequest(
        `post_attachments?post_id=eq.${postId}&select=id,file_path,position`
    )

    const keptIds = existingImages.map(image => image.id)

    const removedImages = originalImages.filter(
        image => !keptIds.includes(image.id)
    )

    const keptImages = originalImages.filter(
        image => keptIds.includes(image.id)
    )

    const occupiedPositions = keptImages.map(
        image => image.position
    )

    const availablePositions = [1, 2, 3, 4, 5].filter(
        position => !occupiedPositions.includes(position)
    )

    const uploadedPaths = []
    const newAttachments = []

    try {
        for (let i = 0; i < newImages.length; i++) {
            const filePath = await uploadPostImage(
                userId,
                postId,
                newImages[i]
            )

            uploadedPaths.push(filePath)

            newAttachments.push({
                post_id: postId,
                file_path: filePath,
                position: availablePositions[i]
            })
        }
    } catch (error) {
        try {
            await deletePostImages(uploadedPaths)
        } catch (cleanupError) {
            console.error(cleanupError.message)
        }

        throw error
    }

    try {
        await apiRequest(
            'rpc/update_post_with_attachments',
            'POST',
            {
                p_post_id: postId,
                p_content: postData.content,
                p_category_id: postData.category_id,
                p_keep_ids: keptIds,
                p_new_attachments: newAttachments
            }
        )
    } catch (error) {
        try {
            const currentImages = await apiRequest(
                `post_attachments?post_id=eq.${postId}&select=file_path`
            )

            const registeredPaths = currentImages.map(
                image => image.file_path
            )

            const unusedPaths = uploadedPaths.filter(
                path => !registeredPaths.includes(path)
            )

            await deletePostImages(unusedPaths)

        } catch (cleanupError) {
            console.error(cleanupError.message)
        }

        throw error
    }

    try {
        await deletePostImages(
            removedImages.map(image => image.file_path)
        )
    } catch (error) {
        console.error(
            'No se pudieron eliminar los archivos anteriores:',
            error.message
        )
    }
}

export async function deletePost(postId) {
    const attachments = await apiRequest(
        `post_attachments?post_id=eq.${postId}&select=file_path`
    )

    const filePaths = attachments.map(
        attachment => attachment.file_path
    )

    await apiRequest(
        `posts?id=eq.${postId}`,
        'DELETE'
    )

    try {
        await deletePostImages(filePaths)
    } catch (error) {
        console.error(
            'No se pudieron eliminar los archivos:',
            error.message
        )
    }
}
export async function acceptAnswer(postId, commentId) {
    return await apiRequest(
        `posts?id=eq.${postId}`,
        'PATCH',
        {
            accepted_comment_id: commentId
        }
    )
}

export async function removeAcceptedAnswer(postId) {
    return await apiRequest(
        `posts?id=eq.${postId}`,
        'PATCH',
        {
            accepted_comment_id: null
        }
    )
}