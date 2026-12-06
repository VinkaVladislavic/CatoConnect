import { useState } from 'react'
import Avatar from '../common/Avatar'
import {
    updatePost,
    deletePost
} from '../../services/postService'
import PostInteractions from './PostInteractions'
import PostGallery from './PostGallery'

function PostCard({
    post,
    user,
    categories,
    onChanged
}) {
    const [editing, setEditing] = useState(false)
    const [content, setContent] = useState(post.content)
    const [categoryId, setCategoryId] = useState(post.category_id)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const isOwner = post.user_id === user.id
    const hasImages = (post.post_attachments?.length ?? 0) > 0

    const isQuestion = post.categories?.name === 'Preguntas'

    const isResolved = isQuestion && Boolean(post.accepted_comment_id)

    const date = new Date(post.created_at)
        .toLocaleString('es-BO', {
            dateStyle: 'medium',
            timeStyle: 'short'
        })

    function handleEdit() {
        setContent(post.content)
        setCategoryId(post.category_id)
        setError('')
        setEditing(true)
    }

    async function handleSave(event) {
        event.preventDefault()

        if (!content.trim() && !hasImages) return

        setLoading(true)
        setError('')

        try {
            await updatePost(post.id, {
                content: content.trim(),
                category_id: Number(categoryId)
            })

            setEditing(false)
            await onChanged()

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    async function handleDelete() {
        const confirmed = window.confirm(
            '¿Deseas eliminar esta publicación?'
        )

        if (!confirmed) return

        setLoading(true)
        setError('')

        try {
            await deletePost(post.id)
            await onChanged()

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <article className="post-card">

            <header className="post-card__header">

                <Avatar
                    name={post.profiles?.full_name || 'Usuario'}
                    path={post.profiles?.avatar_path}
                    version={post.profiles?.updated_at}
                    size="small"
                />

                <div className="post-card__author">

                    <h3 className="post-card__name">
                        {post.profiles?.full_name || 'Usuario'}
                    </h3>

                    <span className="post-card__date">
                        {date}
                    </span>

                </div>

                <div className="post-card__badges">

                    <span className="post-card__category">
                        {post.categories?.name}
                    </span>

                    {isQuestion && (
                        <span
                            className={`post-card__question-status ${
                                isResolved
                                    ? 'post-card__question-status--resolved'
                                    : 'post-card__question-status--pending'
                            }`}
                        >
                            {isResolved
                                ? '✓ Resuelta'
                                : 'Sin resolver'}
                        </span>
                    )}

                </div>

            </header>

            {editing ? (
                <form
                    className="post-card__editor"
                    onSubmit={handleSave}
                >
                    <textarea
                        className="create-post__textarea"
                        aria-label="Editar publicación"
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        maxLength={3000}
                        rows={4}
                        disabled={loading}
                    />

                    <select
                        className="feed__select"
                        aria-label="Categoría"
                        value={categoryId}
                        onChange={e => setCategoryId(e.target.value)}
                        disabled={loading}
                    >
                        {categories.map(category => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <div className="post-card__actions">

                        <button
                            className="feed__button"
                            type="submit"
                            disabled={loading || (!content.trim() && !hasImages)}
                        >
                            Guardar
                        </button>

                        <button
                            className="feed__button feed__button--secondary"
                            type="button"
                            disabled={loading}
                            onClick={() => setEditing(false)}
                        >
                            Cancelar
                        </button>

                    </div>
                </form>
            ) : (
                <>
                    {post.content && (
                        <p className="post-card__content">
                            {post.content}
                        </p>
                    )}

                    <PostGallery
                        attachments={post.post_attachments}
                    />
                </>
            )}

            {error && (
                <p className="feed__error" role="alert">
                    {error}
                </p>
            )}

            {isOwner && !editing && (
                <div className="post-card__actions">

                    <button
                        className="post-card__action"
                        type="button"
                        disabled={loading}
                        onClick={handleEdit}
                    >
                        Editar
                    </button>

                    <button
                        className="post-card__action post-card__action--danger"
                        type="button"
                        disabled={loading}
                        onClick={handleDelete}
                    >
                        Eliminar
                    </button>

                </div>
            )}

            {!editing && (
                <PostInteractions
                    post={post}
                    user={user}
                    onChanged={onChanged}
                />
            )}

        </article>
    )
}

export default PostCard