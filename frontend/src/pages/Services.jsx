
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import LocationPicker from "../components/LocationPicker"

function Services() {
    const navigate = useNavigate()

    const [selectedCategory, setSelectedCategory] = useState("")
    const [customerLocation, setCustomerLocation] = useState(null)

    const categories = [
        {
            name: "Plumber",
            description: "Pipes, taps, leaks and bathroom repairs",
            image: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=700&q=85",
            number: "01"
        },
        {
            name: "Electrician",
            description: "Wiring, fans, lights and electrical repairs",
            image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=700&q=85",
            number: "02"
        },
        {
            name: "Cleaning",
            description: "Home cleaning and deep cleaning services",
            image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=700&q=85",
            number: "03"
        },
        {
            name: "Carpenter",
            description: "Furniture repair and woodwork",
            image: "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=700&q=85",
            number: "04"
        },
        {
            name: "Painting",
            description: "Interior and exterior painting services",
            image: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=700&q=85",
            number: "05"
        },
        {
            name: "AC Repair",
            description: "AC servicing, installation and repairs",
            image: "https://images.unsplash.com/photo-1792799881226-e841c0f9c125?auto=format&fit=crop&fm=jpg&q=85&w=700",
            number: "06"
        }
    ]

    function handleCategoryClick(category) {
        setSelectedCategory(category)
        setCustomerLocation(null)
    }

    function handleFindProviders() {
        if (!customerLocation) {
            alert("Please select your location on the map.")
            return
        }

        navigate("/service-providers", {
            state: {
                category: selectedCategory,
                customerLocation
            }
        })
    }

    return (
        <div className="sc-services-page">

            {/* PAGE INTRODUCTION */}
            <section className="sc-services-intro">
                <span className="sc-eyebrow">
                    HOME CARE, MADE SIMPLE
                </span>

                <h1>
                    Find the right help
                    <span> for your home.</span>
                </h1>

                <p>
                    From quick repairs to everyday home care,
                    choose a service and connect with local professionals.
                </p>
            </section>

            {/* SERVICE CATEGORIES */}
            <section className="sc-services-content">

                <div className="sc-services-heading">
                    <div>
                        <span className="sc-eyebrow">OUR SERVICES</span>
                        <h2>What can we help you with?</h2>
                    </div>

                    <span className="sc-services-count">
                        06 SERVICES
                    </span>
                </div>

                <div className="sc-services-grid">
                    {categories.map((category) => (
                        <button
                            type="button"
                            className={`sc-service-card ${selectedCategory === category.name
                                    ? "selected"
                                    : ""
                                }`}
                            key={category.name}
                            onClick={() => handleCategoryClick(category.name)}
                        >
                            <div className="sc-service-image">
                                <img
                                    src={category.image}
                                    alt={category.name}
                                    loading="lazy"
                                />

                                <span className="sc-service-number">
                                    {category.number}
                                </span>

                                <span className="sc-service-arrow">
                                    ↗
                                </span>
                            </div>

                            <div className="sc-service-info">
                                <div>
                                    <h3>{category.name}</h3>
                                    <p>{category.description}</p>
                                </div>

                                <span className="sc-service-select">
                                    {selectedCategory === category.name
                                        ? "Selected ✓"
                                        : "Select service"}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {/* LOCATION SELECTION */}
            {selectedCategory && (
                <section className="sc-location-section">
                    <div className="sc-location-heading">
                        <span className="sc-eyebrow">
                            ALMOST THERE
                        </span>

                        <h2>Where do you need the service?</h2>

                        <p>
                            You've selected <strong>{selectedCategory}</strong>.
                            Choose your location to discover nearby professionals.
                        </p>
                    </div>

                    <div className="sc-location-picker">
                        <LocationPicker
                            onLocationSelect={setCustomerLocation}
                        />
                    </div>

                    <div className="sc-location-action">
                        <span>
                            {customerLocation
                                ? "Your service location is selected."
                                : "Please select your location on the map."}
                        </span>

                        <button
                            type="button"
                            className="sc-find-providers-button"
                            onClick={handleFindProviders}
                            disabled={!customerLocation}
                        >
                            Find Nearby Providers <span>↗</span>
                        </button>
                    </div>
                </section>
            )}

            {/* BOTTOM NOTE */}
            {!selectedCategory && (
                <div className="sc-services-note">
                    <span>✦</span>
                    Select a service to continue with your booking.
                </div>
            )}

        </div>
    )
}

export default Services
