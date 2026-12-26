import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../config"
import StarRating from "../components/StarRating"

function BookingHistory() {
    const navigate = useNavigate()
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const token = localStorage.getItem("token")

    useEffect(() => {
        if (!token) {
            setError("Please login to view bookings")
            setLoading(false)
            return
        }

        fetch(`${API_URL}/api/bookings/user`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
            .then(async res => {
                const data = await res.json()

                if (!res.ok) {
                    throw new Error(data.message || "Failed to load bookings")
                }

                return data
            })
            .then(data => {
                console.log("Booking data:", data)
                setBookings(data)
                setLoading(false)
            })
            .catch(err => {
                setError(err.message || "Failed to load bookings")
                setLoading(false)
            })
    }, [token])



    if (loading) {
        return <h2 style={{ textAlign: "center", marginTop: "50px", color: "#6F4E37" }}>Loading your bookings...</h2>
    }
    if (error) {
        return <h2 style={{ textAlign: "center", color: "red", marginTop: "50px" }}> {error}</h2>
    }
    if (bookings.length == 0) {
        return <h2 style={{ textAlign: "center", marginTop: "50px", color: "#6F4E37" }}>No bookings found. Book a service first!</h2>
    }

    return (
        <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px" }}>
            <h1 style={{ color: "#3E2723", marginBottom: "30px", textAlign: "center" }}>My Bookings</h1>

            {bookings.map((booking) => (
                <div key={booking._id} className="booking-history-card">
                    <div className="booking-history-heading">
                        <h3>{booking.serviceType}</h3>
                        <span className={`status-badge status-${booking.status}`}>
                            {booking.status.toUpperCase()}
                        </span>
                    </div>

                    <div className="booking-history-details">
                        <p>👤 Name: {booking.name}</p>
                        <p>📞 Phone: {booking.phone}</p>
                        <p>📍 Address: {booking.address}</p>
                        <p>📅 Date: {booking.date}</p>
                        <p>🕐 Time: {booking.time}</p>
                        <p>📝 Booked on: {new Date(booking.createdAt).toLocaleDateString()}</p>

                        <p>💰 Hourly Rate: ₹{booking.hourlyRate}</p>

                        <p>📋 Estimated Cost: ₹{booking.totalAmount}</p>

                        {booking.status === "completed" && (
                            <div style={{
                                marginTop: "15px",
                                padding: "15px",
                                background: "#F5EBDD",
                                borderRadius: "12px"
                            }}>
                                <h3 style={{ color: "#3E2723", marginTop: 0 }}>
                                    Final Service Bill
                                </h3>

                                <p>
                                    ⏱️ Actual Duration: {booking.actualDurationMinutes?.toFixed(2)} minutes
                                </p>

                                <p>
                                    💰 Hourly Rate: ₹{booking.hourlyRate}
                                </p>

                                <h3 style={{ color: "#2d8a4e", marginBottom: 0 }}>
                                    Final Amount: ₹{booking.finalAmount?.toFixed(2)}
                                </h3>
                            </div>
                        )}


                        <p style={{
                            color: booking.paymentStatus === "paid" ? "#2d8a4e" : "#dc3545",
                            fontWeight: "600"
                        }}>
                            💳 Payment: {booking.paymentStatus === "paid" ? "✅ Paid" : "❌ Unpaid"}
                        </p>

                        {booking.status === "completed" &&
                            booking.paymentStatus === "unpaid" &&
                            typeof booking.finalAmount === "number" &&
                            booking.finalAmount > 0 && (
                                <button
                                    onClick={() => {
                                        localStorage.setItem("lastBookingId", booking._id)
                                        navigate("/payment")
                                    }}
                                    style={{
                                        marginTop: "12px",
                                        padding: "10px 20px",
                                        background: "#6F4E37",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "10px",
                                        cursor: "pointer",
                                        fontWeight: "600"
                                    }}
                                >
                                    Pay Now ₹{booking.finalAmount.toFixed(2)}
                                </button>
                            )}

                    </div>

                    {booking.status === "completed" && !booking.isRated && (
                        <div style={{ marginTop: "12px" }}>
                            <p style={{ color: "#6F4E37", fontWeight: "600", marginBottom: "6px" }}>
                                Rate this service:
                            </p>
                            {console.log("Provider ID from booking:", booking.providerId)}
                            <StarRating
                                providerId={booking.providerId}
                                bookingId={booking._id}
                                currentRating={0}
                                onRated={() => {
                                    setBookings(prevBookings =>
                                        prevBookings.map(b =>
                                            b._id === booking._id
                                                ? { ...b, isRated: true }
                                                : b
                                        )
                                    )
                                }}
                            />
                        </div>
                    )}
                    {booking.isRated && (
                        <p style={{ color: "#C89B6D", marginTop: "10px", fontWeight: "600" }}>
                            ✅ You have rated this service
                        </p>
                    )}
                </div>
            ))}
        </div>
    )
}

export default BookingHistory