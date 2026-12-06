import { useState } from 'react'
import { recoverPassword } from '../../services/authService'
import { isInstitutionalEmail } from '../../utils/validators'
import './Login.css'

function RecoverPassword({ onLogin }) {
    const [email, setEmail] = useState('')
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        setError('')
        setMessage('')

        if (!isInstitutionalEmail(email)) {
            setError('Ingresa tu correo institucional @ucb.edu.bo')
            return
        }

        setLoading(true)

        try {
            await recoverPassword(
                email.trim().toLowerCase()
            )

            setMessage(
                'Si existe una cuenta asociada a este correo, recibirás un enlace de recuperación.'
            )
        } catch (err) {
            setError(
                err.message || 'No se pudo enviar la solicitud'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="login">

            <div className="login__card">

                <h1 className="login__title">
                    Recuperar contraseña
                </h1>

                <p className="login__description">
                    Ingresa tu correo institucional para
                    restablecer tu contraseña.
                </p>

                <form
                    className="login__form"
                    onSubmit={handleSubmit}
                >

                    <div className="login__field">

                        <label
                            className="login__label"
                            htmlFor="recover-email"
                        >
                            Correo institucional
                        </label>

                        <input
                            id="recover-email"
                            className="login__input"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="usuario@ucb.edu.bo"
                            required
                        />

                    </div>

                    {error && (
                        <p className="login__message login__message--error">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="login__message login__message--success">
                            {message}
                        </p>
                    )}

                    <button
                        className="login__button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Enviando...'
                            : 'Enviar enlace de recuperación'}
                    </button>

                    <button
                        className="login__register-link"
                        type="button"
                        onClick={onLogin}
                    >
                        Volver al inicio de sesión
                    </button>

                </form>

            </div>

        </section>
    )
}

export default RecoverPassword