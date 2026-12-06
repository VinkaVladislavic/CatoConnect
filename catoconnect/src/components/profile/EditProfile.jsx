import { useState, useEffect } from 'react'
import { getCampuses, getCareersByCampus } from '../../services/academicService'
import { updateProfile } from '../../services/profileService'
import { uploadAvatar } from '../../services/storageService'
import Avatar from '../common/Avatar'

function EditProfile({ profile, onCancel, onSaved }) {
    const [name, setName] = useState(profile.full_name)
    const [bio, setBio] = useState(profile.bio || '')
    const [campusId, setCampusId] = useState(String(profile.campus_id ?? ''))
    const [careerId, setCareerId] = useState(String(profile.career_id ?? ''))
    const [campuses, setCampuses] = useState([])
    const [careers, setCareers] = useState([])
    const [loadingCampuses, setLoadingCampuses] = useState(true)
    const [loadingCareers, setLoadingCareers] = useState(Boolean(profile.campus_id))
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [avatarFile, setAvatarFile] = useState(null)
    const [previewUrl, setPreviewUrl] = useState(null)

    useEffect(() => {
        async function loadCampuses() {
            try {
                const data = await getCampuses()
                setCampuses(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoadingCampuses(false)
            }
        }

        loadCampuses()
    }, [])

    useEffect(() => {
        if (!campusId) return
        let ignore = false
        async function loadCareers() {
            try {
                const data = await getCareersByCampus(campusId)
                if (!ignore) {
                    setCareers(data)
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message)
                }
            } finally {
                if (!ignore) {
                    setLoadingCareers(false)
                }
            }
        }

        loadCareers()
        return () => {
            ignore = true
        }

    }, [campusId])

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    function handleCampusChange(event) {
        const value = event.target.value
        setCampusId(value)
        setCareerId('')
        setCareers([])
        setLoadingCareers(Boolean(value))
        setError('')
    }

    function handleAvatarChange(event) {
        const file = event.target.files[0]

        if (!file) return

        setError('')

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ]

        if (!allowedTypes.includes(file.type)) {
            setError('Selecciona una imagen JPG, PNG o WEBP')
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('La imagen no puede superar los 5 MB')
            return
        }

        setAvatarFile(file)
        setPreviewUrl(URL.createObjectURL(file))
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        if (!name.trim()) {
            setError('Debes ingresar tu nombre completo')
            return
        }

        if (!campusId || !careerId) {
            setError('Debes seleccionar tu sede y carrera')
            return
        }

        if (bio.length > 500) {
            setError('La biografía no puede superar 500 caracteres')
            return
        }

        setSaving(true)

        try {
            let avatarPath = profile.avatar_path

            if (avatarFile) {
                avatarPath = await uploadAvatar(
                    profile.id,
                    avatarFile
                )
            }

            await updateProfile(profile.id, {
                full_name: name.trim(),
                bio: bio.trim(),
                campus_id: Number(campusId),
                career_id: Number(careerId),
                avatar_path: avatarPath
            })

            await onSaved()

        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <main className="profile">
            <section className="profile__card profile__editor">
                <h1 className="profile__name">Editar perfil</h1>
                <form className="profile__form" onSubmit={handleSubmit}>
                    <div className="profile__photo-editor">
                        {avatarFile && previewUrl ? (
                            <div className="avatar avatar--large">
                                <img
                                    className="avatar__image"
                                    src={previewUrl}
                                    alt="Vista previa de la fotografía"
                                />
                            </div>
                        ) : (
                            <Avatar
                                name={name}
                                path={profile.avatar_path}
                                size="large"
                                version={profile.updated_at}
                            />
                        )}

                        <label
                            htmlFor="profile-photo"
                            className="profile__photo-label"
                        >
                            Cambiar fotografía
                        </label>

                        <input
                            id="profile-photo"
                            className="profile__file"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleAvatarChange}
                            disabled={saving}
                        />

                        <span className="profile__counter">
                            JPG, PNG o WEBP. Máximo 5 MB.
                        </span>

                    </div>
                    <div className="profile__field">
                        <label htmlFor="profile-name">
                            Nombre completo
                        </label>
                        <input
                            id="profile-name"
                            className="profile__input"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            maxLength={150}
                            required
                        />
                    </div>

                    <div className="profile__field">
                        <label htmlFor="profile-campus">
                            Sede universitaria
                        </label>
                        <select
                            id="profile-campus"
                            className="profile__input"
                            value={campusId}
                            onChange={handleCampusChange}
                            disabled={loadingCampuses || saving}
                            required
                        >
                            <option value="">
                                Selecciona tu sede
                            </option>
                            {campuses.map(campus => (
                                <option
                                    key={campus.id}
                                    value={campus.id}
                                >
                                    {campus.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="profile__field">
                        <label htmlFor="profile-career">
                            Carrera universitaria
                        </label>
                        <select
                            id="profile-career"
                            className="profile__input"
                            value={careerId}
                            onChange={e => setCareerId(e.target.value)}
                            disabled={
                                !campusId ||
                                loadingCareers ||
                                saving
                            }
                            required
                        >
                            <option value="">
                                {loadingCareers
                                    ? 'Cargando carreras...'
                                    : 'Selecciona tu carrera'}
                            </option>

                            {careers.map(career => (
                                <option key={career.id} value={career.id}>
                                    {career.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="profile__field">

                        <label htmlFor="profile-bio">Biografía</label>
                        <textarea
                            id="profile-bio"
                            className="profile__input profile__textarea"
                            value={bio}
                            onChange={e => setBio(e.target.value)}
                            maxLength={500}
                            rows={5}
                            placeholder="Cuéntanos un poco sobre ti..."
                        />
                        <span className="profile__counter">
                            {bio.length}/500
                        </span>
                    </div>
                    {error && (
                        <p className="profile__status--error" role="alert">{error}</p>
                    )}
                    <div className="profile__actions">
                        <button
                            type="button"
                            className="profile__button profile__button--secondary"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="profile__button"
                            disabled={
                                saving ||
                                loadingCampuses ||
                                loadingCareers ||
                                !campusId ||
                                !careerId
                            }
                        >
                            {saving
                                ? 'Guardando...'
                                : 'Guardar cambios'}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    )
}

export default EditProfile