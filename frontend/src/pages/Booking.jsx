
import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import API_URL from "../config"
import LocationPicker from "../components/LocationPicker"

function Booking() {
    const navigate = useNavigate()
    const location = useLocation()

    // Details received from ServiceProviders page
    const providerId = location.state?.providerId
    const provider = location.state?.provider
    const initialCategory = location.state?.category || ""
    const initialLocation = location.state?.customerLocation

    function getTodayDate() {
        const today = new Date()
        const year = today.getFullYear()
        const month = String(today.getMonth() + 1).padStart(2, "0")
        const day = String(today.getDate()).padStart(2, "0")

        return `${year}-${month}-${day}`
    }

    function getCurrentTime() {
        const now = new Date()
        const hours = String(now.getHours()).padStart(2, "0")
        const minutes = String(now.getMinutes()).padStart(2, "0")

        return `${hours}:${minutes}`
    }

    const [name, setName] = useState(
        localStorage.getItem("username") || ""
    )
    const [phone, setPhone] = useState(
        localStorage.getItem("userPhone") || ""
    )
    const [address, setAddress] = useState(
        initialLocation?.address ||
        localStorage.getItem("userAddress") || ""
    )
    const [serviceType, setServiceType] = useState(initialCategory)
    const [date, setDate] = useState(getTodayDate)
    const [time, setTime] = useState(getCurrentTime)
    const [submitted, setSubmitted] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const [selectedCategory, setSelectedCategory] = useState("")
    const [customerLocation, setCustomerLocation] = useState(null)

    function handleFindProviders() {
        if (!selectedCategory) {
            setError("Please select a service category.")
            return
        }

        if (!customerLocation) {
            setError("Please select your location on the map.")
            return
        }

        navigate("/service-providers", {
            state: {
                category: selectedCategory,
                customerLocation
            }
        })
    }

    async function handleSubmit() {
        if (name === "" || phone === "" || address === "" || serviceType === "" || date === "" || time === "") {
            alert("Please fill all the details")
            return
        }

        if (!providerId) {
            setError("Please select a service provider from the Services page first.")
            return
        }

        try {
            setLoading(true)
            setError("")

            const userEmail = localStorage.getItem("userEmail") || ""

            const response = await fetch(`${API_URL}/api/bookings`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    name,
                    phone,
                    address,
                    serviceType,
                    date,
                    time,
                    userEmail,
                    providerId,
                    durationHours: 1,
                    customerLocation: {
                        type: "Point",
                        coordinates: initialLocation?.coordinates
                    }
                })
            })

            const data = await response.json()

            if (response.ok) {
                localStorage.setItem("lastBookingId", data.booking._id)
                localStorage.setItem("userAddress", address)
                localStorage.setItem("bookingService", data.booking.serviceType)
                localStorage.setItem("bookingAmount", String(data.booking.totalAmount))
                localStorage.setItem("bookingHourlyRate", String(data.booking.hourlyRate))
                localStorage.setItem("bookingDuration", String(data.booking.durationHours))
                localStorage.setItem("bookingProvider", provider?.name || "")
                setSubmitted(true)
            } else {
                setError(data.message)
            }
        } catch (error) {
            setError("Something went wrong. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    function handleReset() {
        setName("")
        setPhone("")
        setAddress("")
        setServiceType(initialCategory)
        setDate(getTodayDate())
        setTime(getCurrentTime())
        setSubmitted(false)
        setError("")
    }

    // DIRECT BOOKING: Select category and location first
    if (!providerId) {
        return (
            <main className="sc-booking-page">
                <section className="sc-direct-booking">

                    <div className="sc-booking-intro">
                        <span className="sc-eyebrow">SERVICECONNECT</span>
                        <h1>What does your home <em>need?</em></h1>
                        <p>
                            Choose a service and your location.
                            We'll help you find trusted professionals nearby.
                        </p>
                    </div>

                    <div className="sc-direct-booking-content">

                        <div className="sc-booking-step-heading">
                            <span className="sc-step-number">01</span>
                            <div>
                                <h2>Choose your service</h2>
                                <p>Select the type of help you need.</p>
                            </div>
                        </div>

                        <div className="sc-booking-category-grid">
                            {[
                                { name: "Plumber", icon: "🔧" },
                                { name: "Electrician", icon: "⚡" },
                                { name: "Cleaning", icon: "✨" },
                                { name: "Carpenter", icon: "🪚" },
                                { name: "Painting", icon: "🎨" },
                                { name: "AC Repair", icon: "❄️" }
                            ].map((category) => (
                                <button
                                    type="button"
                                    key={category.name}
                                    className={`sc-booking-category ${selectedCategory === category.name ? "active" : ""}`}
                                    onClick={() => {
                                        setSelectedCategory(category.name)
                                        setError("")
                                        setCustomerLocation(null)
                                    }}
                                >
                                    <span className="sc-category-icon">
                                        {category.icon}
                                    </span>
                                    <span>{category.name}</span>
                                    <span className="sc-category-check">
                                        {selectedCategory === category.name ? "✓" : ""}
                                    </span>
                                </button>
                            ))}
                        </div>

                        <div className="sc-booking-location-section">
                            <div className="sc-booking-step-heading">
                                <span className="sc-step-number">02</span>
                                <div>
                                    <h2>Where do you need the service?</h2>
                                    <p>Choose your service location on the map.</p>
                                </div>
                            </div>

                            {selectedCategory ? (
                                <LocationPicker
                                    onLocationSelect={setCustomerLocation}
                                />
                            ) : (
                                <div className="sc-location-placeholder">
                                    <span>📍</span>
                                    <p>Select a service category to choose your location.</p>
                                </div>
                            )}
                        </div>

                        {error && (
                            <p className="sc-booking-error">{error}</p>
                        )}

                        <button
                            className="sc-booking-primary-button"
                            onClick={handleFindProviders}
                            disabled={!selectedCategory || !customerLocation}
                        >
                            Find Nearby Professionals
                            <span>→</span>
                        </button>

                    </div>
                </section>
            </main>
        )
    }

    // BOOKING SUCCESS SCREEN
    if (submitted) {
        return (
            <main className="sc-booking-page">
                <section className="sc-booking-success">

                    <div className="sc-success-icon">✓</div>

                    <span className="sc-eyebrow">SERVICECONNECT</span>
                    <h1>Your booking is <em>confirmed.</em></h1>

                    <p className="sc-success-description">
                        Your service request has been saved successfully.
                        Thank you for choosing ServiceConnect.
                    </p>

                    <div className="sc-success-details">
                        <div className="sc-success-details-heading">
                            <span>BOOKING DETAILS</span>
                            <span className="sc-confirmed-status">Confirmed</span>
                        </div>

                        <div className="sc-success-detail-row">
                            <span>Customer</span>
                            <strong>{name}</strong>
                        </div>

                        <div className="sc-success-detail-row">
                            <span>Phone</span>
                            <strong>{phone}</strong>
                        </div>

                        <div className="sc-success-detail-row">
                            <span>Address</span>
                            <strong>{address}</strong>
                        </div>

                        <div className="sc-success-detail-row">
                            <span>Service</span>
                            <strong>{serviceType}</strong>
                        </div>

                        <div className="sc-success-detail-row">
                            <span>Date</span>
                            <strong>{date}</strong>
                        </div>

                        <div className="sc-success-detail-row">
                            <span>Time</span>
                            <strong>{time}</strong>
                        </div>
                    </div>

                    <div className="sc-payment-note">
                        <span>✦</span>
                        <p>
                            <strong>No advance payment required.</strong>
                            You can pay after the service is completed
                            and the final bill is generated.
                        </p>
                    </div>

                    <div className="sc-success-actions">
                        <button
                            className="sc-booking-primary-button"
                            onClick={() => navigate("/my-bookings")}
                        >
                            View My Bookings <span>→</span>
                        </button>

                        <button
                            className="sc-booking-secondary-button"
                            onClick={handleReset}
                        >
                            Book Another Service
                        </button>
                    </div>

                </section>
            </main>
        )
    }

    // PROVIDER SELECTED: CUSTOMER BOOKING FORM
    return (
        <main className="sc-booking-page">
            <section className="sc-booking-layout">

                <div className="sc-booking-form-column">

                    <div className="sc-booking-intro">
                        <span className="sc-eyebrow">SERVICECONNECT / BOOKING</span>
                        <h1>Let's get your <em>service booked.</em></h1>
                        <p>
                            Just a few details and your home will be in trusted hands.
                        </p>
                    </div>

                    {error && (
                        <div className="sc-booking-error">{error}</div>
                    )}

                    <div className="sc-booking-form-section">
                        <div className="sc-booking-step-heading">
                            <span className="sc-step-number">01</span>
                            <div>
                                <h2>Your details</h2>
                                <p>Tell us how we can reach you.</p>
                            </div>
                        </div>

                        <div className="sc-booking-input-grid">

                            <label className="sc-booking-field">
                                <span>Full name</span>
                                <input
                                    type="text"
                                    placeholder="Enter your name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </label>

                            <label className="sc-booking-field">
                                <span>Phone number</span>
                                <input
                                    type="text"
                                    placeholder="Enter your phone number"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                            </label>

                            <label className="sc-booking-field sc-booking-full-width">
                                <span>Service address</span>
                                <input
                                    type="text"
                                    placeholder="Enter your complete address"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                />
                            </label>

                        </div>
                    </div>

                    <div className="sc-booking-form-section">
                        <div className="sc-booking-step-heading">
                            <span className="sc-step-number">02</span>
                            <div>
                                <h2>Schedule your service</h2>
                                <p>Choose a convenient date and time.</p>
                            </div>
                        </div>

                        <div className="sc-booking-input-grid">

                            <label className="sc-booking-field">
                                <span>Preferred date</span>
                                <input
                                    type="date"
                                    value={date}
                                    min={getTodayDate()}
                                    onChange={(e) => setDate(e.target.value)}
                                />
                            </label>

                            <label className="sc-booking-field">
                                <span>Preferred time</span>
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                />
                            </label>

                        </div>
                    </div>

                    <button
                        className="sc-booking-primary-button sc-confirm-booking-button"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? "Confirming your booking..." : "Confirm Booking"}
                        {!loading && <span>→</span>}
                    </button>

                    <p className="sc-booking-secure-note">
                        Your booking details are handled securely.
                    </p>

                </div>

                <aside className="sc-booking-summary-column">

                    <div className="sc-booking-summary">
                        <span className="sc-eyebrow">YOUR SELECTION</span>
                        <h2>Selected professional</h2>

                        {provider && (
                            <>
                                <div className="sc-summary-provider">
                                    <div className="sc-summary-avatar">
                                        {provider.name?.charAt(0)?.toUpperCase() || "S"}
                                    </div>

                                    <div>
                                        <h3>{provider.name}</h3>
                                        <p>{provider.category}</p>
                                    </div>
                                </div>

                                <div className="sc-summary-divider" />

                                <div className="sc-summary-info">
                                    <span>Customer rating</span>
                                    <strong>
                                        ⭐ {provider.rating || 0}
                                        <small> ({provider.totalRatings || 0} ratings)</small>
                                    </strong>
                                </div>

                                <div className="sc-summary-info">
                                    <span>Hourly rate</span>
                                    <strong>₹{provider.price}/hour</strong>
                                </div>

                                <div className="sc-summary-info">
                                    <span>Distance</span>
                                    <strong>
                                        {provider.distanceKm != null
                                            ? `${provider.distanceKm} km away`
                                            : "Not available"}
                                    </strong>
                                </div>

                                <div className="sc-summary-divider" />

                                <div className="sc-summary-total">
                                    <span>Initial estimated rate</span>
                                    <strong>₹{provider.price}</strong>
                                </div>

                                <p className="sc-summary-disclaimer">
                                    Final bill will be calculated after service
                                    completion based on actual duration.
                                </p>
                            </>
                        )}
                    </div>

                    <div className="sc-booking-trust-note">
                        <span>✦</span>
                        <div>
                            <strong>Simple. Reliable. Trusted.</strong>
                            <p>
                                No advance payment. Pay after your service
                                is completed and the final bill is generated.
                            </p>
                        </div>
                    </div>

                </aside>

            </section>
        </main>
    )
}

export default Booking
