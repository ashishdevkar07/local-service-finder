import { useState } from "react";
import { useNavigate } from "react-router-dom"
import API_URL from "../config"

function AdminLogin() {
    const [username, setUserName] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const navigate = useNavigate()

    async function handleAdminLogin() {
        try {
            setError("")

            const response = await fetch(`${API_URL}/api/auth/admin-login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            })

            const data = await response.json()

            if (!response.ok) {
                setError(data.message || "Login failed")
                return
            }

            localStorage.setItem("adminToken", data.token)
            navigate("/admin")

        } catch (err) {
            setError("Unable to connect to server")
        }
    }

    return (
        <div className="auth-form">
            <h1>Admin Login</h1>
            <p style={{ color: "#8B7355", marginBottom: "10px", fontSize: "14px" }}>
                Restricted access - admin only
            </p>

            {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}

            <input
                type="text"
                placeholder="Admin Username"
                value={username}
                onChange={(e) => setUserName(e.target.value)}
            />

            <input
                type="password"
                placeholder="Admin Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <button onClick={handleAdminLogin}>Login as Admin</button>
        </div>
    )
}

export default AdminLogin