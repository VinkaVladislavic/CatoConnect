import { apiRequest } from '../lib/api'

export async function getCampuses() {
    return await apiRequest(
        'campuses?select=id,name&active=eq.true&order=name.asc'
    )
}

export async function getCareersByCampus(campusId) {
    const data = await apiRequest(
        `campus_careers?campus_id=eq.${campusId}&select=careers!inner(id,name)&careers.active=eq.true`
    )

    return data
        .map(item => item.careers)
        .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getSubjects() {
    return await apiRequest(
        'subjects?select=id,name&active=eq.true&order=name.asc'
    )
}