import { useEffect, useState } from 'react'
import {
    getPostImageUrl
} from '../../services/storageService'

function PostImage({ attachment, onOpen }) {
    const [url, setUrl] = useState(null)
    const [error, setError] = useState(false)

    useEffect(() => {
        let ignore = false

        async function loadImage() {
            try {
                const imageUrl = await getPostImageUrl(
                    attachment.file_path
                )

                if (!ignore) {
                    setUrl(imageUrl)
                }

            } catch {
                if (!ignore) {
                    setError(true)
                }
            }
        }

        loadImage()

        return () => {
            ignore = true
        }
    }, [attachment.file_path])

    if (error) {
        return (
            <p className="post-gallery__status">
                Imagen no disponible
            </p>
        )
    }

    if (!url) {
        return (
            <p className="post-gallery__status">
                Cargando imagen...
            </p>
        )
    }

    return (
        <button
            type="button"
            className="post-gallery__item"
            onClick={() => onOpen(url)}
            aria-label="Ampliar imagen"
        >
            <img
                className="post-gallery__image"
                src={url}
                alt="Imagen de la publicación"
                loading="lazy"
                onError={() => setError(true)}
            />
        </button>
    )
}

function PostGallery({ attachments = [] }) {
    const [selectedImage, setSelectedImage] = useState(null)

    const sortedAttachments = [...attachments].sort(
        (a, b) => a.position - b.position
    )

    if (attachments.length === 0) return null

    return (
        <>
            <div
                className={`post-gallery ${
                    attachments.length === 1
                        ? 'post-gallery--single'
                        : ''
                }`}
            >
                {sortedAttachments.map(attachment => (
                    <PostImage
                        key={attachment.id}
                        attachment={attachment}
                        onOpen={setSelectedImage}
                    />
                ))}
            </div>

            {selectedImage && (
                <div
                    className="post-gallery__overlay"
                    onClick={() => setSelectedImage(null)}
                >
                    <button
                        type="button"
                        className="post-gallery__close"
                        aria-label="Cerrar imagen"
                        onClick={() => setSelectedImage(null)}
                    >
                        ×
                    </button>

                    <img
                        className="post-gallery__expanded"
                        src={selectedImage}
                        alt="Imagen ampliada"
                        onClick={event => event.stopPropagation()}
                    />
                </div>
            )}
        </>
    )
}

export default PostGallery