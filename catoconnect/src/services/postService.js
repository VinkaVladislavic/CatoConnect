import { apiRequest } from '../lib/api'
import {
    uploadPostImage,
    deletePostImages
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

export async function updatePost(postId, postData) {
    return await apiRequest(
        `posts?id=eq.${postId}`,
        'PATCH',
        postData
    )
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