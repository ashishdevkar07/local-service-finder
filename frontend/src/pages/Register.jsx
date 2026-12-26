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
    const [loading, setLoading] = useState(false) //Shows "Registering..." on button while request is in progress. Prevents double clicking.
    const [error, setError] = useState("") // Stores error message from backend. Shows it on screen instead of just alert.
    const navigate = useNavigate()


    async function handleRegister() {
        // Validation
        if (name === "" || email === "" || password === "" || phone === "") {
            alert("Please fill all fields")
            return
        }

        if (!/^\d{10}$/.test(phone)) {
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
            /* 
            method: "POST" — sending data, not getting data
            headers — telling backend "I'm sending JSON"
            body: JSON.stringify(...) — converting JS object to JSON string to send
            if(response.ok)
                response.ok is true when status is 200-299. If backend sends error — it's false.
            finally { setLoading(false) }
                Always runs after try/catch — whether success or error. Always stops loading.
            */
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
        <div className="auth-form">
            <h1>Create Account</h1>
            {error && <p className="field-error">{error}</p>}
            <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => {
                    const value = e.target.value
                    setEmail(value)

                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

                    if (!emailRegex.test(value)) {
                        setEmailError("Please enter a valid email address")
                    } else {
                        setEmailError("")
                    }
                }}
            />

            {emailError && (
                <p className="field-error">{emailError}</p>
            )}

            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                    const value = e.target.value
                    setPassword(value)

                    if (value.length < 8 || value.length > 128) {
                        setPasswordError("Password must be between 8 and 128 characters")
                    } else {
                        setPasswordError("")
                    }
                }}
            />

            {passwordError && (
                <p className="field-error">{passwordError}</p>
            )}

            <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "")
                    setPhone(value)

                    if (value.length !== 10 || !/^[6-9]\d{9}$/.test(value)) {
                        setPhoneError("Please enter a valid 10-digit mobile number")
                    } else {
                        setPhoneError("")
                    }
                }}
            />

            {phoneError && (
                <p className="field-error">{phoneError}</p>
            )}

            <button onClick={handleRegister}>Register</button>
            <p>Already have an acoount? <span onClick={() => navigate("/login")} className="link">Login here</span></p>
        </div>
    )
}

export default Register