import { useState } from 'react'
import Avatar from '../common/Avatar'
import { createPost } from '../../services/postService'
import ImagePicker from './ImagePicker'

function CreatePost({
    user,
    profile,
    categories,
    spaceId,
    onCreated
}) {
    const [content, setContent] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [images, setImages] = useState([])

    const selectedCategory =
        categoryId || categories[0]?.id || ''

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')

        if (!content.trim() && images.length === 0) {
            setError('Agrega texto o al menos una imagen')
            return
        }

        if (!selectedCategory) {
            setError('Selecciona una categoría')
            return
        }

        setLoading(true)

        try {
            await createPost({
                user_id: user.id,
                space_id: spaceId ?? null,
                category_id: Number(selectedCategory),
                content: content.trim()
            }, images)

            setContent('')
            setCategoryId('')
            setImages([])

            await onCreated()

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form
            className="create-post"
            onSubmit={handleSubmit}
        >
            <div className="create-post__header">

                <Avatar
                    name={profile?.full_name || 'Usuario'}
                    path={profile?.avatar_path}
                    version={profile?.updated_at}
                    size="small"
                />

                <h2>Crear publicación</h2>

            </div>

            <textarea
                className="create-post__textarea"
                placeholder="¿Qué quieres compartir con la comunidad?"
                aria-label="Contenido de la publicación"
                value={content}
                onChange={e => setContent(e.target.value)}
                maxLength={3000}
                rows={4}
                disabled={loading}
            />

            <span className="create-post__counter">
                {content.length}/3000
            </span>
            <ImagePicker
                images={images}
                onChange={setImages}
                disabled={loading}
            />
            {error && (
                <p className="feed__error" role="alert">
                    {error}
                </p>
            )}

            <div className="create-post__actions">

                <select
                    className="feed__select"
                    aria-label="Categoría de la publicación"
                    value={selectedCategory}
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

                <button
                    className="feed__button"
                    type="submit"
                    disabled={
                        loading ||
                        (!content.trim() && images.length === 0) ||
                        !selectedCategory
                    }
                >
                    {loading ? 'Publicando...' : 'Publicar'}
                </button>

            </div>

        </form>
    )
}

export default CreatePost