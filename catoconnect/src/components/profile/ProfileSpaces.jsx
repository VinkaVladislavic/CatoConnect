import { useEffect, useState } from 'react'
import { getUserSpaces } from '../../services/spaceService'
import './ProfileSpaces.css'

const SPACE_TYPES = {
    career: {
        icon: '🎓',
        label: 'Carrera'
    },
    subject: {
        icon: '📚',
        label: 'Materia'
    },
    interest: {
        icon: '👥',
        label: 'Interés'
    }
}

function ProfileSpaces({ userId }) {
    const [spaces, setSpaces] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false

        async function loadSpaces() {
            try {
                const data = await getUserSpaces(userId)

                if (!ignore) {
                    setSpaces(data)
                }

            } catch (err) {
                if (!ignore) {
                    setError(err.message)
                }
            } finally {
                if (!ignore) {
                    setLoading(false)
                }
            }
        }

        loadSpaces()

        return () => {
            ignore = true
        }
    }, [userId])

    return (
        <section className="profile-spaces">

            <div className="profile-spaces__header">

                <h2 className="profile-spaces__title">
                    Mis comunidades
                </h2>

                <span className="profile-spaces__count">
                    {spaces.length}
                </span>

            </div>

            {loading ? (
                <p className="profile-spaces__status">
                    Cargando comunidades...
                </p>
            ) : error ? (
                <p className="profile-spaces__error">
                    {error}
                </p>
            ) : spaces.length === 0 ? (
                <div className="profile-spaces__empty">

                    <span>👥</span>

                    <p>
                        Todavía no perteneces a ninguna comunidad.
                    </p>

                    <small>
                        Explora los espacios y conecta con otros estudiantes.
                    </small>

                </div>
            ) : (
                <div className="profile-spaces__grid">

                    {spaces.map(space => {
                        const type = SPACE_TYPES[space.type]

                        return (
                            <article
                                key={space.id}
                                className="profile-spaces__card"
                            >
                                <div
                                    className={`profile-spaces__icon profile-spaces__icon--${space.type}`}
                                >
                                    {type?.icon || '👥'}
                                </div>

                                <div className="profile-spaces__info">

                                    <h3 className="profile-spaces__name">
                                        {space.name}
                                    </h3>

                                    <span className="profile-spaces__type">
                                        {type?.label}

                                        {space.campuses?.name &&
                                            ` · ${space.campuses.name}`}
                                    </span>

                                    <span className="profile-spaces__date">
                                        Miembro desde {
                                            new Date(space.joined_at)
                                                .toLocaleDateString('es-BO')
                                        }
                                    </span>

                                </div>

                            </article>
                        )
                    })}

                </div>
            )}

        </section>
    )
}

export default ProfileSpaces