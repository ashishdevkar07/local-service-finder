
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import API_URL from "../config"
import LocationPicker from "../components/LocationPicker"

function ServicemanRegister() {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [phone, setPhone] = useState("")
    const [category, setCategory] = useState("")
    const [experience, setExperience] = useState("")
    const [area, setArea] = useState("")
    const [price, setPrice] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState(false)
    const navigate = useNavigate()
    const [location, setLocation] = useState(null)
    const [serviceRadiusKm, setServiceRadiusKm] = useState("10")

    async function handleRegister() {
        if (!name || !email || !password || !phone || !category || !experience || !location || !price) {
            setError("Please fill all fields and select your location on the map")
            return
        }

        try {
            setLoading(true)
            setError("")

            const response = await fetch(`${API_URL}/api/serviceman/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    phone,
                    category,
                    experience,
                    area: location.address,
                    price: Number(price),
                    location: {
                        type: "Point",
                        coordinates: location.coordinates
                    },
                    serviceRadiusKm: Number(serviceRadiusKm)
                })
            })

            const data = await response.json()

            if (response.ok) {
                setSuccess(true)
            } else {
                setError(data.message)
            }
        } catch (err) {
            setError("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    // APPLICATION SUCCESS SCREEN
    if (success) {
        return (
            <main className="sc-worker-register-page">
                <section className="sc-worker-register-success">

                    <div className="sc-register-success-icon">✓</div>

                    <span className="sc-worker-form-eyebrow">
                        SERVICECONNECT PARTNER NETWORK
                    </span>

                    <h1>Application <em>submitted.</em></h1>

                    <p>
                        Thank you for choosing ServiceConnect.
                        Your professional registration has been submitted
                        successfully and is now awaiting admin approval.
                    </p>

                    <div className="sc-register-status">
                        <span className="sc-register-status-dot"></span>
                        <div>
                            <strong>Pending Approval</strong>
                            <span>Your application is under review.</span>
                        </div>
                    </div>

                    <p className="sc-register-success-note">
                        You will be able to access your serviceman account
                        once your application has been approved.
                    </p>

                    <button
                        className="sc-worker-auth-button"
                        onClick={() => navigate("/")}
                    >
                        Back to Home <span>→</span>
                    </button>

                </section>
            </main>
        )
    }

    return (
        <main className="sc-worker-register-page">

            <section className="sc-worker-register-container">

                {/* LEFT INTRODUCTION PANEL */}

                <div className="sc-worker-register-visual">
                    <div className="sc-worker-register-visual-content">

                        <span className="sc-worker-auth-eyebrow">
                            BECOME A SERVICECONNECT PARTNER
                        </span>

                        <h1>
                            Turn your
                            <br />
                            skills into
                            <br />
                            <em>opportunity.</em>
                        </h1>

                        <p>
                            Bring your expertise to a platform that connects
                            your skills with customers who need reliable
                            home services.
                        </p>

                        <div className="sc-register-benefits">

                            <div className="sc-register-benefit">
                                <span>01</span>
                                <div>
                                    <strong>Reach more customers</strong>
                                    <p>Connect with people looking for your services.</p>
                                </div>
                            </div>

                            <div className="sc-register-benefit">
                                <span>02</span>
                                <div>
                                    <strong>Manage your requests</strong>
                                    <p>Keep your service bookings organized.</p>
                                </div>
                            </div>

                            <div className="sc-register-benefit">
                                <span>03</span>
                                <div>
                                    <strong>Grow professionally</strong>
                                    <p>Build trust through quality service.</p>
                                </div>
                            </div>

                        </div>

                        <div className="sc-worker-visual-footer">
                            <span>✦</span>
                            <span>Building trust, one service at a time.</span>
                        </div>

                    </div>
                </div>

                {/* RIGHT REGISTRATION FORM */}

                <div className="sc-worker-register-form-side">

                    <div className="sc-worker-register-form">

                        <span className="sc-worker-form-eyebrow">
                            PARTNER REGISTRATION
                        </span>

                        <h2>Create your <em>account.</em></h2>

                        <p className="sc-worker-form-description">
                            Complete your professional details to get started.
                        </p>

                        {error && (
                            <div className="sc-worker-auth-error">
                                {error}
                            </div>
                        )}

                        {/* PERSONAL DETAILS */}

                        <div className="sc-register-form-section">

                            <div className="sc-register-section-heading">
                                <span>01</span>
                                <div>
                                    <h3>Personal details</h3>
                                    <p>Your basic contact information.</p>
                                </div>
                            </div>

                            <div className="sc-register-fields-grid">

                                <label className="sc-worker-auth-field sc-register-full-width">
                                    <span>Full name</span>
                                    <input
                                        type="text"
                                        placeholder="Enter your full name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </label>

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
                                    <span>Phone number</span>
                                    <input
                                        type="text"
                                        placeholder="Enter phone number"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </label>

                                <label className="sc-worker-auth-field sc-register-full-width">
                                    <span>Password</span>
                                    <input
                                        type="password"
                                        placeholder="Create a password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </label>

                            </div>
                        </div>

                        {/* PROFESSIONAL DETAILS */}

                        <div className="sc-register-form-section">

                            <div className="sc-register-section-heading">
                                <span>02</span>
                                <div>
                                    <h3>Professional details</h3>
                                    <p>Tell customers about your expertise.</p>
                                </div>
                            </div>

                            <div className="sc-register-fields-grid">

                                <label className="sc-worker-auth-field sc-register-full-width">
                                    <span>Service category</span>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                    >
                                        <option value="">Select your service category</option>
                                        <option value="Plumber">Plumber</option>
                                        <option value="Electrician">Electrician</option>
                                        <option value="Cleaning">Cleaning</option>
                                        <option value="Carpenter">Carpenter</option>
                                        <option value="Painting">Painting</option>
                                        <option value="AC Repair">AC Repair</option>
                                    </select>
                                </label>

                                <label className="sc-worker-auth-field sc-register-full-width">
                                    <span>Years of experience</span>
                                    <input
                                        type="text"
                                        placeholder="e.g. 5 years"
                                        value={experience}
                                        onChange={(e) => setExperience(e.target.value)}
                                    />
                                </label>

                                <label className="sc-worker-auth-field">
                                    <span>Hourly service price (₹)</span>
                                    <input
                                        type="number"
                                        placeholder="e.g. 300"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                    />
                                </label>

                                <label className="sc-worker-auth-field">
                                    <span>Service radius</span>
                                    <select
                                        value={serviceRadiusKm}
                                        onChange={(e) => setServiceRadiusKm(e.target.value)}
                                    >
                                        <option value="5">5 km</option>
                                        <option value="10">10 km</option>
                                        <option value="15">15 km</option>
                                        <option value="20">20 km</option>
                                        <option value="25">25 km</option>
                                    </select>
                                </label>

                            </div>
                        </div>

                        {/* SERVICE LOCATION */}

                        <div className="sc-register-form-section">

                            <div className="sc-register-section-heading">
                                <span>03</span>
                                <div>
                                    <h3>Your service location</h3>
                                    <p>Select where you provide your services.</p>
                                </div>
                            </div>

                            <div className="sc-register-map-container">
                                <LocationPicker onLocationSelect={setLocation} />
                            </div>

                            {location && (
                                <div className="sc-register-location-selected">
                                    <span>✓</span>
                                    <p>
                                        <strong>Location selected</strong>
                                        {location.address}
                                    </p>
                                </div>
                            )}

                        </div>

                        <button
                            className="sc-worker-auth-button sc-register-submit"
                            onClick={handleRegister}
                            disabled={loading}
                        >
                            {loading ? "Submitting application..." : "Submit Application"}
                            {!loading && <span>→</span>}
                        </button>

                        <div className="sc-worker-auth-register">
                            <span>Already registered?</span>
                            <button
                                type="button"
                                onClick={() => navigate("/serviceman-login")}
                            >
                                Sign In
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

export default ServicemanRegister
