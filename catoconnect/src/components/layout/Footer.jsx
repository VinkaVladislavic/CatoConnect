import './Footer.css'

function Footer({ onNavigate }) {
    return (
        <footer className="footer">

            <div className="footer__content">

                <div className="footer__brand">

                    <div className="footer__identity">
                        <img
                            className="footer__logo"
                            src="/images/CatoConnectIcon.png"
                            alt="CatoConnect"
                        />

                        <h2 className="footer__name">
                            CatoConnect
                        </h2>
                    </div>

                    <p className="footer__slogan">
                        Tu universidad, tu comunidad.
                    </p>

                    <p className="footer__description">
                        Un espacio para conectar, compartir
                        y aprender juntos.
                    </p>

                </div>

                <div className="footer__navigation">

                    <h3 className="footer__title">
                        Explorar
                    </h3>

                    <button
                        type="button"
                        className="footer__link"
                        onClick={() => onNavigate('inicio')}
                    >
                        Inicio
                    </button>

                    <button
                        type="button"
                        className="footer__link"
                        onClick={() => onNavigate('espacios')}
                    >
                        Comunidades
                    </button>

                    <button
                        type="button"
                        className="footer__link"
                        onClick={() => onNavigate('perfil')}
                    >
                        Mi perfil
                    </button>

                </div>

                <div className="footer__academic">

                    <h3 className="footer__title">
                        Proyecto académico
                    </h3>

                    <p>Universidad Católica Boliviana</p>
                    <p>Ingeniería de Sistemas</p>
                    <p>Tecnologías Web I</p>

                </div>

            </div>

            <div className="footer__bottom">

                <p>
                    © {new Date().getFullYear()} CatoConnect.
                    Proyecto universitario.
                </p>

                <span>
                    Hecho por estudiantes, para estudiantes.
                </span>

            </div>

        </footer>
    )
}

export default Footer