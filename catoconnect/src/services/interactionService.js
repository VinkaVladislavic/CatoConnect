import { apiRequest } from '../lib/api'

// Comentarios
export async function getComments(postId) {
    return await apiRequest(
        `comments?post_id=eq.${postId}&select=*,profiles!comments_user_id_fkey(full_name,avatar_path,updated_at)&order=created_at.asc`
    )
}

export async function createComment(postId, userId, content) {
    return await apiRequest('comments', 'POST', {
        post_id: postId,
        user_id: userId,
        content
    })
}

export async function deleteComment(commentId) {
    return await apiRequest(
        `comments?id=eq.${commentId}`,
        'DELETE'
    )
}

// Likes
export async function addLike(postId, userId) {
    return await apiRequest('likes', 'POST', {
        post_id: postId,
        user_id: userId
    })
}

export async function removeLike(postId, userId) {
    return await apiRequest(
        `likes?post_id=eq.${postId}&user_id=eq.${userId}`,
        'DELETE'
    )
}

export async function addFavorite(postId, userId) {
    return await apiRequest('favorites', 'POST', {
        post_id: postId,
        user_id: userId
    })
}

export async function removeFavorite(postId, userId) {
    return await apiRequest(
        `favorites?post_id=eq.${postId}&user_id=eq.${userId}`,
        'DELETE'
    )
}