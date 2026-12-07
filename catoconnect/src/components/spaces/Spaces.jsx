import { useEffect, useState } from 'react'
import {
    getSpaces,
    getMySpaces,
    joinSpace,
    leaveSpace
} from '../../services/spaceService'

import SpaceCard from './SpaceCard'
import SpaceDetail from './SpaceDetail'
import CreateSpace from './CreateSpace'
import './Spaces.css'

const FILTERS = [
    { id: 'all', label: 'Todos' },
    { id: 'mine', label: 'Mis espacios' },
    { id: 'career', label: 'Carreras' },
    { id: 'subject', label: 'Materias' },
    { id: 'interest', label: 'Intereses' }
]

function Spaces({ user, profile }) {
    const [spaces, setSpaces] = useState([])
    const [mySpaces, setMySpaces] = useState([])

    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [processingId, setProcessingId] = useState(null)
    const [selectedSpaceId, setSelectedSpaceId] = useState(null)
    const [showCreateSpace, setShowCreateSpace] = useState(false)

    const isAdmin =
        profile?.id === user.id &&
        profile?.role === 'admin'

    useEffect(() => {
        let ignore = false

        async function loadSpaces() {
            try {
                const [spacesData, memberships] =
                    await Promise.all([
                        getSpaces(),
                        getMySpaces(user.id)
                    ])

                if (!ignore) {
                    setSpaces(spacesData)
                    setMySpaces(memberships)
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
    }, [user.id])

    async function handleToggleMembership(spaceId) {
        if (processingId) return

        setError('')
        setProcessingId(spaceId)

        try {
            if (mySpaces.includes(spaceId)) {
                await leaveSpace(spaceId, user.id)
            } else {
                await joinSpace(spaceId, user.id)
            }

            const [spacesData, memberships] =
                await Promise.all([
                    getSpaces(),
                    getMySpaces(user.id)
                ])

            setSpaces(spacesData)
            setMySpaces(memberships)

        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingId(null)
        }
    }

    async function handleSpaceCreated() {
        setShowCreateSpace(false)
        setSearch('')
        setFilter('all')
        setError('')

        try {
            const data = await getSpaces()
            setSpaces(data)

        } catch (err) {
            setError(
                'El espacio fue creado, pero no se pudo actualizar la lista: ' +
                err.message
            )
        }
    }

    const filteredSpaces = spaces.filter(space => {
        const query = search.trim().toLowerCase()

        const matchesSearch =
            space.name.toLowerCase().includes(query) ||
            (space.description || '')
                .toLowerCase()
                .includes(query)

        const matchesFilter =
            filter === 'all' ||
            (filter === 'mine'
                ? mySpaces.includes(space.id)
                : space.type === filter)

        return matchesSearch && matchesFilter
    })

    const selectedSpace = spaces.find(
        space => space.id === selectedSpaceId
    )

    if (loading) {
        return (
            <p className="spaces__status">
                Cargando espacios...
            </p>
        )
    }

    if (selectedSpace) {
        return (
            <SpaceDetail
                space={selectedSpace}
                user={user}
                profile={profile}
                joined={mySpaces.includes(selectedSpace.id)}
                loading={processingId !== null}
                error={error}
                onBack={() => setSelectedSpaceId(null)}
                onToggleMembership={handleToggleMembership}
            />
        )
    }

    return (
        <main className="spaces">

            <header className="spaces__header">

                <div className="spaces__heading">

                    <h1 className="spaces__title">
                        Espacios universitarios
                    </h1>

                    <p className="spaces__description">
                        Aprende, comparte y conecta con tu comunidad.
                    </p>

                </div>

                {isAdmin && (
                    <button
                        type="button"
                        className="spaces__create-button"
                        onClick={() => setShowCreateSpace(true)}
                        disabled={showCreateSpace}
                    >
                        + Crear espacio
                    </button>
                )}

            </header>

            {isAdmin && showCreateSpace && (
                <CreateSpace
                    onCreated={handleSpaceCreated}
                    onCancel={() => setShowCreateSpace(false)}
                />
            )}

            <section className="spaces__toolbar">

                <input
                    className="spaces__search"
                    type="search"
                    placeholder="Buscar espacios..."
                    aria-label="Buscar espacios"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <div className="spaces__filters">

                    {FILTERS.map(item => (
                        <button
                            key={item.id}
                            type="button"
                            className={`spaces__filter ${
                                filter === item.id
                                    ? 'spaces__filter--active'
                                    : ''
                            }`}
                            onClick={() => setFilter(item.id)}
                        >
                            {item.label}
                        </button>
                    ))}

                </div>

            </section>

            {error && (
                <p className="spaces__error" role="alert">
                    {error}
                </p>
            )}

            <p className="spaces__results">
                {filteredSpaces.length} espacios encontrados
            </p>

            {filteredSpaces.length === 0 ? (
                <p className="spaces__status">
                    No se encontraron espacios.
                </p>
            ) : (
                <section className="spaces__grid">

                    {filteredSpaces.map(space => (
                        <SpaceCard
                            key={space.id}
                            space={space}
                            joined={mySpaces.includes(space.id)}
                            loading={processingId !== null}
                            onToggleMembership={handleToggleMembership}
                            onOpen={space => setSelectedSpaceId(space.id)}
                        />
                    ))}

                </section>
            )}

        </main>
    )
}

export default Spaces