
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import API_URL from "../config"

function ServicemanLogin() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const navigate = useNavigate()

    async function handleLogin() {
        if (email === "" || password === "") {
            setError("Please fill all the details")
            return
        }

        try {
            setLoading(true)
            setError("")

            const response = await fetch(`${API_URL}/api/serviceman/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            })

            const data = await response.json()

            if (response.ok) {
                localStorage.setItem("servicemanToken", data.token)
                localStorage.setItem("servicemanName", data.serviceman.name)
                localStorage.setItem("servicemanStatus", data.serviceman.status)
                navigate("/serviceman-dashboard")
            } else {
                setError(data.message)
            }
        } catch (err) {
            console.log("Catch error:", err)
            setError("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="sc-worker-auth-page">

            <section className="sc-worker-auth-container">

                <div className="sc-worker-auth-visual">
                    <div className="sc-worker-visual-content">
                        <span className="sc-worker-auth-eyebrow">
                            THE SERVICECONNECT PARTNER NETWORK
                        </span>

                        <h1>
                            Your skills.
                            <br />
                            Your craft.
                            <br />
                            <em>Your opportunity.</em>
                        </h1>

                        <p>
                            Connect with customers, manage your service requests,
                            and grow your professional journey with ServiceConnect.
                        </p>

                        <div className="sc-worker-visual-footer">
                            <span>✦</span>
                            <span>Building trust, one service at a time.</span>
                        </div>
                    </div>
                </div>

                <div className="sc-worker-auth-form-side">

                    <div className="sc-worker-auth-form">

                        <span className="sc-worker-form-eyebrow">
                            WELCOME BACK
                        </span>

                        <h2>Partner <em>Login</em></h2>

                        <p className="sc-worker-form-description">
                            Sign in to access your professional dashboard.
                        </p>

                        {error && (
                            <div className="sc-worker-auth-error">
                                {error}
                            </div>
                        )}

                        <div className="sc-worker-auth-fields">

                            <label className="sc-worker-auth-field">
                                <span>Email address</span>
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </label>

                            <label className="sc-worker-auth-field">
                                <span>Password</span>
                                <input
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </label>

                        </div>

                        <button
                            className="sc-worker-auth-button"
                            onClick={handleLogin}
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                            {!loading && <span>→</span>}
                        </button>

                        <div className="sc-worker-auth-register">
                            <span>New to ServiceConnect?</span>
                            <button
                                type="button"
                                onClick={() => navigate("/serviceman-register")}
                            >
                                Create Partner Account
                            </button>
                        </div>

                    </div>

                    <p className="sc-worker-auth-bottom">
                        SERVICECONNECT · PROFESSIONAL PARTNER PORTAL
                    </p>

                </div>

            </section>

        </main>
    )
}

export default ServicemanLogin
