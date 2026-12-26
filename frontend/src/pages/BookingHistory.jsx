
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../config";
import StarRating from "../components/StarRating";

function BookingHistory() {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {
        if (!token) {
            setError("Please login to view bookings");
            setLoading(false);
            return;
        }

        fetch(`${API_URL}/api/bookings/user`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
            .then(async res => {
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || "Failed to load bookings");
                }

                return data;
            })
            .then(data => {
                setBookings(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message || "Failed to load bookings");
                setLoading(false);
            });
    }, [token]);

    if (loading) {
        return (
            <div className="sc-history-state">
                <div className="sc-history-loader"></div>
                <h2>Loading your bookings</h2>
                <p>Getting your service history ready...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="sc-history-state">
                <div className="sc-history-state-icon">!</div>
                <h2>Unable to load bookings</h2>
                <p>{error}</p>
                {!token && (
                    <button
                        className="sc-history-primary-button"
                        onClick={() => navigate("/login")}
                    >
                        Login to Continue
                    </button>
                )}
            </div>
        );
    }

    if (bookings.length === 0) {
        return (
            <div className="sc-history-state">
                <div className="sc-history-state-icon">⌕</div>
                <h2>No bookings yet</h2>
                <p>
                    Your service bookings will appear here.
                    Find a trusted professional for your home today.
                </p>
                <button
                    className="sc-history-primary-button"
                    onClick={() => navigate("/services")}
                >
                    Explore Services
                </button>
            </div>
        );
    }

    return (
        <main className="sc-history-page">

            <section className="sc-history-hero">
                <div>
                    <span className="sc-history-eyebrow">
                        YOUR SERVICECONNECT ACCOUNT
                    </span>
                    <h1>My Bookings</h1>
                    <p>
                        Keep track of your services, payments and
                        professional ratings in one place.
                    </p>
                </div>

                <div className="sc-history-summary">
                    <span>TOTAL BOOKINGS</span>
                    <strong>{bookings.length}</strong>
                    <small>Your service history</small>
                </div>
            </section>

            <section className="sc-history-content">

                <div className="sc-history-section-heading">
                    <div>
                        <span className="sc-history-eyebrow">
                            BOOKING RECORDS
                        </span>
                        <h2>Your Service Activity</h2>
                    </div>
                    <button
                        className="sc-history-explore-button"
                        onClick={() => navigate("/services")}
                    >
                        Book Another Service →
                    </button>
                </div>

                <div className="sc-history-list">

                    {bookings.map((booking) => (
                        <article
                            key={booking._id}
                            className="sc-history-card"
                        >

                            <div className="sc-history-card-header">
                                <div className="sc-history-service-heading">
                                    <span className="sc-history-service-icon">
                                        ✦
                                    </span>
                                    <div>
                                        <span className="sc-history-card-label">
                                            SERVICE BOOKING
                                        </span>
                                        <h3>{booking.serviceType}</h3>
                                    </div>
                                </div>

                                <span className={`sc-history-status sc-history-status-${booking.status}`}>
                                    {booking.status.toUpperCase()}
                                </span>
                            </div>

                            <div className="sc-history-details">

                                <div className="sc-history-detail">
                                    <span>Customer name</span>
                                    <strong>{booking.name}</strong>
                                </div>

                                <div className="sc-history-detail">
                                    <span>Phone number</span>
                                    <strong>{booking.phone}</strong>
                                </div>

                                <div className="sc-history-detail sc-history-detail-wide">
                                    <span>Service address</span>
                                    <strong>{booking.address}</strong>
                                </div>

                                <div className="sc-history-detail">
                                    <span>Booking date</span>
                                    <strong>{booking.date}</strong>
                                </div>

                                <div className="sc-history-detail">
                                    <span>Scheduled time</span>
                                    <strong>{booking.time}</strong>
                                </div>

                                <div className="sc-history-detail">
                                    <span>Booked on</span>
                                    <strong>
                                        {new Date(booking.createdAt).toLocaleDateString()}
                                    </strong>
                                </div>

                                <div className="sc-history-detail">
                                    <span>Hourly rate</span>
                                    <strong>₹{booking.hourlyRate}</strong>
                                </div>

                                <div className="sc-history-detail">
                                    <span>Estimated cost</span>
                                    <strong>₹{booking.totalAmount}</strong>
                                </div>

                            </div>

                            {booking.status === "completed" && (
                                <div className="sc-history-final-bill">
                                    <div className="sc-history-bill-heading">
                                        <div>
                                            <span className="sc-history-card-label">
                                                COMPLETED SERVICE
                                            </span>
                                            <h4>Final Service Bill</h4>
                                        </div>
                                        <span className="sc-history-bill-icon">✓</span>
                                    </div>

                                    <div className="sc-history-bill-details">
                                        <div>
                                            <span>Actual duration</span>
                                            <strong>
                                                {booking.actualDurationMinutes?.toFixed(2)} minutes
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Hourly rate</span>
                                            <strong>₹{booking.hourlyRate}</strong>
                                        </div>
                                    </div>

                                    <div className="sc-history-final-amount">
                                        <span>Final Amount</span>
                                        <strong>
                                            ₹{booking.finalAmount?.toFixed(2)}
                                        </strong>
                                    </div>
                                </div>
                            )}

                            <div className="sc-history-card-footer">

                                <div className={`sc-history-payment ${booking.paymentStatus === "paid" ? "sc-history-payment-paid" : "sc-history-payment-unpaid"}`}>
                                    <span>
                                        {booking.paymentStatus === "paid" ? "✓" : "!"}
                                    </span>
                                    <div>
                                        <small>PAYMENT STATUS</small>
                                        <strong>
                                            {booking.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                                        </strong>
                                    </div>
                                </div>

                                {booking.status === "completed" &&
                                    booking.paymentStatus === "unpaid" &&
                                    typeof booking.finalAmount === "number" &&
                                    booking.finalAmount > 0 && (
                                        <button
                                            className="sc-history-pay-button"
                                            onClick={() => {
                                                localStorage.setItem("lastBookingId", booking._id);
                                                navigate("/payment");
                                            }}
                                        >
                                            Pay Now ₹{booking.finalAmount.toFixed(2)}
                                            <span>→</span>
                                        </button>
                                    )}
                            </div>

                            {booking.status === "completed" && !booking.isRated && (
                                <div className="sc-history-rating">
                                    <div>
                                        <span className="sc-history-eyebrow">
                                            SHARE YOUR EXPERIENCE
                                        </span>
                                        <h4>Rate this service</h4>
                                        <p>Your feedback helps other customers.</p>
                                    </div>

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
                                            );
                                        }}
                                    />
                                </div>
                            )}

                            {booking.isRated && (
                                <div className="sc-history-rated-message">
                                    <span>✓</span>
                                    You have rated this service
                                </div>
                            )}

                        </article>
                    ))}

                </div>
            </section>
        </main>
    );
}

export default BookingHistory;
