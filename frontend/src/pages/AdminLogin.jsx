
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../config";

function AdminLogin() {
    const [username, setUserName] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleAdminLogin() {
        try {
            setError("");
            setLoading(true);

            const response = await fetch(`${API_URL}/api/auth/admin-login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Login failed");
                return;
            }

            localStorage.setItem("adminToken", data.token);
            navigate("/admin");

        } catch (err) {
            setError("Unable to connect to server");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="sc-admin-login-page">
            <div className="sc-admin-login-container">

                <div className="sc-admin-login-visual">
                    <div className="sc-admin-login-brand">
                        <span className="sc-admin-brand-mark">S.</span>
                        <span>ServiceConnect</span>
                    </div>

                    <div className="sc-admin-login-visual-content">
                        <span className="sc-admin-eyebrow">ADMINISTRATION</span>
                        <h1>Behind every great service is great management.</h1>
                        <p>
                            Manage professionals, oversee bookings and keep
                            every service running smoothly.
                        </p>
                    </div>

                    <div className="sc-admin-login-visual-footer">
                        <span>ServiceConnect Administration</span>
                        <span>Authorized personnel only</span>
                    </div>
                </div>

                <div className="sc-admin-login-form-panel">
                    <div className="sc-admin-login-form">

                        <span className="sc-admin-form-eyebrow">
                            SECURE ACCESS
                        </span>

                        <h2>Welcome back.</h2>
                        <p className="sc-admin-form-description">
                            Sign in to access your administration dashboard.
                        </p>

                        <div className="sc-admin-security-note">
                            <span>◆</span>
                            Restricted access — authorized administrators only
                        </div>

                        {error && (
                            <div className="sc-admin-error">
                                {error}
                            </div>
                        )}

                        <label>Admin Username</label>
                        <input
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUserName(e.target.value)}
                        />

                        <label>Admin Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <button
                            onClick={handleAdminLogin}
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In to Dashboard"}
                            {!loading && <span>→</span>}
                        </button>

                        <p className="sc-admin-login-bottom">
                            Protected by ServiceConnect
                        </p>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default AdminLogin;
