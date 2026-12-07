import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { getProfile } from './services/profileService'

import RecoverPassword from './components/authentication/RecoverPassword'
import ResetPassword from './components/authentication/ResetPassword'
import Footer from './components/layout/Footer'

import BrandPanel from './components/branding/BrandPanel'
import Login from './components/authentication/Login'
import Registro from './components/authentication/Register'
import Navbar from './components/layout/Navbar'
import Feed from './components/posts/Feed'
import Profile from './components/profile/Profile'
import Spaces from './components/spaces/Spaces'

import './index.css'
import './App.css'

function App() {
    const [vista, setVista] = useState('login')
    const [pagina, setPagina] = useState('inicio')
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [profile, setProfile] = useState(null)
    const [recovering, setRecovering] = useState(false)

    const currentProfile =
        profile?.id === user?.id ? profile : null

    useEffect(() => {
        supabase.auth.getSession().then(({ data, error }) => {
            if (error) {
                console.error('Error al consultar la sesión:', error)
            } else {
                setUser(data.session?.user ?? null)
            }

            setLoading(false)
        })

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange((event, session) => {

                setUser(session?.user ?? null)
                setLoading(false)

                if (event === 'PASSWORD_RECOVERY') {
                    setRecovering(true)
                }

                if (!session) {
                    setProfile(null)
                    setPagina('inicio')
                    setVista('login')
                    setRecovering(false)
                }
            })

        return () => subscription.unsubscribe()
    }, [])

    useEffect(() => {
        if (!user?.id) return

        let ignore = false

        async function loadProfile() {
            try {
                const data = await getProfile(user.id)

                if (!ignore) {
                    setProfile(data)
                }

            } catch (error) {
                console.error(
                    'Error al cargar el perfil:',
                    error.message
                )
            }
        }

        loadProfile()

        return () => {
            ignore = true
        }
    }, [user?.id])

    function handleNavigate(nextPage) {
        setPagina(nextPage)

        window.scrollTo({
            top: 0,
            behavior: 'instant'
        })
    }

    if (loading) {
        return (
            <p className="auth-page__loading">
                Cargando CatoConnect...
            </p>
        )
    }

    if (recovering) {
        return (
            <main className="auth-page">

                <BrandPanel />

                <ResetPassword
                    onCompleted={() => {
                        setRecovering(false)
                        setVista('login')
                    }}
                />

            </main>
        )
    }

    if (user) {
        return (
            <div className="app-shell">

                <Navbar
                    user={user}
                    profile={currentProfile}
                    page={pagina}
                    onNavigate={handleNavigate}
                />

                <div className="app-shell__content">

                    {pagina === 'inicio' && (
                        <Feed
                            key={`general-${user.id}`}
                            user={user}
                            profile={currentProfile}
                        />
                    )}

                    {pagina === 'espacios' && (
                        <Spaces
                            key={user.id}
                            user={user}
                            profile={currentProfile}
                        />
                    )}

                    {pagina === 'perfil' && (
                        <Profile
                            key={user.id}
                            user={user}
                            onProfileUpdated={setProfile}
                        />
                    )}

                </div>

                <Footer onNavigate={handleNavigate} />

            </div>
        )
    }

    return (
        <main className="auth-page">

            <BrandPanel />

            {vista === 'login' && (
                <Login
                    onRegister={() => setVista('registro')}
                    onRecover={() => setVista('recuperar')}
                />
            )}

            {vista === 'registro' && (
                <Registro
                    onLogin={() => setVista('login')}
                />
            )}

            {vista === 'recuperar' && (
                <RecoverPassword
                    onLogin={() => setVista('login')}
                />
            )}

        </main>
    )
}

export default App