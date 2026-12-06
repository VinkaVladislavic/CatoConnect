import { apiRequest } from '../lib/api'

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
        `posts?select=*,profiles!posts_user_id_fkey(full_name,avatar_path,updated_at),categories(name),likes(user_id),favorites(user_id),comments(count)&${spaceFilter}&order=created_at.desc,id.desc`
    )
}

export async function createPost(postData) {
    return await apiRequest(
        'posts',
        'POST',
        postData
    )
}

export async function updatePost(postId, postData) {
    return await apiRequest(
        `posts?id=eq.${postId}`,
        'PATCH',
        postData
    )
}

export async function deletePost(postId) {
    return await apiRequest(
        `posts?id=eq.${postId}`,
        'DELETE'
    )
}