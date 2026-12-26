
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
            icon: "🔧",
            description: "Pipes, taps, leaks and bathroom repairs"
        },
        {
            name: "Electrician",
            icon: "⚡",
            description: "Wiring, fans, lights and electrical repairs"
        },
        {
            name: "Cleaning",
            icon: "🧹",
            description: "Home cleaning and deep cleaning services"
        },
        {
            name: "Carpenter",
            icon: "🪚",
            description: "Furniture repair and woodwork"
        },
        {
            name: "Painting",
            icon: "🎨",
            description: "Interior and exterior painting services"
        },
        {
            name: "AC Repair",
            icon: "❄️",
            description: "AC servicing, installation and repairs"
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
        <div style={{ padding: "30px 20px" }}>
            <div style={{ textAlign: "center", marginBottom: "35px" }}>
                <h1 style={{ color: "#1F4E79", fontSize: "32px" }}>
                    Explore Our Services
                </h1>

                <p style={{ color: "#888", marginTop: "8px" }}>
                    Select a service category to find the right professional.
                </p>
            </div>

            <div className="provider-grid">
                {categories.map((category) => (
                    <div
                        className="provider-card"
                        key={category.name}
                        style={{
                            border: selectedCategory === category.name
                                ? "2px solid #1F4E79"
                                : undefined
                        }}
                    >
                        <div style={{ fontSize: "40px", marginBottom: "12px" }}>
                            {category.icon}
                        </div>

                        <h3>{category.name}</h3>

                        <p style={{ margin: "12px 0", color: "#777" }}>
                            {category.description}
                        </p>

                        <button
                            onClick={() => handleCategoryClick(category.name)}
                        >
                            {selectedCategory === category.name
                                ? "Selected"
                                : "Select Service"}
                        </button>
                    </div>
                ))}
            </div>

            {selectedCategory && (
                <div style={{
                    maxWidth: "750px",
                    margin: "40px auto",
                    padding: "20px",
                    border: "1px solid #ddd",
                    borderRadius: "12px"
                }}>
                    <h2>Where do you need the service?</h2>

                    <p style={{ color: "#777" }}>
                        Selected service: <strong>{selectedCategory}</strong>
                    </p>

                    <LocationPicker
                        onLocationSelect={setCustomerLocation}
                    />

                    <button
                        onClick={handleFindProviders}
                        disabled={!customerLocation}
                        style={{ marginTop: "20px" }}
                    >
                        Find Nearby Providers
                    </button>
                </div>
            )}
        </div>
    )
}

export default Services
