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

    // Get today's date in local format
    function getTodayDate() {
        const today = new Date()
        const year = today.getFullYear()
        const month = String(today.getMonth() + 1).padStart(2, "0")
        const day = String(today.getDate()).padStart(2, "0")

        return `${year}-${month}-${day}`
    }

    // Get current local time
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

    console.log("Received Provider ID in Booking:", providerId)
    console.log("Selected Provider:", provider)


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

            console.log("Selected Provider ID:", providerId)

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

    // Direct booking: select category and location first
    if (!providerId) {
        return (
            <div className="booking-form">
                <h1>Find a Service Provider</h1>

                <p>Select your service category and location.</p>

                {error && (
                    <p style={{ color: "red" }}>{error}</p>
                )}

                <select
                    value={selectedCategory}
                    onChange={(e) => {
                        setSelectedCategory(e.target.value)
                        setError("")
                        setCustomerLocation(null)
                    }}
                >
                    <option value="">Select Service Category</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Electrician">Electrician</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Carpenter">Carpenter</option>
                    <option value="Painting">Painting</option>
                    <option value="AC Repair">AC Repair</option>
                </select>

                {selectedCategory && (
                    <LocationPicker
                        onLocationSelect={setCustomerLocation}
                    />
                )}

                <button
                    onClick={handleFindProviders}
                    disabled={!selectedCategory || !customerLocation}
                >
                    Find Nearby Providers
                </button>
            </div>
        )
    }

    if (submitted) {
        return (
            <div className="booking-success">
                <h2>Booking Confirmed! ✅</h2>
                <p>Name: {name}</p>
                <p>Phone: {phone}</p>
                <p>Address: {address}</p>
                <p>Service: {serviceType}</p>
                <p>Date: {date}</p>
                <p>Time: {time}</p>
                <p style={{ color: "#2d8a4e", fontWeight: "600" }}>
                    Your booking has been saved successfully!
                </p>

                <p style={{
                    color: "#6F4E37",
                    fontWeight: "600",
                    margin: "16px 0"
                }}>
                    No advance payment is required. You can pay after the service is completed and the final bill is generated.
                </p>

                <button
                    onClick={() => navigate("/my-bookings")}
                >
                    View My Bookings
                </button>

                <button onClick={handleReset}>Book Another Service</button>
            </div>
        )
    }

    return (
        <div className="booking-form">
            <h1>Book a Service</h1>

            {provider && (
                <div className="provider-card">
                    <h3>Selected Service Professional</h3>

                    <h2>{provider.name}</h2>

                    <p>Service: {provider.category}</p>

                    <p>Rating: ⭐ {provider.rating} ({provider.totalRatings} ratings)</p>

                    <p>Price: ₹{provider.price}/hour</p>

                    <p>Distance: {provider.distanceKm} km away</p>
                </div>
            )}

            {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}

            <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <input
                type="text"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
            />

            <input
                type="text"
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
            />



            <input
                type="date"
                value={date}
                min={getTodayDate()}
                onChange={(e) => setDate(e.target.value)}
            />

            <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
            />

            <button onClick={handleSubmit} disabled={loading}>
                {loading ? "Booking..." : "Confirm Booking"}
            </button>
        </div>
    )
}

export default Booking