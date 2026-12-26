
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from "react-router-dom"
import API_URL from "../config"

function ServiceProviders() {
    const [providers, setProviders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const navigate = useNavigate()
    const routeLocation = useLocation()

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
            <div className="sc-providers-state">
                <div className="sc-providers-loader"></div>
                <h2>Finding professionals near you</h2>
                <p>Searching for trusted service providers in your area...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="sc-providers-state">
                <div className="sc-providers-state-icon">!</div>
                <h2>Unable to find providers</h2>
                <p>{error}</p>
                <button
                    className="sc-providers-primary-button"
                    onClick={() => navigate("/services")}
                >
                    Select Location Again
                </button>
            </div>
        )
    }

    return (
        <main className="sc-providers-page">

            <section className="sc-providers-hero">
                <div className="sc-providers-hero-content">
                    <span className="sc-providers-eyebrow">
                        SERVICECONNECT PROFESSIONALS
                    </span>

                    <h1>
                        Find the right professional
                        <br />
                        for your <span>home.</span>
                    </h1>

                    <p>
                        Connect with trusted local professionals and get
                        quality service right at your doorstep.
                    </p>

                    <div className="sc-providers-location">
                        <span>⌖</span>
                        <div>
                            <small>YOUR SERVICE LOCATION</small>
                            <p>{customerLocation?.address || "Location selected"}</p>
                        </div>
                    </div>
                </div>

                <div className="sc-providers-hero-image">
                    <img
                        src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=85"
                        alt="Professional home service technician"
                    />
                    <div className="sc-providers-image-caption">
                        <span>✦</span>
                        Trusted professionals for your home
                    </div>
                </div>
            </section>

            <section className="sc-providers-results">

                <div className="sc-providers-section-heading">
                    <div>
                        <span className="sc-providers-eyebrow">
                            AVAILABLE NEAR YOU
                        </span>
                        <h2>
                            {selectedCategory || "All"} Professionals
                        </h2>
                        <p>
                            Choose a professional that suits your needs.
                        </p>
                    </div>

                    <div className="sc-providers-count">
                        <strong>{providers.length}</strong>
                        <span>Professionals found</span>
                    </div>
                </div>

                {providers.length === 0 ? (
                    <div className="sc-providers-empty">
                        <div className="sc-providers-empty-icon">⌕</div>
                        <h3>No professionals found nearby</h3>
                        <p>
                            We couldn't find any providers within their
                            service radius. Try selecting another location.
                        </p>
                        <button
                            className="sc-providers-primary-button"
                            onClick={() => navigate("/services")}
                        >
                            Choose Another Location
                        </button>
                    </div>
                ) : (
                    <div className="sc-providers-grid">

                        {providers.map((provider) => (
                            <article
                                className="sc-provider-card"
                                key={provider._id}
                            >
                                <div className="sc-provider-card-top">
                                    <div className="sc-provider-avatar">
                                        {provider.name?.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="sc-provider-identity">
                                        <span className="sc-provider-category">
                                            {provider.category}
                                        </span>
                                        <h3>{provider.name}</h3>
                                        <div className="sc-provider-rating">
                                            <span>★</span>
                                            <strong>{provider.rating}</strong>
                                            <span>
                                                ({provider.totalRatings} ratings)
                                            </span>
                                        </div>
                                    </div>

                                    <span className="sc-provider-available">
                                        <span></span>
                                        Available
                                    </span>
                                </div>

                                <div className="sc-provider-details">
                                    <div className="sc-provider-detail">
                                        <span>Hourly price</span>
                                        <strong>₹{provider.price}/hr</strong>
                                    </div>

                                    <div className="sc-provider-detail">
                                        <span>Distance from you</span>
                                        <strong>{provider.distanceKm} km</strong>
                                    </div>

                                    <div className="sc-provider-detail">
                                        <span>Service coverage</span>
                                        <strong>
                                            {provider.serviceRadiusKm || 10} km
                                        </strong>
                                    </div>

                                    <div className="sc-provider-detail">
                                        <span>Contact number</span>
                                        <strong>{provider.phone}</strong>
                                    </div>
                                </div>

                                <button
                                    className="sc-provider-book-button"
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
                                    Book This Professional
                                    <span>→</span>
                                </button>
                            </article>
                        ))}

                    </div>
                )}
            </section>
        </main>
    )
}

export default ServiceProviders
