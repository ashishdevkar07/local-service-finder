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

    const name = localStorage.getItem("servicemanName")
    const status = localStorage.getItem("servicemanStatus")
    const token = localStorage.getItem("servicemanToken")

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

        fetchProfile()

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

        fetchBookings()
    }, [])

    // Real-time booking notifications
    useEffect(() => {
        console.log("Socket notification effect started")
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
            console.log("🔔 NEW BOOKING EVENT RECEIVED:", data)

            // Convert notification data into the booking format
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

            // Add booking without creating duplicates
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
                    booking._id === bookingId
                        ? data.booking
                        : booking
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
                    booking._id === bookingId
                        ? data.booking
                        : booking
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
                    booking._id === bookingId
                        ? data.booking
                        : booking
                )
            )

            alert("Service marked as completed!")

        } catch (error) {
            alert(error.message)
        }
    }

    // Not logged in
    if (!token) {
        return null
    }

    // Pending Approval
    if (status === "pending") {
        return (
            <div style={{ textAlign: "center", marginTop: "100px", padding: "20px" }}>
                <div style={{ background: "white", maxWidth: "500px", margin: "0 auto", padding: "40px", borderRadius: "20px", boxShadow: "0 8px 30px rgba(111,78,55,0.12)" }}>
                    <h2 style={{ color: "#3E2723", marginBottom: "16px" }}>⏳ Application Under Review</h2>
                    <p style={{ color: "#8B7355", lineHeight: "1.8" }}>
                        Hello <strong>{name}</strong>, your application has been submitted successfully.
                        Our admin team is reviewing your details. You will be notified once approved.
                    </p>
                    <button
                        onClick={handleLogout}
                        style={{
                            marginTop: "24px",
                            padding: "10px 24px",
                            background: "linear-gradient(135deg, #6F4E37, #C89B6D)",
                            color: "white",
                            border: "none",
                            borderRadius: "20px",
                            cursor: "pointer",
                            fontFamily: "Poppins, sans-serif"
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>
        )
    }

    // Rejected 
    if (status === "rejected") {
        return (
            <div style={{ textAlign: "center", marginTop: "100px", padding: "20px" }}>
                <div style={{ background: "white", maxWidth: "500px", margin: "0 auto", padding: "40px", borderRadius: "20px", boxShadow: "0 8px 30px rgba(111,78,55,0.12)" }}>
                    <h2 style={{ color: "#dc3545", marginBottom: "16px" }}>❌ Application Rejected</h2>
                    <p style={{ color: "#8B7355", lineHeight: "1.8" }}>
                        Sorry <strong>{name}</strong>, your application was not approved at this time.
                        Please contact support for more information.
                    </p>
                    <button
                        onClick={handleLogout}
                        style={{
                            marginTop: "24px",
                            padding: "10px 24px",
                            background: "#dc3545",
                            color: "white",
                            border: "none",
                            borderRadius: "20px",
                            cursor: "pointer",
                            fontFamily: "Poppins, sans-serif"
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>
        )
    }

    // Approved - show full dashboard
    return (
        <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px" }}>
            <div style={{ background: "white", borderRadius: "20px", padding: "30px", boxShadow: "0 8px 30px rgba(111,78,55,0.12)", marginBottom: "24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <h1 style={{ color: "#3E2723", marginBottom: "6px" }}>Welcome, {name}! 👋</h1>
                        <p style={{ color: "#8B7355" }}>✅ Your account is active and verified</p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>

                        {/* Notification Bell */}
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            style={{
                                position: "relative",
                                background: "#F5EBDD",
                                border: "none",
                                borderRadius: "50%",
                                width: "44px",
                                height: "44px",
                                cursor: "pointer",
                                fontSize: "21px"
                            }}
                            title="Notifications"
                        >
                            🔔

                            {bookings.filter(
                                booking =>
                                    booking.status === "pending" &&
                                    !readNotifications.includes(booking._id)
                            ).length > 0 && (
                                    <span style={{
                                        position: "absolute",
                                        top: "-5px",
                                        right: "-5px",
                                        background: "#dc3545",
                                        color: "white",
                                        borderRadius: "50%",
                                        minWidth: "19px",
                                        height: "19px",
                                        fontSize: "11px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontWeight: "bold"
                                    }}>
                                        {bookings.filter(
                                            booking =>
                                                booking.status === "pending" &&
                                                !readNotifications.includes(booking._id)
                                        ).length}
                                    </span>
                                )}
                        </button>

                        {/* Logout */}
                        <button
                            onClick={handleLogout}
                            style={{
                                padding: "8px 20px",
                                background: "transparent",
                                color: "#6F4E37",
                                border: "2px solid #6F4E37",
                                borderRadius: "20px",
                                cursor: "pointer",
                                fontFamily: "Poppins, sans-serif",
                                fontWeight: "600"
                            }}
                        >
                            Logout
                        </button>

                    </div>
                    {/* Notification Dropdown */}
                    {showNotifications && (
                        <div style={{
                            marginTop: "20px",
                            padding: "20px",
                            background: "#FFFDF9",
                            border: "1px solid #E8DCCB",
                            borderRadius: "14px"
                        }}>

                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "15px"
                            }}>
                                <h3 style={{ color: "#3E2723", margin: 0 }}>
                                    Notifications
                                </h3>

                                <button
                                    onClick={() => setShowNotifications(false)}
                                    style={{
                                        border: "none",
                                        background: "transparent",
                                        fontSize: "20px",
                                        cursor: "pointer"
                                    }}
                                >
                                    ✕
                                </button>
                            </div>

                            {bookings.filter(
                                booking => booking.status === "pending"
                            ).length === 0 ? (

                                <p>No new booking notifications.</p>

                            ) : (

                                bookings
                                    .filter(booking => booking.status === "pending")
                                    .map(booking => (
                                        <div
                                            key={booking._id}
                                            onClick={() => {
                                                setReadNotifications(prev =>
                                                    prev.includes(booking._id)
                                                        ? prev
                                                        : [...prev, booking._id]
                                                )

                                                setShowNotifications(false)

                                                document.getElementById("my-bookings")
                                                    ?.scrollIntoView({ behavior: "smooth" })
                                            }}
                                            style={{
                                                padding: "14px",
                                                marginBottom: "10px",
                                                background: readNotifications.includes(booking._id)
                                                    ? "#FFFFFF"
                                                    : "#F5EBDD",
                                                borderRadius: "10px",
                                                cursor: "pointer",
                                                border: "1px solid #E8DCCB"
                                            }}
                                        >
                                            <strong>
                                                🔔 New Booking: {booking.serviceType}
                                            </strong>

                                            <p>Customer: {booking.name}</p>

                                            <p>
                                                Date: {booking.date} | Time: {booking.time}
                                            </p>
                                        </div>
                                    ))
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Booking Statistics */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "20px",
                marginBottom: "24px"
            }}>
                {[
                    {
                        title: "TOTAL BOOKINGS",
                        value: totalBookings,
                        color: "#6F4E37"
                    },
                    {
                        title: "COMPLETED SERVICES",
                        value: completedServices,
                        color: "#2d8a4e"
                    },
                    {
                        title: "PENDING BOOKINGS",
                        value: pendingBookings,
                        color: "#d97706"
                    },
                    {
                        title: "CONFIRMED BOOKINGS",
                        value: confirmedBookings,
                        color: "#2563eb"
                    }
                ].map((stat) => (
                    <div
                        key={stat.title}
                        style={{
                            background: "white",
                            borderRadius: "20px",
                            padding: "24px",
                            boxShadow: "0 4px 15px rgba(111,78,55,0.08)",
                            textAlign: "center"
                        }}
                    >
                        <h3 style={{
                            color: "#8B7355",
                            fontSize: "13px",
                            marginBottom: "12px"
                        }}>
                            {stat.title}
                        </h3>

                        <p style={{
                            color: stat.color,
                            fontSize: "30px",
                            fontWeight: "700",
                            margin: 0
                        }}>
                            {bookingsLoading ? "..." : stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Availability Toggle */}
            <div style={{ background: "white", borderRadius: "20px", padding: "30px", boxShadow: "0 8px 30px rgba(111,78,55,0.12)", marginBottom: "24px" }}>
                <h2 style={{ color: "#3E2723", marginBottom: "16px" }}>My Availability</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <p style={{ color: "#8B7355" }}>Current Status:</p>
                    <span style={{
                        padding: "6px 20px",
                        background: available ? "#D1FAE5" : "#FEE2E2",
                        color: available ? "#065F46" : "#991B1B",
                        borderRadius: "20px",
                        fontWeight: "700",
                        fontSize: "14px"
                    }}>
                        {available ? "✅ Available" : "❌ Not Available"}
                    </span>
                    <button
                        onClick={toggleAvailability}
                        style={{
                            padding: "8px 20px",
                            background: available ? "#dc3545" : "linear-gradient(135deg, #6F4E37, #C89B6D)",
                            color: "white",
                            border: "none",
                            borderRadius: "20px",
                            cursor: "pointer",
                            fontFamily: "Poppins, sans-serif",
                            fontWeight: "600"
                        }}
                    >
                        {available ? "Set Unavailable" : "Set Available"}
                    </button>
                </div>
            </div>

            {/* My Bookings */}
            <div id="my-bookings" style={{
                background: "white",
                borderRadius: "20px",
                padding: "30px",
                boxShadow: "0 8px 30px rgba(111,78,55,0.12)",
                marginBottom: "24px"
            }}>
                <h2 style={{ color: "#3E2723", marginBottom: "20px" }}>
                    📋 My Bookings
                </h2>

                {newBookingNotification && (
                    <div style={{
                        background: "#D1FAE5",
                        border: "1px solid #10B981",
                        borderRadius: "12px",
                        padding: "16px",
                        marginBottom: "20px"
                    }}>
                        <h3 style={{ color: "#065F46", marginTop: 0 }}>
                            🔔 New Booking Received!
                        </h3>

                        <p style={{ color: "#065F46" }}>
                            {newBookingNotification.name} has booked your
                            {` ${newBookingNotification.serviceType} service.`}
                        </p>

                        <button
                            onClick={() => setNewBookingNotification(null)}
                            style={{
                                padding: "8px 16px",
                                background: "#065F46",
                                color: "white",
                                border: "none",
                                borderRadius: "8px",
                                cursor: "pointer"
                            }}
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {bookingsLoading ? (
                    <p>Loading bookings...</p>
                ) : bookingsError ? (
                    <p style={{ color: "#dc3545" }}>{bookingsError}</p>
                ) : bookings.length === 0 ? (
                    <p style={{ color: "#8B7355" }}>
                        No bookings assigned to you yet.
                    </p>
                ) : (
                    <div style={{ display: "grid", gap: "18px" }}>
                        {bookings.map((booking) => (
                            <div
                                key={booking._id}
                                style={{
                                    border: "1px solid #eee",
                                    borderRadius: "14px",
                                    padding: "20px"
                                }}
                            >
                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: "10px"
                                }}>
                                    <h3 style={{ color: "#3E2723", margin: 0 }}>
                                        {booking.serviceType}
                                    </h3>

                                    <span style={{
                                        padding: "6px 14px",
                                        borderRadius: "20px",
                                        background: "#F5EBDD",
                                        color: "#6F4E37",
                                        fontWeight: "600",
                                        fontSize: "13px"
                                    }}>
                                        {booking.status}
                                    </span>
                                </div>

                                <div style={{
                                    marginTop: "16px",
                                    color: "#8B7355",
                                    lineHeight: "1.9"
                                }}>
                                    <p><strong>Customer:</strong> {booking.name}</p>
                                    <p><strong>Phone:</strong> {booking.phone}</p>
                                    <p><strong>Address:</strong> {booking.address}</p>
                                    <p><strong>Date:</strong> {booking.date}</p>
                                    <p><strong>Time:</strong> {booking.time}</p>
                                    <p><strong>Duration:</strong> {booking.durationHours || 1} hour(s)</p>
                                    <p><strong>Amount:</strong> ₹{booking.totalAmount ?? "—"}</p>


                                    {/* Booking Actions */}
                                    <div style={{
                                        display: "flex",
                                        gap: "12px",
                                        marginTop: "18px",
                                        flexWrap: "wrap"
                                    }}>
                                        {booking.status === "pending" && (
                                            <button
                                                onClick={() => handleAcceptBooking(booking._id)}
                                                style={{
                                                    padding: "10px 20px",
                                                    background: "#2563eb",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "10px",
                                                    cursor: "pointer",
                                                    fontWeight: "600"
                                                }}
                                            >
                                                Accept Booking
                                            </button>
                                        )}

                                        {booking.status === "confirmed" && !booking.serviceStartedAt && (
                                            <button
                                                onClick={() => handleStartService(booking._id)}
                                                style={{
                                                    padding: "10px 20px",
                                                    background: "#2563eb",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "10px",
                                                    cursor: "pointer",
                                                    fontWeight: "600"
                                                }}
                                            >
                                                Start Service
                                            </button>
                                        )}

                                        {booking.status === "confirmed" && booking.serviceStartedAt && (
                                            <button
                                                onClick={() => handleCompleteBooking(booking._id)}
                                                style={{
                                                    padding: "10px 20px",
                                                    background: "#2d8a4e",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "10px",
                                                    cursor: "pointer",
                                                    fontWeight: "600"
                                                }}
                                            >
                                                Complete Service
                                            </button>
                                        )}

                                        {booking.status === "completed" && (
                                            <span style={{
                                                color: "#2d8a4e",
                                                fontWeight: "700"
                                            }}>
                                                ✓ Service Completed
                                            </span>
                                        )}
                                    </div>


                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Account Details */}
            <div style={{
                background: "white",
                borderRadius: "20px",
                padding: "30px",
                boxShadow: "0 8px 30px rgba(111,78,55,0.12)",
                marginBottom: "24px"
            }}>
                <h2 style={{ color: "#3E2723", marginBottom: "20px" }}>
                    Account Details
                </h2>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "20px"
                }}>
                    <div>
                        <p style={{ color: "#8B7355" }}>Registered Email</p>
                        <strong>{serviceman?.email || "Loading..."}</strong>
                    </div>

                    <div>
                        <p style={{ color: "#8B7355" }}>Customer Rating</p>
                        <strong>
                            ⭐ {Number(serviceman?.rating || 0).toFixed(1)} / 5
                        </strong>
                    </div>

                    <div>
                        <p style={{ color: "#8B7355" }}>Total Ratings</p>
                        <strong>{serviceman?.totalRatings || 0}</strong>
                    </div>

                    <div>
                        <p style={{ color: "#8B7355" }}>Account Status</p>
                        <strong>{serviceman?.status || "Loading..."}</strong>
                    </div>
                </div>
            </div>

            {/* My Profile */}
            <div style={{
                background: "white",
                borderRadius: "20px",
                padding: "30px",
                boxShadow: "0 8px 30px rgba(111,78,55,0.12)",
                marginBottom: "24px"
            }}>
                <h2 style={{ color: "#3E2723", marginBottom: "10px" }}>
                    👤 My Profile
                </h2>

                <p style={{ color: "#8B7355", marginBottom: "24px" }}>
                    View and update your registration information.
                </p>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "18px"
                }}>
                    {[
                        { label: "Full Name", key: "name" },
                        { label: "Phone Number", key: "phone" },
                        { label: "Experience", key: "experience" },
                        { label: "Hourly Price (₹)", key: "price" },
                        { label: "Working Area", key: "area" }
                    ].map((field) => (
                        <div key={field.key}>
                            <label style={{ color: "#3E2723", fontWeight: "600" }}>
                                {field.label}
                            </label>

                            <input
                                type="text"
                                value={profileForm[field.key]}
                                onChange={(e) =>
                                    setProfileForm({
                                        ...profileForm,
                                        [field.key]: e.target.value
                                    })
                                }
                                style={{
                                    width: "100%",
                                    boxSizing: "border-box",
                                    padding: "12px",
                                    marginTop: "8px",
                                    border: "1px solid #ddd",
                                    borderRadius: "10px"
                                }}
                            />
                        </div>
                    ))}

                    <div>
                        <label style={{ color: "#3E2723", fontWeight: "600" }}>
                            Service Category
                        </label>

                        <select
                            value={profileForm.category}
                            onChange={(e) =>
                                setProfileForm({
                                    ...profileForm,
                                    category: e.target.value
                                })
                            }
                            style={{
                                width: "100%",
                                padding: "12px",
                                marginTop: "8px",
                                border: "1px solid #ddd",
                                borderRadius: "10px"
                            }}
                        >
                            {["Plumber", "Electrician", "Cleaning", "Carpenter", "Painting", "AC Repair"].map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <button
                    onClick={updateProfile}
                    disabled={profileSaving}
                    style={{
                        marginTop: "24px",
                        padding: "12px 24px",
                        background: "linear-gradient(135deg, #6F4E37, #C89B6D)",
                        color: "white",
                        border: "none",
                        borderRadius: "20px",
                        cursor: profileSaving ? "not-allowed" : "pointer",
                        fontWeight: "600"
                    }}
                >
                    {profileSaving ? "Saving..." : "Save Changes"}
                </button>

                {profileMessage && (
                    <p style={{ marginTop: "15px", color: "#2d8a4e" }}>
                        {profileMessage}
                    </p>
                )}
            </div>

            {/* Update Service Location */}
            <div style={{
                background: "white",
                borderRadius: "20px",
                padding: "30px",
                boxShadow: "0 8px 30px rgba(111,78,55,0.12)",
                marginBottom: "24px"
            }}>
                <h2 style={{ color: "#3E2723", marginBottom: "10px" }}>
                    📍 Update Service Location
                </h2>

                <p style={{ color: "#8B7355", marginBottom: "20px" }}>
                    Select your actual working location so nearby customers can find you.
                </p>

                <LocationPicker
                    onLocationSelect={setSelectedLocation}
                />

                {selectedLocation && (
                    <p style={{ color: "#2d8a4e", marginTop: "12px" }}>
                        Selected: {selectedLocation.address}
                    </p>
                )}

                <div style={{ marginTop: "20px" }}>
                    <label style={{ color: "#3E2723", fontWeight: "600" }}>
                        Service Radius
                    </label>

                    <select
                        value={serviceRadiusKm}
                        onChange={(e) => setServiceRadiusKm(e.target.value)}
                        style={{
                            display: "block",
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            borderRadius: "10px",
                            border: "1px solid #ddd"
                        }}
                    >
                        <option value="5">5 KM</option>
                        <option value="10">10 KM</option>
                        <option value="15">15 KM</option>
                        <option value="20">20 KM</option>
                        <option value="25">25 KM</option>
                    </select>
                </div>

                <button
                    onClick={updateLocation}
                    disabled={locationSaving}
                    style={{
                        marginTop: "20px",
                        padding: "12px 24px",
                        background: "linear-gradient(135deg, #6F4E37, #C89B6D)",
                        color: "white",
                        border: "none",
                        borderRadius: "20px",
                        cursor: locationSaving ? "not-allowed" : "pointer",
                        fontWeight: "600"
                    }}
                >
                    {locationSaving ? "Saving..." : "Save Service Location"}
                </button>

                {locationMessage && (
                    <p style={{ marginTop: "15px", color: "#2d8a4e" }}>
                        {locationMessage}
                    </p>
                )}
            </div>

            {/* Info Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div style={{ background: "white", borderRadius: "20px", padding: "24px", boxShadow: "0 4px 15px rgba(111,78,55,0.08)", textAlign: "center" }}>
                    <h3 style={{ color: "#6F4E37", fontSize: "14px", marginBottom: "8px" }}>ACCOUNT STATUS</h3>
                    <p style={{ color: "#2d8a4e", fontWeight: "700", fontSize: "18px" }}>✅ Approved</p>
                </div>
                <div style={{ background: "white", borderRadius: "20px", padding: "24px", boxShadow: "0 4px 15px rgba(111,78,55,0.08)", textAlign: "center" }}>
                    <h3 style={{ color: "#6F4E37", fontSize: "14px", marginBottom: "8px" }}>PLATFORM</h3>
                    <p style={{ color: "#3E2723", fontWeight: "700", fontSize: "18px" }}>Local Service Finder</p>
                </div>
            </div>
        </div>
    )
}

export default ServicemanDashboard