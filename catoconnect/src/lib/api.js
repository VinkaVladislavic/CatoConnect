import { supabase } from './supabase'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export async function apiRequest(
    endpoint,
    method = 'GET', //default
    body = null
) {
    const { data, error } = await supabase.auth.getSession() //SDK

    if (error) throw error

    const token = data.session?.access_token

    const headers = {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json'
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    const options = {
        method,
        headers
    }

    if (body !== null) {
        options.body = JSON.stringify(body)
    }

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/${endpoint}`,
        options
    )

    if (!response.ok) { //manejo de errores
        const errorData = await response.json()

        throw new Error(
            errorData.message || 'Error en la solicitud'
        )
    }

    if (response.status === 204) {
        return null
    }

    const text = await response.text()

    return text ? JSON.parse(text) : null
}