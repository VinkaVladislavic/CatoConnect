import { useState, useEffect } from 'react'
import { getProfile } from '../../services/profileService'
import ProfileSpaces from './ProfileSpaces'
import Avatar from '../common/Avatar'
import EditProfile from './EditProfile'
import './Profile.css'

function Profile({ user, onProfileUpdated }) {
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [editing, setEditing] = useState(false)

    useEffect(() => {
        async function loadProfile() {
            try {
                const data = await getProfile(user.id)
                setProfile(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        loadProfile()
    }, [user.id])

    async function handleProfileUpdated() {
        const data = await getProfile(user.id)
        setProfile(data)
        onProfileUpdated(data)
        setEditing(false)
    }

    if (loading) {
        return (
            <p className="profile__status">Cargando perfil...</p>
        )
    }

    if (error) {
        return (
            <p className="profile__status profile__status--error">{error}</p>
        )
    }

    if (!profile) {
        return (
            <p className="profile__status">
                No se encontró el perfil.
            </p>
        )
    }

    if (editing) {
        return (
            <EditProfile
                profile={profile}
                onCancel={() => setEditing(false)}
                onSaved={handleProfileUpdated}
            />
        )
    }

    const campus = profile.campus_careers?.campuses?.name

    const career = profile.campus_careers?.careers?.name

    return (
        <main className="profile">
            <section className="profile__card">
                <div className="profile__cover"></div>
                <div className="profile__content">
                    <div className="profile__header">
                        <Avatar
                            name={profile.full_name}
                            path={profile.avatar_path}
                            size="large"
                            version={profile.updated_at}
                        />
                        <div className="profile__identity">
                            <h1 className="profile__name">
                                {profile.full_name}
                            </h1>
                            <p className="profile__career">
                                {career || 'Carrera sin registrar'}
                            </p>
                            <span className="profile__badge">
                                {profile.academic_status === 'alumni'
                                    ? 'Exalumno'
                                    : 'Estudiante'}
                            </span>
                        </div>

                        <button className="profile__button" onClick={() => setEditing(true)}>
                            Editar perfil
                        </button>
                    </div>

                    <section className="profile__section">
                        <h2 className="profile__subtitle">Sobre mí</h2>
                        <p className="profile__bio">
                            {profile.bio || 'Todavía no has agregado una biografía.'}
                        </p>
                    </section>

                    <section className="profile__section">
                        <h2 className="profile__subtitle">Información académica</h2>
                        <div className="profile__info">
                            <div className="profile__info-item">
                                <span>Correo institucional</span>
                                <strong>{user.email}</strong>
                            </div>
                            <div className="profile__info-item">
                                <span>Sede universitaria</span>
                                <strong>
                                    {campus || 'Sin registrar'}
                                </strong>
                            </div>
                            <div className="profile__info-item">
                                <span>Carrera universitaria</span>
                                <strong>
                                    {career || 'Sin registrar'}
                                </strong>
                            </div>
                        </div>
                    </section>
                </div>
            </section>
            <ProfileSpaces
                key={user.id}
                userId={user.id}
            />
        </main>
    )
}

export default Profile