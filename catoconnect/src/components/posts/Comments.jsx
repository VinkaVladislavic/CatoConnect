import { useEffect, useState } from 'react'
import Avatar from '../common/Avatar'
import {
    acceptAnswer,
    removeAcceptedAnswer
} from '../../services/postService'

import {
    getComments,
    createComment,
    deleteComment
} from '../../services/interactionService'

    function Comments({
        postId,
        user,
        onChanged,
        isQuestion,
        isPostOwner,
        acceptedCommentId
    }) {
    const [comments, setComments] = useState([])
    const [content, setContent] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false

        async function loadComments() {
            try {
                const data = await getComments(postId)

                if (!ignore) {
                    setComments(data)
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

        loadComments()

        return () => {
            ignore = true
        }
    }, [postId])

    async function refreshComments() {
        const data = await getComments(postId)
        setComments(data)
        await onChanged()
    }

    async function handleSubmit(event) {
        event.preventDefault()

        if (!content.trim()) return

        setSaving(true)
        setError('')

        try {
            await createComment(
                postId,
                user.id,
                content.trim()
            )

            setContent('')
            await refreshComments()

        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(commentId) {
        if (!window.confirm('¿Eliminar comentario?')) return

        setSaving(true)
        setError('')

        try {
            await deleteComment(commentId)
            await refreshComments()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }


    async function handleAcceptAnswer(commentId) {
        setSaving(true)
        setError('')

        try {
            if (acceptedCommentId === commentId) {
                await removeAcceptedAnswer(postId)
            } else {
                await acceptAnswer(postId, commentId)
            }

            await onChanged()

        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }
    return (
        <section className="comments">

            <h4 className="comments__title">
                Comentarios
            </h4>

            {loading ? (
                <p>Cargando comentarios...</p>
            ) : comments.length === 0 ? (
                <p className="comments__empty">
                    Sé el primero en comentar.
                </p>
            ) : (
                comments.map(comment => (
                    <article
                            key={comment.id}
                            className={`comment ${
                                acceptedCommentId === comment.id
                                    ? 'comment--accepted'
                                    : ''
                            }`}
                        >
                        <Avatar
                            name={comment.profiles?.full_name}
                            path={comment.profiles?.avatar_path}
                            version={comment.profiles?.updated_at}
                            size="small"
                        />

                        <div className="comment__body">

                            <div className="comment__bubble">

                                <strong className="comment__author">
                                    {comment.profiles?.full_name}
                                </strong>

                                {acceptedCommentId === comment.id && (
                                    <span className="comment__accepted-label">
                                        ✓ Respuesta aceptada
                                    </span>
                                )}

                                <p className="comment__content">
                                    {comment.content}
                                </p>

                            </div>

                            <div className="comment__metadata">

                                <span>
                                    {new Date(comment.created_at)
                                        .toLocaleString('es-BO')}
                                </span>

                                {comment.user_id === user.id && (
                                    <button
                                        type="button"
                                        className="post-card__action post-card__action--danger"
                                        disabled={saving}
                                        onClick={() => handleDelete(comment.id)}
                                    >
                                        Eliminar
                                    </button>
                                )}

                                {isQuestion && isPostOwner && (
                                    <button
                                        type="button"
                                        className="comment__accept"
                                        disabled={saving}
                                        onClick={() => handleAcceptAnswer(comment.id)}
                                    >
                                        {acceptedCommentId === comment.id
                                            ? 'Retirar aceptación'
                                            : 'Aceptar respuesta'}
                                    </button>
                                )}

                            </div>

                        </div>

                    </article>
                ))
            )}

            {error && (
                <p className="feed__error" role="alert">
                    {error}
                </p>
            )}

            <form
                className="comments__form"
                onSubmit={handleSubmit}
            >
                <input
                    className="comments__input"
                    placeholder="Escribe un comentario..."
                    aria-label="Escribir comentario"
                    value={content}
                    maxLength={1000}
                    onChange={e => setContent(e.target.value)}
                    disabled={saving}
                />

                <button
                    type="submit"
                    className="feed__button"
                    disabled={saving || !content.trim()}
                >
                    Enviar
                </button>

            </form>

        </section>
    )
}

export default Comments