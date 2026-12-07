import { useState } from 'react'
import Comments from './Comments'

import {
    addLike,
    removeLike,
    addFavorite,
    removeFavorite
} from '../../services/interactionService'

function PostInteractions({ post, user, onChanged }) {
    const [showComments, setShowComments] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const liked = post.likes?.some(
        like => like.user_id === user.id
    ) ?? false

    const saved = post.favorites?.some(
        favorite => favorite.user_id === user.id
    ) ?? false

    const likeCount = post.likes?.length ?? 0

    const commentCount =
        post.comments?.[0]?.count ?? 0

    async function handleLike() {
        setLoading(true)
        setError('')

        try {
            if (liked) {
                await removeLike(post.id, user.id)
            } else {
                await addLike(post.id, user.id)
            }

            await onChanged()

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    async function handleFavorite() {
        setLoading(true)
        setError('')

        try {
            if (saved) {
                await removeFavorite(post.id, user.id)
            } else {
                await addFavorite(post.id, user.id)
            }

            await onChanged()

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="post-interactions">

            <div className="post-interactions__counts">
                <span>{likeCount} Me gusta</span>
                <span>{commentCount} comentarios</span>
            </div>

            <div className="post-interactions__buttons">

                <button
                    type="button"
                    className={`post-interactions__button ${
                        liked
                            ? 'post-interactions__button--liked'
                            : ''
                    }`}
                    aria-pressed={liked}
                    disabled={loading}
                    onClick={handleLike}
                >
                    {liked ? '♥' : '♡'} Me gusta
                </button>

                <button
                    type="button"
                    className="post-interactions__button"
                    aria-expanded={showComments}
                    onClick={() =>
                        setShowComments(!showComments)
                    }
                >
                    💬 Comentar
                </button>

                <button
                    type="button"
                    className={`post-interactions__button ${
                        saved
                            ? 'post-interactions__button--saved'
                            : ''
                    }`}
                    aria-pressed={saved}
                    disabled={loading}
                    onClick={handleFavorite}
                >
                    {saved ? '★ Guardado' : '☆ Guardar'}
                </button>

            </div>

            {error && (
                <p className="feed__error" role="alert">
                    {error}
                </p>
            )}

            {showComments && (
                <Comments
                    postId={post.id}
                    user={user}
                    onChanged={onChanged}
                    isQuestion={post.categories?.name === 'Preguntas'}
                    isPostOwner={post.user_id === user.id}
                    acceptedCommentId={post.accepted_comment_id}
                />
            )}

        </section>
    )
}

export default PostInteractions