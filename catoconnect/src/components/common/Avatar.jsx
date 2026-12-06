import { useState, useEffect } from 'react'
import { getAvatarUrl } from '../../services/storageService'
import './Avatar.css'

function Avatar({
    name = 'Usuario',
    path,
    size = 'medium',
    version = ''
}) {
    const [imageUrl, setImageUrl] = useState(null)

    useEffect(() => {
        let ignore = false
        async function loadAvatar() {
            try {
                const url = await getAvatarUrl(path)
                if (!ignore) {
                    setImageUrl(url)
                }
            } catch (error) {
                console.error(error.message)
                if (!ignore) {
                    setImageUrl(null)
                }
            }
        }

        loadAvatar()

        return () => {
            ignore = true
        }
    }, [path, version])

    const initials = (name.trim() || 'Usuario')
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0])
        .join('')
        .toUpperCase()

    return (
        <div className={`avatar avatar--${size}`}>
            {path && imageUrl ? (
                <img
                    className="avatar__image"
                    src={imageUrl}
                    alt={`Foto de perfil de ${name}`}
                    onError={() => setImageUrl(null)}
                />
            ) : (
                <span className="avatar__initials">
                    {initials}
                </span>
            )}
        </div>
    )
}

export default Avatar