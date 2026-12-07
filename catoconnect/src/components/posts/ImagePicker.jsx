import { useEffect, useState, useRef } from 'react'
import {
    validatePostImage
} from '../../services/storageService'

function ImagePreview({ file }) {
    const imageRef = useRef(null)

    useEffect(() => {
        const url = URL.createObjectURL(file)
        const image = imageRef.current

        if (image) {
            image.src = url
        }

        return () => {
            URL.revokeObjectURL(url)
        }
    }, [file])

    return (
        <img
            ref={imageRef}
            className="image-picker__image"
            alt={file.name}
        />
    )
}

function ImagePicker({
    images,
    onChange,
    disabled,
    maxImages = 5
}) {
    const [error, setError] = useState('')

    function handleSelect(event) {
        const selectedFiles = Array.from(
            event.target.files
        )

        setError('')

        try {
            if (images.length + selectedFiles.length > maxImages) {
                throw new Error(
                    `Solo puedes agregar hasta ${maxImages} imágenes nuevas`
                )
            }

            selectedFiles.forEach(validatePostImage)

            onChange([
                ...images,
                ...selectedFiles
            ])

        } catch (err) {
            setError(err.message)
        }

        event.target.value = ''
    }

    function removeImage(index) {
        onChange(
            images.filter((_, i) => i !== index)
        )
    }

    return (
        <div className="image-picker">

            <label className="image-picker__label">

                📷 Agregar imágenes ({images.length}/{maxImages})

                <input
                    className="image-picker__input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={disabled || images.length >= maxImages}
                    onChange={handleSelect}
                />

            </label>

            {error && (
                <p className="feed__error" role="alert">
                    {error}
                </p>
            )}

            {images.length > 0 && (
                <div className="image-picker__grid">

                    {images.map((file, index) => (
                        <div
                            key={`${file.name}-${file.lastModified}-${index}`}
                            className="image-picker__preview"
                        >
                            <ImagePreview file={file} />

                            <button
                                type="button"
                                className="image-picker__remove"
                                aria-label={`Eliminar imagen ${index + 1}`}
                                disabled={disabled}
                                onClick={() => removeImage(index)}
                            >
                                ×
                            </button>

                        </div>
                    ))}

                </div>
            )}

        </div>
    )
}

export default ImagePicker