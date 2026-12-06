import { supabase } from '../lib/supabase';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export async function registerUser(
    email,
    password,
    name,
    campusId,
    careerId
) {
    const response = await fetch(
        `${SUPABASE_URL}/auth/v1/signup`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                apikey: SUPABASE_KEY
            },
            body: JSON.stringify({
                email,
                password,
                data: {
                    nombre: name,
                    campus_id: Number(campusId),
                    career_id: Number(careerId)
                }
            })
        }
    )

    const data = await response.json()

    if (!response.ok) {
        throw new Error(
            data.msg ||
            data.message ||
            data.error_description ||
            'Error al registrar usuario'
        )
    }

    if (data.access_token && data.refresh_token) {
        const { data: sessionData, error } =
            await supabase.auth.setSession({
                access_token: data.access_token,
                refresh_token: data.refresh_token
            })

        if (error) throw error

        return sessionData
    }

    return {
        user: data.user || data,
        session: null
    }
}

export async function loginUser(email, password) {
    const response = await fetch(
        `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                apikey: SUPABASE_KEY
            },
            body: JSON.stringify({
                email,
                password
            })
        }
    )

    const data = await response.json()

    if (!response.ok) {
        throw new Error(
            data.msg ||
            data.message ||
            data.error_description ||
            'Error al iniciar sesión'
        )
    }

    const { data: sessionData, error } =
        await supabase.auth.setSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token
        })

    if (error) throw error

    return sessionData
}

export async function logOut() {
  const { error } = await supabase.auth.signOut()

  if (error) throw error
}

export async function obtainSession() {
  const { data, error } = await supabase.auth.getSession()

  if (error) throw error

  return data.session
}

export async function recoverPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(
        email,
        {
            redirectTo: `${window.location.origin}/`
        }
    )

    if (error) throw error
}

export async function updatePassword(password) {
    const { data, error } = await supabase.auth.updateUser({
        password
    })

    if (error) throw error

    return data
}