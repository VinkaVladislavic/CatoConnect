import { apiRequest } from '../lib/api'

export async function getProfile(userId) {
    const data = await apiRequest(
        `profiles?id=eq.${userId}&select=*,campus_careers(campuses(name),careers(name))`
    )

    return data[0] || null
}

export async function updateProfile(userId, profileData) {
    return await apiRequest(
        `profiles?id=eq.${userId}`,
        'PATCH',
        profileData
    )
}