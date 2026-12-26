
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { io } from "socket.io-client"
import API_URL from "../config"
import LocationPicker from "../components/LocationPicker"

function ServicemanDashboard() {
    const [serviceman, setServiceman] = useState(null)
    const [available, setAvailable] = useState(true)
    const [loading, setLoading] = useState(false)
    const [bookings, setBookings] = useState([])
    const [bookingsLoading, setBookingsLoading] = useState(true)
    const [bookingsError, setBookingsError] = useState("")
    const [newBookingNotification, setNewBookingNotification] = useState(null)
    const [showNotifications, setShowNotifications] = useState(false)
    const [readNotifications, setReadNotifications] = useState([])

    const [profileForm, setProfileForm] = useState({
        name: "",
        phone: "",
        category: "",
        experience: "",
        area: "",
        price: ""
    })

    const [profileSaving, setProfileSaving] = useState(false)
    const [profileMessage, setProfileMessage] = useState("")
    const [selectedLocation, setSelectedLocation] = useState(null)
    const [serviceRadiusKm, setServiceRadiusKm] = useState("10")
    const [locationSaving, setLocationSaving] = useState(false)
    const [locationMessage, setLocationMessage] = useState("")

    const navigate = useNavigate()

    const name = localStorage.getItem("servicemanName")
    const status = localStorage.getItem("servicemanStatus")
    const token = localStorage.getItem("servicemanToken")

    const totalBookings = bookings.length

    const completedServices = bookings.filter(
        booking => booking.status === "completed"
    ).length

    const pendingBookings = bookings.filter(
        booking => booking.status === "pending"
    ).length

    const confirmedBookings = bookings.filter(
        booking => booking.status === "confirmed"
    ).length

    const unreadNotifications = bookings.filter(
        booking =>
            booking.status === "pending" &&
            !readNotifications.includes(booking._id)
    ).length

    useEffect(() => {
        if (!token) {
            navigate("/serviceman-login")
            return
        }

        const fetchProfile = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/api/serviceman/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch profile")
                }

                const profile = data.serviceman

                setServiceman(profile)
                setAvailable(profile.available)

                setProfileForm({
                    name: profile.name || "",
                    phone: profile.phone || "",
                    category: profile.category || "",
                    experience: profile.experience || "",
                    area: profile.area || "",
                    price: profile.price || ""
                })

            } catch (error) {
                console.error("Profile fetch error:", error)
                setProfileMessage(error.message)
            }
        }

        const fetchBookings = async () => {
            try {
                setBookingsLoading(true)
                setBookingsError("")

                const response = await fetch(
                    `${API_URL}/api/bookings/serviceman`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch bookings")
                }

                setBookings(data)

            } catch (error) {
                console.error("Bookings fetch error:", error)
                setBookingsError(error.message)
            } finally {
                setBookingsLoading(false)
            }
        }

        fetchProfile()
        fetchBookings()
    }, [])

    // REAL-TIME BOOKING NOTIFICATIONS
    useEffect(() => {
        if (!token || status !== "approved") {
            return
        }

        const socket = io(API_URL, {
            auth: {
                token: token
            }
        })

        socket.on("connect", () => {
            console.log("Connected to booking notifications")
        })

        socket.on("new-booking", (data) => {
            const newBooking = {
                _id: data.bookingId,
                name: data.customerName,
                phone: data.customerPhone,
                address: data.address,
                serviceType: data.serviceType,
                date: data.date,
                time: data.time,
                durationHours: data.durationHours,
                totalAmount: data.totalAmount,
                status: data.status
            }

            setBookings(prevBookings => {
                if (prevBookings.some(
                    booking => booking._id === newBooking._id
                )) {
                    return prevBookings
                }

                return [newBooking, ...prevBookings]
            })

            setNewBookingNotification(newBooking)
        })

        socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error.message)
        })

        return () => {
            socket.disconnect()
        }
    }, [token, status])

    function handleLogout() {
        localStorage.removeItem("servicemanToken")
        localStorage.removeItem("servicemanName")
        localStorage.removeItem("servicemanStatus")
        navigate("/")
    }

    const updateProfile = async () => {
        try {
            setProfileSaving(true)
            setProfileMessage("")

            const response = await fetch(`${API_URL}/api/serviceman/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(profileForm)
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to update profile")
            }

            setServiceman(data.serviceman)
            setProfileMessage("Profile updated successfully!")

        } catch (error) {
            setProfileMessage(error.message)
        } finally {
            setProfileSaving(false)
        }
    }

    const updateLocation = async () => {
        if (!selectedLocation) {
            setLocationMessage("Please select your location on the map.")
            return
        }

        try {
            setLocationSaving(true)
            setLocationMessage("")

            const token = localStorage.getItem("servicemanToken")

            const response = await fetch(`${API_URL}/api/serviceman/location`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    location: selectedLocation,
                    area: selectedLocation.address,
                    serviceRadiusKm: Number(serviceRadiusKm)
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to update location")
            }

            setLocationMessage("Location updated successfully!")

        } catch (error) {
            setLocationMessage(error.message)
        } finally {
            setLocationSaving(false)
        }
    }

    async function toggleAvailability() {
        setAvailable(!available)
    }

    const handleAcceptBooking = async (bookingId) => {
        try {
            const response = await fetch(
                `${API_URL}/api/bookings/${bookingId}/accept`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to accept booking")
            }

            setBookings(prevBookings =>
                prevBookings.map(booking =>
                    booking._id === bookingId ? data.booking : booking
                )
            )

            alert("Booking accepted successfully!")

        } catch (error) {
            alert(error.message)
        }
    }

    const handleStartService = async (bookingId) => {
        try {
            const response = await fetch(
                `${API_URL}/api/bookings/${bookingId}/start`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to start service")
            }

            setBookings(prevBookings =>
                prevBookings.map(booking =>
                    booking._id === bookingId ? data.booking : booking
                )
            )

            alert("Service started successfully!")

        } catch (error) {
            alert(error.message)
        }
    }

    const handleCompleteBooking = async (bookingId) => {
        try {
            const response = await fetch(
                `${API_URL}/api/bookings/${bookingId}/complete`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to complete service")
            }

            setBookings(prevBookings =>
                prevBookings.map(booking =>
                    booking._id === bookingId ? data.booking : booking
                )
            )

            alert("Service marked as completed!")

        } catch (error) {
            alert(error.message)
        }
    }

    function markNotificationRead(bookingId) {
        setReadNotifications(prev =>
            prev.includes(bookingId) ? prev : [...prev, bookingId]
        )

        setShowNotifications(false)

        document.getElementById("my-bookings")
            ?.scrollIntoView({ behavior: "smooth" })
    }

    function updateProfileField(key, value) {
        setProfileForm(prev => ({
            ...prev,
            [key]: value
        }))
    }

    if (!token) {
        return null
    }

    // PENDING APPROVAL SCREEN
    if (status === "pending") {
        return (
            <main className="sc-worker-status-page">
                <section className="sc-worker-status-card">
                    <div className="sc-worker-status-icon">◷</div>

                    <span className="sc-worker-form-eyebrow">
                        SERVICECONNECT PARTNER NETWORK
                    </span>

                    <h1>Application under <em>review.</em></h1>

                    <p>
                        Hello <strong>{name}</strong>, your application has
                        been submitted successfully. Our admin team is
                        reviewing your details. You will be notified once
                        your account is approved.
                    </p>

                    <div className="sc-worker-status-label pending">
                        <span></span>
                        Pending Approval
                    </div>

                    <button
                        className="sc-worker-auth-button"
                        onClick={handleLogout}
                    >
                        Logout <span>→</span>
                    </button>
                </section>
            </main>
        )
    }

    // REJECTED SCREEN
    if (status === "rejected") {
        return (
            <main className="sc-worker-status-page">
                <section className="sc-worker-status-card">
                    <div className="sc-worker-status-icon rejected">!</div>

                    <span className="sc-worker-form-eyebrow">
                        SERVICECONNECT PARTNER NETWORK
                    </span>

                    <h1>Application <em>not approved.</em></h1>

                    <p>
                        Sorry <strong>{name}</strong>, your application
                        was not approved at this time. Please contact
                        support for more information.
                    </p>

                    <div className="sc-worker-status-label rejected">
                        <span></span>
                        Application Rejected
                    </div>

                    <button
                        className="sc-worker-auth-button"
                        onClick={handleLogout}
                    >
                        Logout <span>→</span>
                    </button>
                </section>
            </main>
        )
    }

    // APPROVED DASHBOARD
    return (
        <main className="sc-worker-dashboard">

            {/* DASHBOARD HEADER */}

            <header className="sc-worker-dashboard-header">
                <div>
                    <span className="sc-worker-form-eyebrow">
                        SERVICECONNECT · PARTNER PORTAL
                    </span>

                    <h1>
                        Welcome back, <em>{name || "Partner"}.</em>
                    </h1>

                    <p>
                        Manage your bookings, services and professional profile.
                    </p>

                    <div className="sc-worker-verified">
                        <span>✓</span>
                        Your account is active and verified
                    </div>
                </div>

                <div className="sc-worker-header-actions">

                    <div className="sc-worker-notification-wrap">
                        <button
                            className="sc-worker-notification-button"
                            onClick={() => setShowNotifications(!showNotifications)}
                            title="Notifications"
                        >
                            ♧

                            {unreadNotifications > 0 && (
                                <span className="sc-worker-notification-count">
                                    {unreadNotifications}
                                </span>
                            )}
                        </button>

                        {showNotifications && (
                            <div className="sc-worker-notification-panel">
                                <div className="sc-worker-notification-heading">
                                    <div>
                                        <span className="sc-worker-form-eyebrow">
                                            UPDATES
                                        </span>
                                        <h3>Notifications</h3>
                                    </div>

                                    <button
                                        onClick={() => setShowNotifications(false)}
                                        aria-label="Close notifications"
                                    >
                                        ✕
                                    </button>
                                </div>

                                {pendingBookings === 0 ? (
                                    <p className="sc-worker-empty-notification">
                                        No new booking notifications.
                                    </p>
                                ) : (
                                    bookings
                                        .filter(booking => booking.status === "pending")
                                        .map(booking => (
                                            <button
                                                type="button"
                                                key={booking._id}
                                                className={`sc-worker-notification-item ${
                                                    readNotifications.includes(booking._id)
                                                        ? "read"
                                                        : ""
                                                }`}
                                                onClick={() => markNotificationRead(booking._id)}
                                            >
                                                <strong>
                                                    New Booking · {booking.serviceType}
                                                </strong>

                                                <span>Customer: {booking.name}</span>
                                                <span>
                                                    {booking.date} · {booking.time}
                                                </span>
                                            </button>
                                        ))
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        className="sc-worker-logout-button"
                        onClick={handleLogout}
                    >
                        Logout <span>↗</span>
                    </button>

                </div>
            </header>

            {/* STATISTICS */}

            <section className="sc-worker-stats-grid">

                <div className="sc-worker-stat-card">
                    <span className="sc-worker-stat-number">01</span>
                    <p>Total bookings</p>
                    <strong>{bookingsLoading ? "..." : totalBookings}</strong>
                    <span className="sc-worker-stat-caption">All assigned bookings</span>
                </div>

                <div className="sc-worker-stat-card">
                    <span className="sc-worker-stat-number">02</span>
                    <p>Completed services</p>
                    <strong>{bookingsLoading ? "..." : completedServices}</strong>
                    <span className="sc-worker-stat-caption">Successfully completed</span>
                </div>

                <div className="sc-worker-stat-card">
                    <span className="sc-worker-stat-number">03</span>
                    <p>Pending bookings</p>
                    <strong>{bookingsLoading ? "..." : pendingBookings}</strong>
                    <span className="sc-worker-stat-caption">Awaiting your response</span>
                </div>

                <div className="sc-worker-stat-card">
                    <span className="sc-worker-stat-number">04</span>
                    <p>Confirmed bookings</p>
                    <strong>{bookingsLoading ? "..." : confirmedBookings}</strong>
                    <span className="sc-worker-stat-caption">Accepted services</span>
                </div>

            </section>

            {/* AVAILABILITY */}

            <section className="sc-worker-dashboard-section sc-worker-availability">
                <div>
                    <span className="sc-worker-form-eyebrow">WORK STATUS</span>
                    <h2>My availability</h2>
                    <p>Manage whether you are currently available for work.</p>
                </div>

                <div className="sc-worker-availability-controls">
                    <span className={`sc-worker-availability-badge ${
                        available ? "available" : "unavailable"
                    }`}>
                        <span></span>
                        {available ? "Available" : "Not Available"}
                    </span>

                    <button
                        className={`sc-worker-secondary-button ${
                            available ? "set-unavailable" : ""
                        }`}
                        onClick={toggleAvailability}
                    >
                        {available ? "Set Unavailable" : "Set Available"}
                    </button>
                </div>
            </section>

            {/* BOOKINGS */}

            <section
                id="my-bookings"
                className="sc-worker-dashboard-section sc-worker-bookings-section"
            >
                <div className="sc-worker-section-header">
                    <div>
                        <span className="sc-worker-form-eyebrow">YOUR WORK</span>
                        <h2>My bookings</h2>
                        <p>Review customer requests and manage your services.</p>
                    </div>

                    <span className="sc-worker-booking-count">
                        {totalBookings} BOOKINGS
                    </span>
                </div>

                {newBookingNotification && (
                    <div className="sc-worker-new-booking-alert">
                        <div>
                            <strong>New booking received!</strong>
                            <p>
                                {newBookingNotification.name} has booked your
                                {" "}{newBookingNotification.serviceType} service.
                            </p>
                        </div>

                        <button
                            onClick={() => setNewBookingNotification(null)}
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {bookingsLoading ? (
                    <div className="sc-worker-empty-state">
                        <span className="sc-worker-loading-mark">◌</span>
                        <h3>Loading your bookings</h3>
                        <p>Please wait while we fetch your assigned services.</p>
                    </div>
                ) : bookingsError ? (
                    <div className="sc-worker-error-state">
                        <strong>Unable to load bookings</strong>
                        <p>{bookingsError}</p>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="sc-worker-empty-state">
                        <span className="sc-worker-empty-icon">⌂</span>
                        <h3>No bookings yet</h3>
                        <p>
                            New customer bookings assigned to you will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="sc-worker-booking-list">

                        {bookings.map((booking) => (
                            <article
                                className="sc-worker-booking-card"
                                key={booking._id}
                            >
                                <div className="sc-worker-booking-top">
                                    <div>
                                        <span className="sc-worker-form-eyebrow">
                                            SERVICE REQUEST
                                        </span>
                                        <h3>{booking.serviceType}</h3>
                                    </div>

                                    <span className={`sc-worker-booking-status ${
                                        booking.status
                                    }`}>
                                        {booking.status}
                                    </span>
                                </div>

                                <div className="sc-worker-booking-details">

                                    <div>
                                        <span>Customer</span>
                                        <strong>{booking.name || "—"}</strong>
                                    </div>

                                    <div>
                                        <span>Phone</span>
                                        <strong>{booking.phone || "—"}</strong>
                                    </div>

                                    <div>
                                        <span>Date</span>
                                        <strong>{booking.date || "—"}</strong>
                                    </div>

                                    <div>
                                        <span>Time</span>
                                        <strong>{booking.time || "—"}</strong>
                                    </div>

                                    <div>
                                        <span>Duration</span>
                                        <strong>
                                            {booking.durationHours || 1} hour(s)
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Booking amount</span>
                                        <strong>
                                            ₹{booking.totalAmount ?? "—"}
                                        </strong>
                                    </div>

                                    <div className="sc-worker-booking-address">
                                        <span>Service address</span>
                                        <strong>{booking.address || "—"}</strong>
                                    </div>

                                </div>

                                <div className="sc-worker-booking-actions">

                                    {booking.status === "pending" && (
                                        <button
                                            className="sc-worker-action-button primary"
                                            onClick={() => handleAcceptBooking(booking._id)}
                                        >
                                            Accept Booking <span>→</span>
                                        </button>
                                    )}

                                    {booking.status === "confirmed" &&
                                        !booking.serviceStartedAt && (
                                            <button
                                                className="sc-worker-action-button primary"
                                                onClick={() => handleStartService(booking._id)}
                                            >
                                                Start Service <span>→</span>
                                            </button>
                                        )}

                                    {booking.status === "confirmed" &&
                                        booking.serviceStartedAt && (
                                            <button
                                                className="sc-worker-action-button complete"
                                                onClick={() => handleCompleteBooking(booking._id)}
                                            >
                                                Complete Service <span>✓</span>
                                            </button>
                                        )}

                                    {booking.status === "completed" && (
                                        <span className="sc-worker-completed-label">
                                            ✓ Service completed
                                        </span>
                                    )}

                                </div>
                            </article>
                        ))}

                    </div>
                )}
            </section>

            {/* ACCOUNT DETAILS */}

            <section className="sc-worker-dashboard-section">
                <div className="sc-worker-section-header">
                    <div>
                        <span className="sc-worker-form-eyebrow">YOUR ACCOUNT</span>
                        <h2>Account details</h2>
                        <p>Your account information and customer feedback.</p>
                    </div>
                </div>

                <div className="sc-worker-account-grid">

                    <div className="sc-worker-account-item">
                        <span>Registered email</span>
                        <strong>{serviceman?.email || "Loading..."}</strong>
                    </div>

                    <div className="sc-worker-account-item">
                        <span>Customer rating</span>
                        <strong>
                            ⭐ {Number(serviceman?.rating || 0).toFixed(1)} / 5
                        </strong>
                    </div>

                    <div className="sc-worker-account-item">
                        <span>Total ratings</span>
                        <strong>{serviceman?.totalRatings || 0}</strong>
                    </div>

                    <div className="sc-worker-account-item">
                        <span>Account status</span>
                        <strong className="sc-worker-account-approved">
                            {serviceman?.status || "Loading..."}
                        </strong>
                    </div>

                </div>
            </section>

            {/* PROFILE */}

            <section className="sc-worker-dashboard-section">
                <div className="sc-worker-section-header">
                    <div>
                        <span className="sc-worker-form-eyebrow">PERSONAL INFORMATION</span>
                        <h2>My profile</h2>
                        <p>View and update your professional registration details.</p>
                    </div>
                </div>

                <div className="sc-worker-profile-grid">

                    {[
                        { label: "Full name", key: "name", type: "text" },
                        { label: "Phone number", key: "phone", type: "text" },
                        { label: "Experience", key: "experience", type: "text" },
                        { label: "Hourly price (₹)", key: "price", type: "number" },
                        { label: "Working area", key: "area", type: "text" }
                    ].map((field) => (
                        <label
                            className="sc-worker-profile-field"
                            key={field.key}
                        >
                            <span>{field.label}</span>
                            <input
                                type={field.type}
                                value={profileForm[field.key]}
                                onChange={(e) =>
                                    updateProfileField(field.key, e.target.value)
                                }
                            />
                        </label>
                    ))}

                    <label className="sc-worker-profile-field">
                        <span>Service category</span>
                        <select
                            value={profileForm.category}
                            onChange={(e) =>
                                updateProfileField("category", e.target.value)
                            }
                        >
                            {[
                                "Plumber",
                                "Electrician",
                                "Cleaning",
                                "Carpenter",
                                "Painting",
                                "AC Repair"
                            ].map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </label>

                </div>

                <div className="sc-worker-form-footer">
                    <button
                        className="sc-worker-action-button primary"
                        onClick={updateProfile}
                        disabled={profileSaving}
                    >
                        {profileSaving ? "Saving..." : "Save Profile Changes"}
                        {!profileSaving && <span>→</span>}
                    </button>

                    {profileMessage && (
                        <p className={`sc-worker-feedback ${
                            profileMessage.includes("successfully")
                                ? "success"
                                : "error"
                        }`}>
                            {profileMessage}
                        </p>
                    )}
                </div>
            </section>

            {/* SERVICE LOCATION */}

            <section className="sc-worker-dashboard-section">
                <div className="sc-worker-section-header">
                    <div>
                        <span className="sc-worker-form-eyebrow">SERVICE COVERAGE</span>
                        <h2>Update service location</h2>
                        <p>
                            Select your working location so nearby customers
                            can find your services.
                        </p>
                    </div>
                </div>

                <div className="sc-worker-location-map">
                    <LocationPicker onLocationSelect={setSelectedLocation} />
                </div>

                {selectedLocation && (
                    <div className="sc-worker-selected-location">
                        <span>✓</span>
                        <div>
                            <strong>Selected location</strong>
                            <p>{selectedLocation.address}</p>
                        </div>
                    </div>
                )}

                <div className="sc-worker-location-footer">

                    <label className="sc-worker-profile-field">
                        <span>Service radius</span>
                        <select
                            value={serviceRadiusKm}
                            onChange={(e) => setServiceRadiusKm(e.target.value)}
                        >
                            <option value="5">5 KM</option>
                            <option value="10">10 KM</option>
                            <option value="15">15 KM</option>
                            <option value="20">20 KM</option>
                            <option value="25">25 KM</option>
                        </select>
                    </label>

                    <button
                        className="sc-worker-action-button primary"
                        onClick={updateLocation}
                        disabled={locationSaving}
                    >
                        {locationSaving ? "Saving..." : "Save Service Location"}
                        {!locationSaving && <span>→</span>}
                    </button>

                </div>

                {locationMessage && (
                    <p className={`sc-worker-feedback ${
                        locationMessage.includes("successfully")
                            ? "success"
                            : "error"
                    }`}>
                        {locationMessage}
                    </p>
                )}
            </section>

            {/* FOOTER */}

            <footer className="sc-worker-dashboard-footer">
                <span>SERVICECONNECT</span>
                <p>Your skills. Your craft. Your opportunity.</p>
                <span>PROFESSIONAL PARTNER PORTAL</span>
            </footer>

        </main>
    )
}

export default ServicemanDashboard
