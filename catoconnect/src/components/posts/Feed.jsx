import { useEffect, useState } from 'react'
import {
    getPosts,
    getCategories
} from '../../services/postService'

import CreatePost from './CreatePost'
import PostCard from './PostCard'
import './Feed.css'

const PAGE_SIZE = 10

function Feed({
    user,
    profile,
    spaceId = null,
    canPublish = true
}) {
    const [posts, setPosts] = useState([])
    const [categories, setCategories] = useState([])

    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const [page, setPage] = useState(1)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [onlyFavorites, setOnlyFavorites] = useState(false)
    const [onlyUnanswered, setOnlyUnanswered] = useState(false)

    useEffect(() => {
        let ignore = false

        async function loadData() {
            try {
                const [postsData, categoriesData] =
                    await Promise.all([
                        getPosts(spaceId),
                        getCategories()
                    ])

                if (!ignore) {
                    setPosts(postsData)
                    setCategories(categoriesData)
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

        loadData()

        return () => {
            ignore = true
        }
    }, [spaceId])

    async function refreshPosts() {
        setError('')

        try {
            const data = await getPosts(spaceId)
            setPosts(data)
        } catch (err) {
            setError(err.message)
        }
    }

    const filteredPosts = posts.filter(post => {
        const query = search.trim().toLowerCase()

        const matchesSearch =
            post.content.toLowerCase().includes(query) ||
            (post.profiles?.full_name || '')
                .toLowerCase()
                .includes(query)

        const matchesCategory =
            category === 'all' ||
            String(post.category_id) === category
        const matchesFavorites =
            !onlyFavorites ||
            post.favorites?.some(
                favorite => favorite.user_id === user.id
        )
        const matchesUnanswered =
            !onlyUnanswered ||
            (
                post.categories?.name === 'Preguntas' &&
                !post.accepted_comment_id
            )
        return matchesSearch && matchesCategory && matchesFavorites && matchesUnanswered
    })

    const totalPages = Math.max(
        1,
        Math.ceil(filteredPosts.length / PAGE_SIZE)
    )

    const currentPage = Math.min(page, totalPages)

    const visiblePosts = filteredPosts.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    )

    function handleSearch(event) {
        setSearch(event.target.value)
        setPage(1)
    }

    function handleCategory(event) {
        setCategory(event.target.value)
        setPage(1)
    }

    function clearFilters() {
        setSearch('')
        setCategory('all')
        setOnlyFavorites(false)
        setOnlyUnanswered(false)
        setPage(1)
    }

    if (loading) {
        return (
            <p className="feed__status">
                Cargando publicaciones...
            </p>
        )
    }

    return (
        <section className="feed">

            {!spaceId && (
                <header className="feed__header">
                    <h1>Comunidad universitaria</h1>
                    <p>Comparte, aprende y conecta.</p>
                </header>
            )}

            {canPublish ? (
                <CreatePost
                    user={user}
                    profile={profile}
                    categories={categories}
                    spaceId={spaceId}
                    onCreated={async () => {
                        clearFilters()
                        await refreshPosts()
                    }}
                />
            ) : (
                <p className="feed__status">
                    Únete a este espacio para publicar.
                </p>
            )}

            <div className="feed__toolbar">

                <input
                    className="feed__search"
                    type="search"
                    placeholder="Buscar publicaciones..."
                    aria-label="Buscar publicaciones"
                    value={search}
                    onChange={handleSearch}
                />

                <select
                    className="feed__select"
                    aria-label="Filtrar por categoría"
                    value={category}
                    onChange={handleCategory}
                >
                    <option value="all">
                        Todas las categorías
                    </option>

                    {categories.map(item => (
                        <option
                            key={item.id}
                            value={item.id}
                        >
                            {item.name}
                        </option>
                    ))}
                </select>
                <label className="feed__favorites">
                    <input
                        type="checkbox"
                        checked={onlyFavorites}
                        onChange={e => {
                            setOnlyFavorites(e.target.checked)
                            setPage(1)
                        }}
                    />

                    Solo guardados
                </label>
                <label className="feed__favorites">
                    <input
                        type="checkbox"
                        checked={onlyUnanswered}
                        onChange={e => {
                            setOnlyUnanswered(e.target.checked)
                            setPage(1)
                        }}
                    />

                    Preguntas sin resolver
                </label>
                <button
                    className="feed__button feed__button--secondary"
                    type="button"
                    onClick={clearFilters}
                >
                    Limpiar
                </button>

            </div>

            {error && (
                <p className="feed__error" role="alert">
                    {error}
                </p>
            )}

            <p className="feed__results">
                {filteredPosts.length} publicaciones
            </p>

            <div className="feed__list">

                {visiblePosts.length === 0 ? (
                    <p className="feed__status">
                        No se encontraron publicaciones.
                    </p>
                ) : (
                    visiblePosts.map(post => (
                        <PostCard
                            key={post.id}
                            post={post}
                            user={user}
                            categories={categories}
                            onChanged={refreshPosts}
                        />
                    ))
                )}

            </div>

            {totalPages > 1 && (
                <div className="feed__pagination">

                    <button
                        className="feed__button"
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => setPage(currentPage - 1)}
                    >
                        Anterior
                    </button>

                    <span>
                        {currentPage} de {totalPages}
                    </span>

                    <button
                        className="feed__button"
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(currentPage + 1)}
                    >
                        Siguiente
                    </button>

                </div>
            )}

        </section>
    )
}

export default Feed