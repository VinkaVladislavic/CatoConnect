import { supabase } from '../lib/supabase'

export async function uploadAvatar(userId, file) {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
        throw new Error(
            'Solo se permiten imágenes JPG, PNG y WEBP'
        )
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new Error(
            'La imagen no puede superar los 5 MB'
        )
    }

    const filePath = `${userId}/avatar`

    const { error } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
            upsert: true,
            contentType: file.type,
            cacheControl: '0'
        })

    if (error) throw error

    return filePath
}

export async function getAvatarUrl(filePath) {
    if (!filePath) return null
    const { data, error } = await supabase.storage
        .from('avatars')
        .createSignedUrl(filePath, 3600)
    if (error) throw error

    return data.signedUrl
}

export function validatePostImage(file) {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
        throw new Error(
            'Solo se permiten imágenes JPG, PNG y WEBP'
        )
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new Error(
            'Cada imagen debe pesar menos de 5 MB'
        )
    }
}

export async function uploadPostImage(userId, postId, file) {
    validatePostImage(file)

    const extensions = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    }

    const extension = extensions[file.type]

    const filePath =
        `${userId}/${postId}/${crypto.randomUUID()}.${extension}`

    const { error } = await supabase.storage
        .from('post-images')
        .upload(filePath, file, {
            contentType: file.type,
            upsert: false
        })

    if (error) throw error

    return filePath
}

export async function getPostImageUrl(filePath) {
    const { data, error } = await supabase.storage
        .from('post-images')
        .createSignedUrl(filePath, 3600)

    if (error) throw error

    return data.signedUrl
}

export async function deletePostImages(filePaths) {
    if (filePaths.length === 0) return

    const { error } = await supabase.storage
        .from('post-images')
        .remove(filePaths)

    if (error) throw error
}