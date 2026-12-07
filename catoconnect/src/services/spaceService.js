import { apiRequest } from '../lib/api'

export async function getSpaces() {
    return await apiRequest(
        'spaces?select=*,campuses(name),space_members(count)&order=name.asc'
    )
}

export async function getMySpaces(userId) {
    const data = await apiRequest(
        `space_members?user_id=eq.${userId}&select=space_id`
    )

    return data.map(item => item.space_id)
}

export async function joinSpace(spaceId, userId) {
    return await apiRequest(
        'space_members',
        'POST',
        {
            space_id: spaceId,
            user_id: userId
        }
    )
}

export async function leaveSpace(spaceId, userId) {
    return await apiRequest(
        `space_members?space_id=eq.${spaceId}&user_id=eq.${userId}`,
        'DELETE'
    )
}

export async function getUserSpaces(userId) {
    const data = await apiRequest(
        `space_members?user_id=eq.${userId}&select=joined_at,spaces(id,name,description,type,campuses(name))&order=joined_at.desc`
    )

    return data
        .filter(item => item.spaces)
        .map(item => ({
            ...item.spaces,
            joined_at: item.joined_at
        }))
}

export async function createSpace(spaceData) {
    return await apiRequest('spaces', 'POST', spaceData)
}