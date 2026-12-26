
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from "react-router-dom"
import API_URL from "../config"

function ServiceProviders() {
    const [providers, setProviders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const navigate = useNavigate()
    const routeLocation = useLocation()

    // Get category and customer location from Services page
    const selectedCategory = routeLocation.state?.category
    const customerLocation = routeLocation.state?.customerLocation

    useEffect(() => {
        async function fetchProviders() {
            try {
                setLoading(true)
                setError("")

                if (!customerLocation?.coordinates) {
                    throw new Error(
                        "Customer location is missing. Please select your location again."
                    )
                }

                const [longitude, latitude] = customerLocation.coordinates

                const params = new URLSearchParams({
                    latitude: latitude,
                    longitude: longitude,
                    category: selectedCategory || ""
                })

                const response = await fetch(
                    `${API_URL}/api/providers?${params.toString()}`
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load providers")
                }

                setProviders(data)

            } catch (err) {
                setError(err.message || "Failed to load providers")
            } finally {
                setLoading(false)
            }
        }

        fetchProviders()
    }, [selectedCategory, customerLocation])

    if (loading) {
        return (
            <h2 style={{ textAlign: "center", marginTop: "50px" }}>
                Finding nearby providers...
            </h2>
        )
    }

    if (error) {
        return (
            <div style={{ textAlign: "center", marginTop: "50px" }}>
                <h2 style={{ color: "red" }}>{error}</h2>
                <button onClick={() => navigate("/services")}>
                    Select Location Again
                </button>
            </div>
        )
    }

    return (
        <div>
            <div style={{ textAlign: "center", padding: "30px 20px 10px" }}>
                <h1 style={{ color: "#1F4E79", fontSize: "32px" }}>
                    {selectedCategory || "All"} Service Providers
                </h1>

                <p style={{ color: "#888", marginTop: "8px" }}>
                    Nearby professionals available in your area
                </p>

                <p style={{ color: "#888", marginTop: "5px" }}>
                    📍 {customerLocation?.address}
                </p>
            </div>

            <div className="provider-grid">

                {providers.length === 0 ? (
                    <h3 style={{ textAlign: "center", width: "100%" }}>
                        No providers found within their service radius.
                        Try another location.
                    </h3>
                ) : (

                    providers.map((provider) => (
                        <div className="provider-card" key={provider._id}>
                            <h3>{provider.name}</h3>

                            <p>📂 Category: {provider.category}</p>

                            <p>
                                ⭐ Rating: {provider.rating} ({provider.totalRatings} ratings)
                            </p>

                            <p>💰 Price: ₹{provider.price}/hour</p>

                            <p>📞 Phone: {provider.phone}</p>

                            <p>
                                📍 Distance: {provider.distanceKm} km away
                            </p>

                            <p>
                                Service radius: {provider.serviceRadiusKm || 10} km
                            </p>

                            <p style={{ color: "#1abc9c" }}>
                                ✅ Available
                            </p>

                            <button
                                onClick={() => {
                                    navigate("/booking", {
                                        state: {
                                            providerId: provider._id,
                                            provider: provider,
                                            category: provider.category,
                                            customerLocation: customerLocation
                                        }
                                    })
                                }}
                            >
                                Book Now
                            </button>
                        </div>
                    ))

                )}

            </div>
        </div>
    )
}

export default ServiceProviders
