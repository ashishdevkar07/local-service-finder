
import { useNavigate } from "react-router-dom"

function Landing() {
    const navigate = useNavigate()

    const highlights = [
        {
            number: "01",
            title: "Local professionals",
            description: "Find service providers in your area."
        },
        {
            number: "02",
            title: "Convenient booking",
            description: "Choose your professional and preferred location."
        },
        {
            number: "03",
            title: "Transparent billing",
            description: "Know your final service charges."
        },
        {
            number: "04",
            title: "Customer ratings",
            description: "Share feedback after your service."
        }
    ]

    return (
        <main className="sc-landing">

            {/* Navigation */}
            <nav className="sc-landing-nav">

                <div
                    className="sc-landing-brand"
                    onClick={() => navigate("/")}
                >
                    <span className="sc-landing-brand-mark">S</span>
                    <span>ServiceConnect<span className="sc-landing-brand-dot">.</span></span>
                </div>

                <div className="sc-landing-nav-actions">
                    <button
                        className="sc-landing-login"
                        onClick={() => navigate("/login")}
                    >
                        Login
                    </button>

                    <button
                        className="sc-landing-admin"
                        onClick={() => navigate("/admin-login")}
                    >
                        Admin
                        <span>↗</span>
                    </button>
                </div>

            </nav>

            {/* Hero */}
            <section className="sc-landing-hero">

                {/* Left content */}
                <div className="sc-landing-content">

                    <div className="sc-landing-eyebrow">
                        <span className="sc-landing-eyebrow-line"></span>
                        HOME SERVICES, MADE PERSONAL
                    </div>

                    <h1>
                        Your home deserves
                        <span> the best care.</span>
                    </h1>

                    <p className="sc-landing-description">
                        From everyday repairs to essential home services,
                        connect with local professionals who help keep
                        your home running beautifully.
                    </p>

                    <div className="sc-landing-actions">

                        <button
                            className="sc-landing-primary-button"
                            onClick={() => navigate("/register")}
                        >
                            Find a Service
                            <span>→</span>
                        </button>

                        <button
                            className="sc-landing-secondary-button"
                            onClick={() => navigate("/serviceman-register")}
                        >
                            Join as a Professional
                            <span>↗</span>
                        </button>

                    </div>

                    <div className="sc-landing-trust-note">
                        <span className="sc-landing-trust-icon">✦</span>
                        <p>
                            Your home. In trusted hands.
                        </p>
                    </div>

                </div>

                {/* Right image */}
                <div className="sc-landing-visual">

                    <div className="sc-landing-image"></div>

                    <div className="sc-landing-image-overlay"></div>

                    <div className="sc-landing-image-caption">
                        <span>THE SERVICECONNECT EXPERIENCE</span>
                        <h3>Care that feels closer to home.</h3>
                    </div>

                    <div className="sc-landing-floating-card">
                        <div className="sc-landing-floating-icon">
                            ✓
                        </div>

                        <div>
                            <strong>One place for your home</strong>
                            <span>Everyday services, made simpler.</span>
                        </div>
                    </div>

                </div>

            </section>

            {/* Feature strip */}
            <section className="sc-landing-highlights">

                <div className="sc-landing-highlights-heading">
                    <span>WHY SERVICECONNECT</span>
                    <h2>Thoughtful service. Better living.</h2>
                </div>

                <div className="sc-landing-highlight-grid">

                    {highlights.map((item) => (
                        <div className="sc-landing-highlight" key={item.number}>

                            <span className="sc-landing-highlight-number">
                                {item.number}
                            </span>

                            <h3>{item.title}</h3>

                            <p>{item.description}</p>

                        </div>
                    ))}

                </div>

            </section>

            {/* Provider section */}
            <section className="sc-landing-provider">

                <div>
                    <span>FOR SERVICE PROFESSIONALS</span>
                    <h2>Bring your skills closer to the people who need them.</h2>
                </div>

                <div className="sc-landing-provider-actions">

                    <button
                        onClick={() => navigate("/serviceman-register")}
                    >
                        Become a Professional
                        <span>→</span>
                    </button>

                    <p>
                        Already registered?{" "}
                        <span
                            onClick={() => navigate("/serviceman-login")}
                        >
                            Partner login
                        </span>
                    </p>

                </div>

            </section>

            {/* Footer */}
            <footer className="sc-landing-footer">

                <div className="sc-landing-footer-brand">
                    <span className="sc-landing-brand-mark">S</span>
                    <strong>ServiceConnect<span>.</span></strong>
                </div>

                <p>Your home. In trusted hands.</p>

                <span className="sc-landing-copyright">
                    © {new Date().getFullYear()} ServiceConnect
                </span>

            </footer>

        </main>
    )
}

export default Landing
