
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import API_URL from "../config"

function Register() {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [emailError, setEmailError] = useState("")
    const [password, setPassword] = useState("")
    const [passwordError, setPasswordError] = useState("")
    const [phone, setPhone] = useState("")
    const [phoneError, setPhoneError] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const navigate = useNavigate()

    async function handleRegister() {
        if (name === "" || email === "" || password === "" || phone === "") {
            alert("Please fill all fields")
            return
        }

        if (!/^\d{10}$/.test(phone) || !/^[6-9]\d{9}$/.test(phone)) {
            setPhoneError("Please enter a valid 10-digit mobile number")
            return
        }

        setPhoneError("")

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailRegex.test(email)) {
            setEmailError("Please enter a valid email address")
            return
        }

        setEmailError("")

        if (password.length < 8 || password.length > 128) {
            setPasswordError("Password must be between 8 and 128 characters")
            return
        }

        setPasswordError("")

        try {
            setLoading(true)
            setError("")

            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password, phone })
            })

            const data = await response.json()

            if (response.ok) {
                alert("Registration successful! Please Login")
                navigate("/login")
            } else if (data.message?.includes("mobile number")) {
                setPhoneError(data.message)
            } else {
                setError(data.message)
            }
        } catch (err) {
            setError("Something went wrong, Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="sc-auth-page sc-register-page">

            <div className="sc-auth-form-side">
                <div className="sc-auth-content">

                    <span className="sc-auth-eyebrow">
                        JOIN SERVICECONNECT
                    </span>

                    <h1>Create <span>account.</span></h1>

                    <p className="sc-auth-subtitle">
                        Get started and discover a simpler way
                        to manage your home services.
                    </p>

                    {error && (
                        <p className="sc-auth-error">{error}</p>
                    )}

                    <form
                        className="sc-auth-form"
                        onSubmit={(e) => {
                            e.preventDefault()
                            handleRegister()
                        }}
                    >
                        <div className="sc-auth-field">
                            <label htmlFor="register-name">Full name</label>
                            <input
                                id="register-name"
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="sc-auth-field">
                            <label htmlFor="register-email">Email address</label>
                            <input
                                id="register-email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => {
                                    const value = e.target.value
                                    setEmail(value)

                                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

                                    setEmailError(
                                        value && !emailRegex.test(value)
                                            ? "Please enter a valid email address"
                                            : ""
                                    )
                                }}
                                required
                            />
                            {emailError && (
                                <p className="sc-auth-field-error">{emailError}</p>
                            )}
                        </div>

                        <div className="sc-auth-field">
                            <label htmlFor="register-password">Password</label>
                            <input
                                id="register-password"
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => {
                                    const value = e.target.value
                                    setPassword(value)

                                    setPasswordError(
                                        value.length < 8 || value.length > 128
                                            ? "Password must be between 8 and 128 characters"
                                            : ""
                                    )
                                }}
                                required
                            />
                            {passwordError && (
                                <p className="sc-auth-field-error">{passwordError}</p>
                            )}
                        </div>

                        <div className="sc-auth-field">
                            <label htmlFor="register-phone">Mobile number</label>
                            <input
                                id="register-phone"
                                type="tel"
                                placeholder="Enter 10-digit mobile number"
                                value={phone}
                                maxLength={10}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, "")
                                    setPhone(value)

                                    setPhoneError(
                                        value.length !== 10 || !/^[6-9]\d{9}$/.test(value)
                                            ? "Please enter a valid 10-digit mobile number"
                                            : ""
                                    )
                                }}
                                required
                            />
                            {phoneError && (
                                <p className="sc-auth-field-error">{phoneError}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="sc-auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Create Account"}
                            <span>↗</span>
                        </button>
                    </form>

                    <p className="sc-auth-switch">
                        Already have an account?
                        <span onClick={() => navigate("/login")}>
                            Sign in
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
                    src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=90"
                    alt="Beautiful modern home interior"
                />

                <div className="sc-auth-visual-overlay">
                    <span className="sc-auth-visual-label">
                        A BETTER WAY TO CARE FOR HOME
                    </span>

                    <h2>
                        Your home.
                        <span> Your comfort.</span>
                        <span>Our commitment.</span>
                    </h2>

                    <p>
                        Connect with local professionals and
                        make everyday home care easier.
                    </p>
                </div>
            </div>

        </div>
    )
}

export default Register
