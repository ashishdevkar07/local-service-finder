import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import API_URL from "../config";

function Payment() {
    const [cardName, setCardName] = useState("")
    const [cardNumber, setCardNumber] = useState("")
    const [expiry, setExpiry] = useState("")
    const [cvv, setCvv] = useState("")
    const [loading, setLoading] = useState(false)
    const [paid, setpaid] = useState(false)
    const [error, setError] = useState("")
    const [booking, setBooking] = useState(null)
    const [bookingLoading, setBookingLoading] = useState(true)
    const navigate = useNavigate()

    // Get selected completed booking
    const bookingId = localStorage.getItem("lastBookingId")

    useEffect(() => {
        async function fetchBooking() {
            try {
                const token = localStorage.getItem("token")

                if (!bookingId || !token) {
                    throw new Error("Booking or login details not found")
                }

                const response = await fetch(`${API_URL}/api/bookings/user`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load booking")
                }

                const selectedBooking = data.find(
                    item => item._id === bookingId
                )

                if (!selectedBooking) {
                    throw new Error("Booking not found")
                }

                if (
                    selectedBooking.status !== "completed" ||
                    typeof selectedBooking.finalAmount !== "number" ||
                    selectedBooking.finalAmount <= 0
                ) {
                    throw new Error("Payment is available only after service completion")
                }

                if (selectedBooking.paymentStatus === "paid") {
                    throw new Error("This booking has already been paid")
                }

                setBooking(selectedBooking)

            } catch (err) {
                setError(err.message)
            } finally {
                setBookingLoading(false)
            }
        }

        fetchBooking()
    }, [bookingId])

    const service = booking?.serviceType || "Service"
    const amount = booking?.finalAmount?.toFixed(2) || "0.00"
    const hourlyRate = booking?.hourlyRate || "0"
    const duration = booking?.actualDurationMinutes?.toFixed(2) || "0"
    const providerName = localStorage.getItem("bookingProvider") || "Selected Provider"


    console.log("Booking ID for payment:", bookingId)


    if (bookingLoading) {
        return (
            <h2 style={{
                textAlign: "center",
                marginTop: "50px",
                color: "#6F4E37"
            }}>
                Loading final bill...
            </h2>
        )
    }

    if (!booking) {
        return (
            <div style={{
                textAlign: "center",
                marginTop: "50px",
                padding: "20px"
            }}>
                <h2 style={{ color: "#3E2723" }}>
                    Unable to load payment details
                </h2>
                <p style={{ color: "#dc3545" }}>
                    {error || "Booking details not available"}
                </p>
                <button onClick={() => navigate("/my-bookings")}>
                    Back to My Bookings
                </button>
            </div>
        )
    }


    function formatCardNumber(value) {
        //Add space after every 4 digits - like real card
        return value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim()
    }

    function handleCardNumber(e) {
        const formatted = formatCardNumber(e.target.value.replace(/\D/g, ""))
        if (formatted.length <= 29) {
            setCardNumber(formatted)
        }
    }

    function handleExpiry(e) {
        let value = e.target.value.replace(/\D/g, "")
        if (value.length >= 2) {
            value = value.slice(0, 2) + "/" + value.slice(2)
        }
        if (value.length <= 5) {
            setExpiry(value)
        }
    }

    function handleCvv(e) {
        const value = e.target.value.replace(/\D/g, "")
        if (value.length <= 3) {
            setCvv(value)
        }
    }

    async function handlePayment() {
        if (!cardName || !cardNumber || !expiry || !cvv) {
            setError("Please fill all card details")
            return
        }

        if (cardNumber.replace(/\s/g, "").length < 16) {
            setError("Please enter a valid 16 digit card number")
            return
        }

        if (cvv.length < 3) {
            setError("Plase enter a valid CVV")
            return
        }

        try {
            setLoading(true)
            setError("")

            // simulate payment processing delay
            await new Promise(resolve => setTimeout(resolve, 2000))

            // Save payment to database
            if (!bookingId) {
                throw new Error("Booking ID not found. Please create a booking first.")
            }

            const token = localStorage.getItem("token")

            const response = await fetch(`${API_URL}/api/bookings/${bookingId}/payment`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Payment update failed.")
            }

            setpaid(true)

            setpaid(true)

        } catch (err) {
            setError(err.message || "Payment failed. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    // Payment success screen
    if (paid) {
        return (
            <div style={{ maxWidth: "500px", margin: "40px auto", padding: "0 20px" }}>
                <div style={{
                    background: "white",
                    borderRadius: "24px",
                    padding: "40px",
                    boxShadow: "0 8px 30px rgba(111,78,55,0.12)",
                    textAlign: "center"
                }}>
                    <div style={{ fontSize: "60px", marginBottom: "16px" }}>✅</div>
                    <h2 style={{ color: "#3E2723", marginBottom: "10px" }}>Payment Successful!</h2>
                    <p style={{ color: "#8B7355", marginBottom: "24px" }}>
                        Your payment of <strong>₹{amount}</strong> for <strong>{service}</strong> has been received.
                    </p>

                    {/* Receipt */}
                    <div style={{
                        background: "#F8F4EF",
                        borderRadius: "16px",
                        padding: "20px",
                        marginBottom: "24px",
                        textAlign: "left"
                    }}>
                        <h3 style={{ color: "#6F4E37", marginBottom: "12px", fontSize: "16px" }}>
                            Payment Receipt
                        </h3>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                            <p style={{ color: "#8B7355", fontSize: "14px" }}>Service</p>
                            <p style={{ color: "#3E2723", fontWeight: "600", fontSize: "14px" }}>{service}</p>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                            <p style={{ color: "#8B7355", fontSize: "14px" }}>Amount Paid</p>
                            <p style={{ color: "#3E2723", fontWeight: "600", fontSize: "14px" }}>₹{amount}</p>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                            <p style={{ color: "#8B7355", fontSize: "14px" }}>Hourly Rate</p>
                            <p style={{ color: "#3E2723", fontWeight: "600", fontSize: "14px" }}>
                                ₹{hourlyRate}/hour
                            </p>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                            <p style={{ color: "#8B7355", fontSize: "14px" }}>Actual Duration</p>
                            <p style={{ color: "#3E2723", fontWeight: "600", fontSize: "14px" }}>
                                {duration} minutes
                            </p>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                            <p style={{ color: "#8B7355", fontSize: "14px" }}>Payment Method</p>
                            <p style={{ color: "#3E2723", fontWeight: "600", fontSize: "14px" }}>
                                Card ending {cardNumber.slice(-4)}
                            </p>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                            <p style={{ color: "#8B7355", fontSize: "14px" }}>Date</p>
                            <p style={{ color: "#3E2723", fontWeight: "600", fontSize: "14px" }}>
                                {new Date().toLocaleDateString()}
                            </p>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <p style={{ color: "#8B7355", fontSize: "14px" }}>Status</p>
                            <p style={{ color: "#2d8a4e", fontWeight: "700", fontSize: "14px" }}>✅ Paid</p>
                        </div>
                    </div>

                    <button
                        onClick={() => navigate("/my-bookings")}
                        style={{
                            width: "100%",
                            padding: "14px",
                            background: "linear-gradient(135deg, #6F4E37, #C89B6D)",
                            color: "white",
                            border: "none",
                            borderRadius: "12px",
                            cursor: "pointer",
                            fontFamily: "Poppins, sans-serif",
                            fontWeight: "600",
                            fontSize: "16px"
                        }}
                    >
                        View My Bookings
                    </button>
                </div>
            </div>
        )
    }


    // Payment form
    return (
        <div style={{ maxWidth: "500px", margin: "40px auto", padding: "0 20px" }}>
            <div style={{
                background: "white",
                borderRadius: "24px",
                padding: "40px",
                boxShadow: "0 8px 30px rgba(111,78,55,0.12)",
                overflow: "hidden"
            }}>
                <h1 style={{ color: "#3E2723", marginBottom: "6px" }}>Payment</h1>
                <p style={{ color: "#8B7355", marginBottom: "24px", fontSize: "14px" }}>
                    Paying ₹{amount} for {service}
                </p>

                {/* Booking Summary */}
                <div style={{
                    background: "#F8F4EF",
                    borderRadius: "14px",
                    padding: "18px",
                    marginBottom: "24px"
                }}>
                    <h3 style={{ color: "#6F4E37", marginBottom: "12px" }}>
                        Booking Summary
                    </h3>

                    <p>Service: <strong>{service}</strong></p>
                    <p>Professional: <strong>{providerName}</strong></p>
                    <p>Hourly Rate: <strong>₹{hourlyRate}/hour</strong></p>
                    <p>
                        Actual Duration: {duration} minutes
                    </p>

                    <hr style={{ border: "1px solid #EFE7DD", margin: "12px 0" }} />

                    <p style={{ fontSize: "18px", color: "#3E2723" }}>
                        Total Amount: <strong>₹{amount}</strong>
                    </p>
                </div>

                {error && <p style={{ color: "red", fontSize: "14px", marginBottom: "12px" }}>{error}</p>}

                {/* Card Preview */}
                <div style={{
                    background: "linear-gradient(135deg, #6F4E37, #C89B6D)",
                    borderRadius: "16px",
                    padding: "24px",
                    marginBottom: "24px",
                    color: "white"
                }}>
                    <p style={{ fontSize: "12px", opacity: "0.8", marginBottom: "16px" }}>DEBIT / CREDIT CARD</p>
                    <p style={{ fontSize: "20px", letterSpacing: "3px", marginBottom: "16px", fontFamily: "monospace" }}>
                        {cardNumber || "•••• •••• •••• ••••"}
                    </p>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div>
                            <p style={{ fontSize: "10px", opacity: "0.7" }}>CARD HOLDER</p>
                            <p style={{ fontSize: "14px" }}>{cardName || "YOUR NAME"}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: "10px", opacity: "0.7" }}>EXPIRES</p>
                            <p style={{ fontSize: "14px" }}>{expiry || "MM/YY"}</p>
                        </div>
                    </div>
                </div>

                {/* Form fields */}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <input
                        type="text"
                        placeholder="Name on Card"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        style={{
                            padding: "12px 16px",
                            border: "2px solid #EFE7DD",
                            borderRadius: "12px",
                            fontSize: "15px",
                            fontFamily: "Inter, sans-serif",
                            background: "#FFF8F0",
                            outline: "none"
                        }}
                    />
                    <input
                        type="text"
                        placeholder="Card Number"
                        value={cardNumber}
                        onChange={handleCardNumber}
                        maxLength="19"
                        style={{
                            padding: "12px 16px",
                            border: "2px solid #EFE7DD",
                            borderRadius: "12px",
                            fontSize: "15px",
                            fontFamily: "monospace",
                            background: "#FFF8F0",
                            outline: "none",
                            letterSpacing: "2px"
                        }}
                    />
                    <div style={{ display: "flex", gap: "12px", width: "100%" }}>
                        <input
                            type="text"
                            placeholder="MM/YY"
                            value={expiry}
                            onChange={handleExpiry}
                            maxLength="5"
                            style={{
                                padding: "12px 16px",
                                border: "2px solid #EFE7DD",
                                borderRadius: "12px",
                                fontSize: "15px",
                                fontFamily: "Inter, sans-serif",
                                background: "#FFF8F0",
                                outline: "none",
                                flex: 1,
                                minWidth: 0,
                            }}
                        />
                        <input
                            type="password"
                            placeholder="CVV"
                            value={cvv}
                            onChange={handleCvv}
                            maxLength="3"
                            style={{
                                padding: "12px 16px",
                                border: "2px solid #EFE7DD",
                                borderRadius: "12px",
                                fontSize: "15px",
                                fontFamily: "Inter, sans-serif",
                                background: "#FFF8F0",
                                outline: "none",
                                flex: 1,
                                minWidth: 0,
                            }}
                        />
                    </div>

                    <button
                        onClick={handlePayment}
                        disabled={loading}
                        style={{
                            padding: "14px",
                            background: loading ? "#ccc" : "linear-gradient(135deg, #6F4E37, #C89B6D)",
                            color: "white",
                            border: "none",
                            borderRadius: "12px",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontSize: "16px",
                            fontWeight: "600",
                            fontFamily: "Poppins, sans-serif",
                            transition: "all 0.3s"
                        }}
                    >
                        {loading ? "Processing Payment..." : `Pay ₹${amount}`}
                    </button>

                    <p style={{ textAlign: "center", fontSize: "12px", color: "#8B7355" }}>
                        Demo payment simulation — no real card transaction is processed.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Payment