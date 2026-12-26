
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../config";

function Admin() {
    const [bookings, setBookings] = useState([]);
    const [servicemen, setServicemen] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("bookings");

    const adminToken = localStorage.getItem("adminToken");
    const navigate = useNavigate();

    function handleLogout() {
        localStorage.removeItem("adminToken");
        window.location.href = "/admin-login";
    }

    useEffect(() => {
        if (!adminToken) return;

        async function fetchAdminData() {
            try {
                const [bookingResponse, servicemanResponse] = await Promise.all([
                    fetch(`${API_URL}/api/bookings`, {
                        headers: {
                            Authorization: `Bearer ${adminToken}`
                        }
                    }),
                    fetch(`${API_URL}/api/serviceman`, {
                        headers: {
                            Authorization: `Bearer ${adminToken}`
                        }
                    })
                ]);

                if (bookingResponse.ok) {
                    const bookingData = await bookingResponse.json();
                    setBookings(bookingData);
                }

                if (servicemanResponse.ok) {
                    const servicemanData = await servicemanResponse.json();
                    setServicemen(servicemanData);
                }
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        }

        fetchAdminData();
    }, [adminToken]);

    async function updateBookingStatus(bookingId, newStatus) {
        try {
            const response = await fetch(
                `${API_URL}/api/bookings/${bookingId}/status`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${adminToken}`
                    },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            if (response.ok) {
                setBookings(prev =>
                    prev.map(b =>
                        b._id === bookingId
                            ? { ...b, status: newStatus }
                            : b
                    )
                );
            }
        } catch (err) {
            console.log(err);
        }
    }

    async function updateServicemanStatus(id, newStatus) {
        try {
            const response = await fetch(
                `${API_URL}/api/serviceman/${id}/${newStatus}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${adminToken}`
                    }
                }
            );

            if (response.ok) {
                setServicemen(prev =>
                    prev.map(s =>
                        s._id === id
                            ? {
                                ...s,
                                status: newStatus === "approve"
                                    ? "approved"
                                    : "rejected"
                            }
                            : s
                    )
                );
            }
        } catch (err) {
            console.log(err);
        }
    }

    if (!adminToken) {
        return (
            <div className="sc-admin-denied-page">
                <div className="sc-admin-denied-card">
                    <span className="sc-admin-denied-icon">!</span>
                    <span className="sc-admin-section-label">RESTRICTED AREA</span>
                    <h2>Access Denied</h2>
                    <p>
                        You must be an authorized administrator to access
                        this dashboard.
                    </p>
                    <button onClick={() => navigate("/admin-login")}>
                        Go to Admin Login →
                    </button>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="sc-admin-loading">
                <div className="sc-admin-loader"></div>
                <p>Preparing your dashboard...</p>
            </div>
        );
    }

    const pendingCount = servicemen.filter(
        s => s.status === "pending"
    ).length;

    const approvedCount = servicemen.filter(
        s => s.status === "approved"
    ).length;

    const completedCount = bookings.filter(
        b => b.status === "completed"
    ).length;

    return (
        <div className="sc-admin-dashboard">

            {/* Header */}

            <header className="sc-admin-header">
                <div className="sc-admin-header-brand">
                    <span className="sc-admin-header-mark">S.</span>
                    <div>
                        <h2>ServiceConnect</h2>
                        <p>ADMINISTRATION PANEL</p>
                    </div>
                </div>

                <div className="sc-admin-header-right">
                    <span className="sc-admin-online">
                        <span></span> Admin Workspace
                    </span>

                    <button
                        className="sc-admin-logout"
                        onClick={handleLogout}
                    >
                        Logout <span>↗</span>
                    </button>
                </div>
            </header>

            <main className="sc-admin-main">

                {/* Page Introduction */}

                <section className="sc-admin-intro">
                    <div>
                        <span className="sc-admin-section-label">
                            MANAGEMENT OVERVIEW
                        </span>
                        <h1>Admin Dashboard</h1>
                        <p>
                            Monitor bookings, manage professionals and
                            oversee your service platform.
                        </p>
                    </div>

                    <div className="sc-admin-date">
                        <span>WORKSPACE</span>
                        <strong>Service Management</strong>
                    </div>
                </section>

                {/* Statistics */}

                <section className="sc-admin-stats">

                    <div className="sc-admin-stat-card">
                        <div className="sc-admin-stat-top">
                            <span>Total Bookings</span>
                            <span className="sc-admin-stat-icon">▤</span>
                        </div>
                        <h2>{bookings.length}</h2>
                        <p>All customer bookings</p>
                    </div>

                    <div className="sc-admin-stat-card">
                        <div className="sc-admin-stat-top">
                            <span>Pending Approvals</span>
                            <span className="sc-admin-stat-icon">◷</span>
                        </div>
                        <h2>{pendingCount}</h2>
                        <p>Awaiting your review</p>
                    </div>

                    <div className="sc-admin-stat-card">
                        <div className="sc-admin-stat-top">
                            <span>Active Providers</span>
                            <span className="sc-admin-stat-icon">♧</span>
                        </div>
                        <h2>{approvedCount}</h2>
                        <p>Approved professionals</p>
                    </div>

                    <div className="sc-admin-stat-card">
                        <div className="sc-admin-stat-top">
                            <span>Completed</span>
                            <span className="sc-admin-stat-icon">✓</span>
                        </div>
                        <h2>{completedCount}</h2>
                        <p>Successfully completed</p>
                    </div>

                </section>

                {/* Management Tabs */}

                <section className="sc-admin-management">

                    <div className="sc-admin-management-heading">
                        <div>
                            <span className="sc-admin-section-label">
                                PLATFORM MANAGEMENT
                            </span>
                            <h2>Manage Operations</h2>
                        </div>
                    </div>

                    <div className="sc-admin-tabs">
                        <button
                            className={activeTab === "bookings" ? "active" : ""}
                            onClick={() => setActiveTab("bookings")}
                        >
                            All Bookings
                            <span>{bookings.length}</span>
                        </button>

                        <button
                            className={activeTab === "servicemen" ? "active" : ""}
                            onClick={() => setActiveTab("servicemen")}
                        >
                            Service Providers
                            <span>{servicemen.length}</span>
                            {pendingCount > 0 && (
                                <span className="sc-admin-tab-pending">
                                    {pendingCount} pending
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Bookings */}

                    {activeTab === "bookings" && (
                        <div className="sc-admin-content">

                            {bookings.length === 0 ? (
                                <div className="sc-admin-empty">
                                    <span>▤</span>
                                    <h3>No bookings yet</h3>
                                    <p>Customer bookings will appear here.</p>
                                </div>
                            ) : (
                                bookings.map(booking => (
                                    <article
                                        key={booking._id}
                                        className="sc-admin-record"
                                    >
                                        <div className="sc-admin-record-header">
                                            <div>
                                                <span className="sc-admin-record-label">
                                                    SERVICE BOOKING
                                                </span>
                                                <h3>{booking.serviceType}</h3>
                                            </div>

                                            <span className={`sc-admin-status sc-admin-status-${booking.status}`}>
                                                {booking.status}
                                            </span>
                                        </div>

                                        <div className="sc-admin-record-details">
                                            <div>
                                                <span>Customer</span>
                                                <strong>{booking.name}</strong>
                                            </div>

                                            <div>
                                                <span>Email</span>
                                                <strong>{booking.userEmail || "N/A"}</strong>
                                            </div>

                                            <div>
                                                <span>Phone</span>
                                                <strong>{booking.phone}</strong>
                                            </div>

                                            <div>
                                                <span>Scheduled Date</span>
                                                <strong>{booking.date} at {booking.time}</strong>
                                            </div>

                                            <div className="sc-admin-detail-full">
                                                <span>Service Address</span>
                                                <strong>{booking.address}</strong>
                                            </div>

                                            <div>
                                                <span>Booked On</span>
                                                <strong>
                                                    {new Date(booking.createdAt).toLocaleDateString()}
                                                </strong>
                                            </div>
                                        </div>


                                        {(booking.status === "pending" || booking.status === "confirmed") &&
                                            !booking.serviceStartedAt && (
                                                <div className="sc-admin-record-actions">
                                                    <button
                                                        className="sc-admin-cancel-button"
                                                        onClick={() => updateBookingStatus(booking._id, "cancelled")}
                                                    >
                                                        ✕ Cancel Booking
                                                    </button>
                                                </div>
                                            )}

                                    </article>
                                ))
                            )}

                        </div>
                    )}

                    {/* Service Providers */}

                    {activeTab === "servicemen" && (
                        <div className="sc-admin-content">

                            {servicemen.length === 0 ? (
                                <div className="sc-admin-empty">
                                    <span>♧</span>
                                    <h3>No applications yet</h3>
                                    <p>New professional applications will appear here.</p>
                                </div>
                            ) : (
                                servicemen.map(s => (
                                    <article
                                        key={s._id}
                                        className="sc-admin-record"
                                    >
                                        <div className="sc-admin-record-header">
                                            <div>
                                                <span className="sc-admin-record-label">
                                                    PROFESSIONAL APPLICATION
                                                </span>
                                                <h3>{s.name}</h3>
                                            </div>

                                            <span className={`sc-admin-status sc-admin-status-${s.status}`}>
                                                {s.status}
                                            </span>
                                        </div>

                                        <div className="sc-admin-record-details">
                                            <div>
                                                <span>Email</span>
                                                <strong>{s.email}</strong>
                                            </div>

                                            <div>
                                                <span>Phone</span>
                                                <strong>{s.phone}</strong>
                                            </div>

                                            <div>
                                                <span>Service Category</span>
                                                <strong>{s.category}</strong>
                                            </div>

                                            <div>
                                                <span>Experience</span>
                                                <strong>{s.experience}</strong>
                                            </div>

                                            <div>
                                                <span>Service Area</span>
                                                <strong>{s.area}</strong>
                                            </div>

                                            <div>
                                                <span>Hourly Price</span>
                                                <strong>₹{s.price}/hour</strong>
                                            </div>

                                            <div>
                                                <span>Applied On</span>
                                                <strong>
                                                    {new Date(s.createdAt).toLocaleDateString()}
                                                </strong>
                                            </div>
                                        </div>

                                        {s.status === "pending" && (
                                            <div className="sc-admin-record-actions">
                                                <button
                                                    className="sc-admin-complete-button"
                                                    onClick={() => updateServicemanStatus(s._id, "approve")}
                                                >
                                                    ✓ Approve Application
                                                </button>

                                                <button
                                                    className="sc-admin-cancel-button"
                                                    onClick={() => updateServicemanStatus(s._id, "reject")}
                                                >
                                                    ✕ Reject Application
                                                </button>
                                            </div>
                                        )}

                                        {s.status === "approved" && (
                                            <div className="sc-admin-provider-message approved">
                                                ✓ Approved — Active on platform
                                            </div>
                                        )}

                                        {s.status === "rejected" && (
                                            <div className="sc-admin-provider-message rejected">
                                                ✕ Application Rejected
                                            </div>
                                        )}

                                    </article>
                                ))
                            )}

                        </div>
                    )}

                </section>

                <footer className="sc-admin-footer">
                    <span>ServiceConnect Administration</span>
                    <span>Your home. In trusted hands.</span>
                </footer>

            </main>
        </div>
    );
}

export default Admin;
