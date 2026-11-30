import { supabase } from '../lib/supabase';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

//Registrar usuario mediante fetch
export async function registerUser(email, password, name) {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_KEY
        },
        body: JSON.stringify({
            email,
            password,
            data: {
                nombre: name
            }
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.msg || data.message || 'Error al registrar usuario');
    }

    if (data.access_token && data.refresh_token) {
        const { data: sessionData, error } = await supabase.auth.setSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token
        });

        if (error) throw error;

        return sessionData;
    }

    return {
        user: data.user || data,
        session: null
    };
}

//Iniciar sesión mediante SDK
export async function loginUser(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) throw error;

    return data;
}

//Cerrar sesión mediante SDK
export async function logOut() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
}

//Obtener sesión mediante SDK
export async function obtainSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    return data.session;
}
