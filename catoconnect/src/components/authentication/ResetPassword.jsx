import { useState } from 'react'
import {
    updatePassword,
    logOut
} from '../../services/authService'
import './Login.css'

function ResetPassword({ onCompleted }) {
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')

        if (password.length < 8) {
            setError(
                'La contraseña debe tener al menos 8 caracteres'
            )
            return
        }

        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden')
            return
        }

        setLoading(true)

        try {
            await updatePassword(password)
            await logOut()

            onCompleted()
        } catch (err) {
            setError(
                err.message || 'No se pudo actualizar la contraseña'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="login">

            <div className="login__card">

                <h1 className="login__title">
                    Nueva contraseña
                </h1>

                <p className="login__description">
                    Introduce una nueva contraseña para tu cuenta.
                </p>

                <form
                    className="login__form"
                    onSubmit={handleSubmit}
                >

                    <div className="login__field">

                        <label
                            className="login__label"
                            htmlFor="reset-password"
                        >
                            Nueva contraseña
                        </label>

                        <input
                            id="reset-password"
                            className="login__input"
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            minLength={8}
                            required
                        />

                    </div>

                    <div className="login__field">

                        <label
                            className="login__label"
                            htmlFor="reset-confirm"
                        >
                            Confirmar contraseña
                        </label>

                        <input
                            id="reset-confirm"
                            className="login__input"
                            type="password"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            required
                        />

                    </div>

                    {error && (
                        <p className="login__message login__message--error">
                            {error}
                        </p>
                    )}

                    <button
                        className="login__button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Actualizando...'
                            : 'Actualizar contraseña'}
                    </button>

                </form>

            </div>

        </section>
    )
}

export default ResetPassword