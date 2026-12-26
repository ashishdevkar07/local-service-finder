
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import API_URL from "../config"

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

    function formatCardNumber(value) {
        return value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim()
    }

    function handleCardNumber(e) {
        const formatted = formatCardNumber(e.target.value.replace(/\D/g, ""))

        if (formatted.length <= 19) {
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
            setError("Please enter a valid CVV")
            return
        }

        try {
            setLoading(true)
            setError("")

            await new Promise(resolve => setTimeout(resolve, 2000))

            if (!bookingId) {
                throw new Error("Booking ID not found. Please create a booking first.")
            }

            const token = localStorage.getItem("token")

            const response = await fetch(
                `${API_URL}/api/bookings/${bookingId}/payment`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Payment update failed.")
            }

            setpaid(true)

        } catch (err) {
            setError(err.message || "Payment failed. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    // Loading screen
    if (bookingLoading) {
        return (
            <div className="sc-payment-state">
                <div className="sc-payment-loader"></div>
                <h2>Preparing your final bill</h2>
                <p>Please wait while we retrieve your booking details.</p>
            </div>
        )
    }

    // Booking error screen
    if (!booking) {
        return (
            <div className="sc-payment-state">
                <div className="sc-payment-state-icon">!</div>
                <h2>Unable to load payment details</h2>
                <p className="sc-payment-error-text">
                    {error || "Booking details not available"}
                </p>
                <button
                    className="sc-payment-primary-button"
                    onClick={() => navigate("/my-bookings")}
                >
                    Back to My Bookings
                    <span>→</span>
                </button>
            </div>
        )
    }

    // Payment success screen
    if (paid) {
        return (
            <main className="sc-payment-page">
                <div className="sc-payment-success">

                    <div className="sc-payment-success-icon">
                        <span>✓</span>
                    </div>

                    <p className="sc-payment-eyebrow">
                        SERVICECONNECT · PAYMENT CONFIRMATION
                    </p>

                    <h1>Payment successful.</h1>

                    <p className="sc-payment-success-description">
                        Your payment has been received. Thank you for choosing
                        ServiceConnect for your home service needs.
                    </p>

                    <div className="sc-payment-receipt">

                        <div className="sc-payment-receipt-header">
                            <div>
                                <span className="sc-payment-small-label">
                                    PAYMENT RECEIPT
                                </span>
                                <h3>Transaction summary</h3>
                            </div>

                            <span className="sc-payment-paid-badge">
                                ✓ PAID
                            </span>
                        </div>

                        <div className="sc-payment-receipt-amount">
                            <span>Amount paid</span>
                            <strong>₹{amount}</strong>
                        </div>

                        <div className="sc-payment-receipt-divider"></div>

                        <div className="sc-payment-summary-row">
                            <span>Service</span>
                            <strong>{service}</strong>
                        </div>

                        <div className="sc-payment-summary-row">
                            <span>Professional</span>
                            <strong>{providerName}</strong>
                        </div>

                        <div className="sc-payment-summary-row">
                            <span>Hourly rate</span>
                            <strong>₹{hourlyRate}/hour</strong>
                        </div>

                        <div className="sc-payment-summary-row">
                            <span>Actual duration</span>
                            <strong>{duration} minutes</strong>
                        </div>

                        <div className="sc-payment-summary-row">
                            <span>Payment method</span>
                            <strong>Card ending {cardNumber.slice(-4)}</strong>
                        </div>

                        <div className="sc-payment-summary-row">
                            <span>Date</span>
                            <strong>{new Date().toLocaleDateString()}</strong>
                        </div>

                        <div className="sc-payment-receipt-footer">
                            <span>Payment status</span>
                            <strong>Successfully paid</strong>
                        </div>

                    </div>

                    <button
                        className="sc-payment-primary-button"
                        onClick={() => navigate("/my-bookings")}
                    >
                        View My Bookings
                        <span>→</span>
                    </button>

                    <p className="sc-payment-success-note">
                        Thank you for trusting ServiceConnect.
                    </p>

                </div>
            </main>
        )
    }

    // Payment form
    return (
        <main className="sc-payment-page">

            <div className="sc-payment-container">

                {/* Page heading */}
                <div className="sc-payment-heading">
                    <p className="sc-payment-eyebrow">
                        SERVICECONNECT · SECURE CHECKOUT
                    </p>

                    <h1>Complete your payment.</h1>

                    <p>
                        Your service is complete. Review your final bill
                        and complete the payment below.
                    </p>
                </div>

                <div className="sc-payment-layout">

                    {/* LEFT: Booking summary */}
                    <section className="sc-payment-summary">

                        <div className="sc-payment-section-heading">
                            <div>
                                <span className="sc-payment-small-label">
                                    YOUR BOOKING
                                </span>
                                <h2>Final bill summary</h2>
                            </div>

                            <span className="sc-payment-completed-badge">
                                ✓ COMPLETED
                            </span>
                        </div>

                        <div className="sc-payment-service-block">
                            <div className="sc-payment-service-icon">
                                ✦
                            </div>

                            <div>
                                <span>Service requested</span>
                                <h3>{service}</h3>
                                <p>Provided by {providerName}</p>
                            </div>
                        </div>

                        <div className="sc-payment-bill-details">

                            <div className="sc-payment-summary-row">
                                <span>Professional</span>
                                <strong>{providerName}</strong>
                            </div>

                            <div className="sc-payment-summary-row">
                                <span>Hourly rate</span>
                                <strong>₹{hourlyRate}/hour</strong>
                            </div>

                            <div className="sc-payment-summary-row">
                                <span>Actual service duration</span>
                                <strong>{duration} minutes</strong>
                            </div>

                        </div>

                        <div className="sc-payment-total">
                            <div>
                                <span>Total amount payable</span>
                                <p>Final service charges</p>
                            </div>

                            <strong>₹{amount}</strong>
                        </div>

                        <div className="sc-payment-assurance">
                            <span>✓</span>
                            <p>
                                Your final amount is calculated using the
                                actual service duration recorded for this booking.
                            </p>
                        </div>

                    </section>

                    {/* RIGHT: Payment form */}
                    <section className="sc-payment-form-section">

                        <div className="sc-payment-section-heading">
                            <div>
                                <span className="sc-payment-small-label">
                                    PAYMENT DETAILS
                                </span>
                                <h2>Card information</h2>
                            </div>
                        </div>

                        {/* Card preview */}
                        <div className="sc-payment-card-preview">

                            <div className="sc-payment-card-top">
                                <span className="sc-payment-card-brand">
                                    SERVICECONNECT
                                </span>
                                <span className="sc-payment-card-chip">▦</span>
                            </div>

                            <div className="sc-payment-card-number">
                                {cardNumber || "•••• •••• •••• ••••"}
                            </div>

                            <div className="sc-payment-card-bottom">

                                <div>
                                    <span>CARD HOLDER</span>
                                    <strong>{cardName || "YOUR NAME"}</strong>
                                </div>

                                <div>
                                    <span>EXPIRES</span>
                                    <strong>{expiry || "MM/YY"}</strong>
                                </div>

                            </div>

                        </div>

                        {error && (
                            <div className="sc-payment-error">
                                <span>!</span>
                                {error}
                            </div>
                        )}

                        {/* Card fields */}
                        <div className="sc-payment-fields">

                            <div className="sc-payment-field">
                                <label htmlFor="payment-card-name">
                                    Name on card
                                </label>

                                <input
                                    id="payment-card-name"
                                    type="text"
                                    placeholder="Enter cardholder name"
                                    value={cardName}
                                    onChange={(e) => setCardName(e.target.value)}
                                    autoComplete="cc-name"
                                />
                            </div>

                            <div className="sc-payment-field">
                                <label htmlFor="payment-card-number">
                                    Card number
                                </label>

                                <input
                                    id="payment-card-number"
                                    type="text"
                                    placeholder="1234 5678 9012 3456"
                                    value={cardNumber}
                                    onChange={handleCardNumber}
                                    maxLength="19"
                                    inputMode="numeric"
                                    autoComplete="cc-number"
                                />
                            </div>

                            <div className="sc-payment-field-row">

                                <div className="sc-payment-field">
                                    <label htmlFor="payment-expiry">
                                        Expiry date
                                    </label>

                                    <input
                                        id="payment-expiry"
                                        type="text"
                                        placeholder="MM/YY"
                                        value={expiry}
                                        onChange={handleExpiry}
                                        maxLength="5"
                                        inputMode="numeric"
                                        autoComplete="cc-exp"
                                    />
                                </div>

                                <div className="sc-payment-field">
                                    <label htmlFor="payment-cvv">
                                        CVV
                                    </label>

                                    <input
                                        id="payment-cvv"
                                        type="password"
                                        placeholder="•••"
                                        value={cvv}
                                        onChange={handleCvv}
                                        maxLength="3"
                                        inputMode="numeric"
                                        autoComplete="cc-csc"
                                    />
                                </div>

                            </div>

                            <button
                                className="sc-payment-primary-button sc-payment-submit"
                                onClick={handlePayment}
                                disabled={loading}
                            >
                                {loading
                                    ? "Processing payment..."
                                    : `Pay ₹${amount}`
                                }

                                {!loading && <span>→</span>}
                            </button>

                        </div>

                        <div className="sc-payment-security">
                            <span>◇</span>
                            <p>
                                Demo payment simulation. No real card transaction
                                is processed.
                            </p>
                        </div>

                    </section>

                </div>

            </div>

        </main>
    )
}

export default Payment
