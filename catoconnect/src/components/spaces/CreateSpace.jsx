import { useEffect, useState } from 'react'
import {
    getCampuses,
    getCareersByCampus,
    getSubjects
} from '../../services/academicService'

import { createSpace } from '../../services/spaceService'

import './CreateSpace.css'

function CreateSpace({ onCreated, onCancel }) {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [type, setType] = useState('interest')

    const [campusId, setCampusId] = useState('')
    const [careerId, setCareerId] = useState('')
    const [subjectId, setSubjectId] = useState('')

    const [campuses, setCampuses] = useState([])
    const [careers, setCareers] = useState([])
    const [subjects, setSubjects] = useState([])

    const [loadingCatalogs, setLoadingCatalogs] = useState(true)
    const [loadingCareers, setLoadingCareers] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false
        async function loadCatalogs() {
            try {
                const [campusesData, subjectsData] =
                    await Promise.all([
                        getCampuses(),
                        getSubjects()
                    ])

                if (!ignore) {
                    setCampuses(campusesData)
                    setSubjects(subjectsData)
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message)
                }
            } finally {
                if (!ignore) {
                    setLoadingCatalogs(false)
                }
            }
        }

        loadCatalogs()
        return () => {
            ignore = true
        }
    }, [])

    useEffect(() => {
        if (!campusId || type !== 'career') return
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
    }, [campusId, type])

    function handleTypeChange(event) {
        setType(event.target.value)
        setCampusId('')
        setCareerId('')
        setSubjectId('')
        setCareers([])
        setLoadingCareers(false)
        setError('')
    }

    function handleCampusChange(event) {
        const value = event.target.value

        setCampusId(value)
        setCareerId('')
        setCareers([])
        setLoadingCareers(Boolean(value) && type === 'career')
        setError('')
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')

        if (!name.trim()) {
            setError('Introduce el nombre del espacio.')
            return
        }

        if (type !== 'interest' && !campusId) {
            setError('Selecciona una sede.')
            return
        }

        if (type === 'career' && !careerId) {
            setError('Selecciona una carrera.')
            return
        }

        if (type === 'subject' && !subjectId) {
            setError('Selecciona una materia.')
            return
        }

        setLoading(true)

        try {
            await createSpace({
                name: name.trim(),
                description: description.trim() || null,
                type: type,
                campus_id: campusId ? Number(campusId) : null,
                career_id: type === 'career'
                    ? Number(careerId)
                    : null,
                subject_id: type === 'subject'
                    ? Number(subjectId)
                    : null
            })

        } catch (err) {
            setError(err.message)
            setLoading(false)
            return
        }

        setLoading(false)
        onCreated()
    }

    return (
        <section className="create-space">

            <h2 className="create-space__title">
                Crear nuevo espacio
            </h2>

            <p className="create-space__description">
                Configura una nueva comunidad universitaria.
            </p>

            <form
                className="create-space__form"
                onSubmit={handleSubmit}
            >

                <label className="create-space__field">
                    Nombre del espacio

                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Ej. Inteligencia artificial"
                        required
                        disabled={loading}
                    />
                </label>

                <label className="create-space__field">
                    Descripción

                    <textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="Describe el propósito del espacio..."
                        rows={3}
                        disabled={loading}
                    />
                </label>

                <label className="create-space__field">
                    Tipo de espacio

                    <select
                        value={type}
                        onChange={handleTypeChange}
                        disabled={loading}
                    >
                        <option value="interest">Interés</option>
                        <option value="career">Carrera</option>
                        <option value="subject">Materia</option>
                    </select>
                </label>

                <label className="create-space__field">
                    Sede {type === 'interest' && '(opcional)'}

                    <select
                        value={campusId}
                        onChange={handleCampusChange}
                        required={type !== 'interest'}
                        disabled={loading || loadingCatalogs}
                    >
                        <option value="">
                            {loadingCatalogs
                                ? 'Cargando sedes...'
                                : 'Seleccionar sede'}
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
                </label>

                {type === 'career' && (
                    <label className="create-space__field">
                        Carrera

                        <select
                            value={careerId}
                            onChange={e => setCareerId(e.target.value)}
                            required
                            disabled={
                                loading ||
                                !campusId ||
                                loadingCareers
                            }
                        >
                            <option value="">
                                {loadingCareers
                                    ? 'Cargando carreras...'
                                    : 'Seleccionar carrera'}
                            </option>

                            {careers.map(career => (
                                <option
                                    key={career.id}
                                    value={career.id}
                                >
                                    {career.name}
                                </option>
                            ))}
                        </select>
                    </label>
                )}

                {type === 'subject' && (
                    <label className="create-space__field">
                        Materia

                        <select
                            value={subjectId}
                            onChange={e => setSubjectId(e.target.value)}
                            required
                            disabled={loading || loadingCatalogs}
                        >
                            <option value="">
                                Seleccionar materia
                            </option>

                            {subjects.map(subject => (
                                <option
                                    key={subject.id}
                                    value={subject.id}
                                >
                                    {subject.name}
                                </option>
                            ))}
                        </select>
                    </label>
                )}

                {error && (
                    <p className="create-space__error" role="alert">
                        {error}
                    </p>
                )}

                <div className="create-space__actions">

                    <button
                        type="button"
                        className="create-space__cancel"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        className="create-space__submit"
                        disabled={
                            loading ||
                            loadingCatalogs ||
                            loadingCareers ||
                            !name.trim()
                        }
                    >
                        {loading ? 'Creando...' : 'Crear espacio'}
                    </button>

                </div>

            </form>

        </section>
    )
}

export default CreateSpace