import { useState, useEffect } from 'react'
import { getCampuses, getCareersByCampus} from '../../services/academicService'
import { registerUser } from '../../services/authService'
import { isInstitutionalEmail } from '../../utils/validators'
import './Register.css'

function Registro({ onLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [campuses, setCampuses] = useState([])
  const [careers, setCareers] = useState([])
  const [campusId, setCampusId] = useState('')
  const [careerId, setCareerId] = useState('')
  const [loadingCampuses, setLoadingCampuses] = useState(true)
  const [loadingCareers, setLoadingCareers] = useState(false)
  const [academicError, setAcademicError] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  useEffect(() => {
    async function loadCampuses() {
      try {
        const data = await getCampuses()
        setCampuses(data)
      } catch (error) {
        setAcademicError(error.message || 'Error al cargar los campus')
      } finally {
        setLoadingCampuses(false)
      }
    }

    loadCampuses()
  }, []) //cargar sedes al cargar el componente

  useEffect(() => {
    if (!campusId) return

    let ignore = false

    async function loadCareers() {
      try {
        const data = await getCareersByCampus(campusId)

        if (!ignore) {
          setCareers(data)
        }
      } catch (error) {
        if (!ignore) {
          setAcademicError(
            error.message || 'Error al cargar las carreras'
          )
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
  }, [campusId]) //carga carreras cuando se cambia el campus

  function handleCampusChange(event) {
    setCampusId(event.target.value)
    setCareerId('')
    setCareers([])
    setLoadingCareers(Boolean(event.target.value))
    setAcademicError('')
  }

  const handleSubmit = async (event) => {
      event.preventDefault()
      setError('')
      setMessage('')

      if (!name.trim()) {
          setError('Debes ingresar tu nombre completo')
          return
      }

      if (!isInstitutionalEmail(email)) {
          setError('Debes utilizar tu correo institucional @ucb.edu.bo')
          return
      }

      if (!campusId || !careerId) {
          setError('Debes seleccionar tu sede y carrera')
          return
      }

      if (password !== confirmPassword) {
          setError('Las contraseñas no coinciden')
          return
      }

      if (password.length < 8) {
          setError('La contraseña debe tener al menos 8 caracteres')
          return
      }

      setLoading(true)

      try {
          const data = await registerUser(
              email.trim().toLowerCase(),
              password,
              name.trim(),
              campusId,
              careerId
          )

          if (data.session) {
              setMessage('Cuenta creada correctamente')
          } else {
              setMessage(
                  'Revisa tu correo para confirmar tu cuenta.'
              )
          }
      } catch (err) {
          setError(err.message || 'No se pudo crear la cuenta')
      } finally {
          setLoading(false)
      }
  }

  return (
  <section className="registro">
    <div className="registro__card">
      <h2 className="registro__title">
        Crear cuenta
      </h2>

      <p className="registro__description">
        Únete a la comunidad de CatoConnect.
      </p>

      <form className="registro__form" onSubmit={handleSubmit}>

        {/* Nombre completo */}
        <div className="registro__field">
          <label
            className="registro__label"
            htmlFor="registro-name"
          >
            Nombre completo
          </label>

          <input
            className="registro__input"
            id="registro-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={150}
            required
          />
        </div>

        {/* Correo institucional */}
        <div className="registro__field">
          <label
            className="registro__label"
            htmlFor="registro-email"
          >
            Correo institucional
          </label>

          <input
            className="registro__input"
            id="registro-email"
            type="email"
            placeholder="usuario@ucb.edu.bo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Sede universitaria */}
        <div className="registro__field">
          <label
            className="registro__label"
            htmlFor="registro-campus"
          >
            Sede universitaria
          </label>

          <select
            id="registro-campus"
            className="registro__input"
            value={campusId}
            onChange={handleCampusChange}
            disabled={loadingCampuses}
            required
          >
            <option value="">
              {loadingCampuses
                ? 'Cargando sedes...'
                : 'Selecciona tu sede'}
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

        <div className="registro__field">
          <label
            className="registro__label"
            htmlFor="registro-career"
          >
            Carrera universitaria
          </label>

          <select
            id="registro-career"
            className="registro__input"
            value={careerId}
            onChange={(e) => setCareerId(e.target.value)}
            disabled={!campusId || loadingCareers}
            required
          >
            <option value="">
              {loadingCareers
                ? 'Cargando carreras...'
                : 'Selecciona tu carrera'}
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
        </div>

        {/* Errores académicos */}
        {academicError && (
          <p
            className="registro__message registro__message--error"
            role="alert"
          >
            {academicError}
          </p>
        )}

        {campusId &&
          !loadingCareers &&
          !academicError &&
          careers.length === 0 && (
            <p className="registro__description">
              No hay carreras disponibles para esta sede.
            </p>
          )
        }

        {/* Contraseña */}
        <div className="registro__field">
          <label
            className="registro__label"
            htmlFor="registro-password"
          >
            Contraseña
          </label>

          <input
            className="registro__input"
            id="registro-password"
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {/* Confirmar contraseña */}
        <div className="registro__field">
          <label
            className="registro__label"
            htmlFor="registro-confirm"
          >
            Confirmar contraseña
          </label>

          <input
            className="registro__input"
            id="registro-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        {/* Mensaje de error */}
        {error && (
          <p
            className="registro__message registro__message--error"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Mensaje de éxito */}
        {message && (
          <p
            className="registro__message registro__message--success"
            role="status"
          >
            {message}
          </p>
        )}

        <button
          className="registro__button"
          type="submit"
          disabled={
            loading ||
            loadingCampuses ||
            loadingCareers ||
            !campusId ||
            !careerId
          }
        >
          {loading ? 'Registrando...' : 'Crear cuenta'}
        </button>

      </form>

      <button
        className="registro__login-link"
        type="button"
        onClick={onLogin}
      >
        ¿Ya tienes cuenta? Inicia sesión
      </button>
    </div>
  </section>
)
}

export default Registro
