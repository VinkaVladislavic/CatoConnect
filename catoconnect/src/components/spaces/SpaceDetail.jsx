import Feed from '../posts/Feed'

function SpaceDetail({
    space,
    user,
    profile,
    joined,
    loading,
    error,
    onBack,
    onToggleMembership
}) {
    const memberCount =
        space.space_members?.[0]?.count ?? 0

    return (
        <main className="spaces">

            <button
                type="button"
                className="spaces__back"
                onClick={onBack}
            >
                ← Volver a espacios
            </button>

            <section className="space-detail">

                <div
                    className={`space-detail__cover space-card__cover--${space.type}`}
                />

                <div className="space-detail__content">
                    <h1 className="spaces__title">
                        {space.name}
                    </h1>
                    <p className="spaces__description">
                        {space.description}
                    </p>
                    <p>
                        {space.campuses?.name || 'Todas las sedes'}
                        {' · '}
                        {memberCount} miembros
                    </p>
                    <button
                        type="button"
                        className="spaces__button"
                        disabled={loading}
                        onClick={() => onToggleMembership(space.id)}
                    >
                        {loading
                            ? 'Procesando...'
                            : joined
                                ? 'Abandonar espacio'
                                : 'Unirme al espacio'}
                    </button>
                    {error && (
                        <p className="spaces__error" role="alert">
                            {error}
                        </p>
                    )}
                </div>
            </section>

            <Feed
                key={space.id}
                user={user}
                profile={profile}
                spaceId={space.id}
                canPublish={joined}
            />
        </main>
    )
}

export default SpaceDetail