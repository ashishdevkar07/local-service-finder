
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import API_URL from "../config"

function Login({ setIsLoggedIn, setUsername }) {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const navigate = useNavigate()

    async function handlelogin() {
        if (email === "" || password === "") {
            alert("Please fill all the fields")
            return
        }

        try {
            setLoading(true)
            setError("")

            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            })

            const data = await response.json()

            if (response.ok) {
                localStorage.setItem("token", data.token)
                localStorage.setItem("username", data.user.name)
                localStorage.setItem("userEmail", data.user.email)
                localStorage.setItem("userPhone", data.user.phone)

                setIsLoggedIn(true)
                setUsername(data.user.name)
                navigate("/home")
            } else {
                setError(data.message)
            }
        } catch (err) {
            setError("Something went wrong. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="sc-auth-page">

            <div className="sc-auth-form-side">
                <div className="sc-auth-content">

                    <span className="sc-auth-eyebrow">
                        WELCOME TO SERVICECONNECT
                    </span>

                    <h1>Welcome <span>back.</span></h1>

                    <p className="sc-auth-subtitle">
                        Sign in to manage your bookings and
                        take care of your home with ease.
                    </p>

                    {error && (
                        <p className="sc-auth-error">{error}</p>
                    )}

                    <form
                        className="sc-auth-form"
                        onSubmit={(e) => {
                            e.preventDefault()
                            handlelogin()
                        }}
                    >
                        <div className="sc-auth-field">
                            <label htmlFor="login-email">Email address</label>
                            <input
                                id="login-email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="sc-auth-field">
                            <label htmlFor="login-password">Password</label>
                            <input
                                id="login-password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="sc-auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                            <span>↗</span>
                        </button>
                    </form>

                    <p className="sc-auth-switch">
                        Don't have an account?
                        <span onClick={() => navigate("/register")}>
                            Create an account
                        </span>
                    </p>

                    <p className="sc-auth-home-link">
                        <span onClick={() => navigate("/home")}>
                            ← Back to home
                        </span>
                    </p>

                </div>
            </div>

            <div className="sc-auth-visual">
                <img
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=90"
                    alt="Warm and elegant modern home interior"
                />

                <div className="sc-auth-visual-overlay">
                    <span className="sc-auth-visual-label">
                        YOUR HOME. IN TRUSTED HANDS.
                    </span>

                    <h2>
                        A better home
                        <span> starts with</span>
                        <span>the right help.</span>
                    </h2>

                    <p>
                        Discover a simpler way to find and manage
                        the services your home needs.
                    </p>
                </div>
            </div>

        </div>
    )
}

export default Login
