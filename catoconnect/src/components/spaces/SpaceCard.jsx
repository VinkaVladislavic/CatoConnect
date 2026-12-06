const SPACE_TYPES = {
    career: {
        label: 'Carrera',
        icon: '🎓'
    },
    subject: {
        label: 'Materia',
        icon: '📚'
    },
    interest: {
        label: 'Interés',
        icon: '👥'
    }
}

function SpaceCard({
    space,
    joined,
    loading,
    onToggleMembership,
    onOpen
}) {
    const type = SPACE_TYPES[space.type]
    const memberCount =
        space.space_members?.[0]?.count ?? 0
    return (
        <article className="space-card">
            <div
                className={`space-card__cover space-card__cover--${space.type}`}
            >
                <span className="space-card__icon">
                    {type.icon}
                </span>
            </div>

            <div className="space-card__content">
                <div className="space-card__metadata">
                    <span className="space-card__type">
                        {type.label}
                    </span>
                    <span>
                        {space.campuses?.name || 'Todas las sedes'}
                    </span>
                </div>

                <h2 className="space-card__title">
                    {space.name}
                </h2>

                <p className="space-card__description">
                    {space.description}
                </p>

                <p className="space-card__members">
                    {memberCount} {memberCount === 1
                        ? 'miembro'
                        : 'miembros'}
                </p>

                <div className="space-card__actions">

                    <button
                        type="button"
                        className="spaces__button"
                        onClick={() => onOpen(space)}
                    >
                        Ver espacio
                    </button>

                    <button
                        type="button"
                        className="spaces__button spaces__button--secondary"
                        disabled={loading}
                        onClick={() => onToggleMembership(space.id)}
                    >
                        {loading
                            ? 'Procesando...'
                            : joined
                                ? 'Abandonar'
                                : 'Unirme'}
                    </button>
                </div>
            </div>
        </article>
    )
}

export default SpaceCard