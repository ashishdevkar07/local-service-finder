
import { useNavigate } from "react-router-dom"

function Home() {
    const navigate = useNavigate()

    const categories = [
        {
            name: "Plumbing",
            description: "Repairs, leaks & installations",
            image: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=700&q=85"
        },
        {
            name: "Electrical",
            description: "Safe electrical repairs",
            image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=700&q=85"
        },
        {
            name: "Home Cleaning",
            description: "A fresher, cleaner home",
            image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=700&q=85"
        },
        {
            name: "Carpentry",
            description: "Furniture & woodwork",
            image: "https://images.unsplash.com/photo-1753185234794-e3b41b94a352?auto=format&fit=crop&fm=jpg&q=85&w=700"
        },
        {
            name: "Painting",
            description: "Give your walls new life",
            image: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=700&q=85"
        },
        {
            name: "AC Repair",
            description: "Cooling and maintenance",
           image: "https://images.unsplash.com/photo-1792799881226-e841c0f9c125?auto=format&fit=crop&fm=jpg&q=85&w=700"
        },
        {
            name: "Appliance Repair",
            description: "Repairs for everyday appliances",
           image: "https://egiteknik.com/assets/images/teknisi-asia-2.png"
        }
    ]

    const benefits = [
        {
            number: "01",
            title: "Local professionals",
            description: "Find service professionals available in your area."
        },
        {
            number: "02",
            title: "Simple booking",
            description: "Choose your service, select a professional and book with ease."
        },
        {
            number: "03",
            title: "Clear service details",
            description: "Keep track of your bookings, service progress and payment details."
        }
    ]

    return (
        <div className="sc-home">

            {/* HERO SECTION */}
            <section className="sc-hero">
                <div className="sc-hero-content">
                    <span className="sc-eyebrow">
                        HOME SERVICES, MADE SIMPLE
                    </span>

                    <h1>
                        Your home deserves
                        <span> the best care.</span>
                    </h1>

                    <p className="sc-hero-description">
                        From everyday repairs to complete home care,
                        connect with local professionals who help make
                        your life easier.
                    </p>

                    <div className="sc-hero-actions">
                        <button
                            className="sc-primary-button"
                            onClick={() => navigate("/services")}
                        >
                            Explore Services <span>↗</span>
                        </button>

                        <span className="sc-hero-note">
                            Reliable help, closer to home.
                        </span>
                    </div>

                    <div className="sc-hero-bottom">
                        <div>
                            <strong>One place.</strong>
                            <span>Multiple home services.</span>
                        </div>
                        <div className="sc-hero-divider"></div>
                        <div>
                            <strong>Easy booking.</strong>
                            <span>Less everyday hassle.</span>
                        </div>
                    </div>
                </div>

                <div className="sc-hero-visual">
                    <img
                        src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&q=90"
                        alt="Professional taking care of a home"
                        className="sc-hero-image"
                    />

                    <div className="sc-image-caption">
                        <span className="sc-caption-mark">✦</span>
                        <div>
                            <strong>Care for every corner</strong>
                            <span>Home services made easier</span>
                        </div>
                    </div>

                    <div className="sc-image-index">01 / 04</div>
                </div>
            </section>

            {/* CATEGORY SECTION */}
            <section className="sc-section sc-categories">
                <div className="sc-section-heading">
                    <div>
                        <span className="sc-eyebrow">WHAT DO YOU NEED?</span>
                        <h2>Care for every part of your home.</h2>
                    </div>

                    <p>
                        Find the right service for your home,
                        all in one place.
                    </p>
                </div>

                <div className="sc-category-grid">
                    {categories.map((category, index) => (
                        <button
                            className="sc-category-card"
                            key={category.name}
                            onClick={() => navigate("/services")}
                        >
                            <div className="sc-category-image-wrap">
                                <img
                                    src={category.image}
                                    alt={category.name}
                                    loading="lazy"
                                />
                                <span className="sc-category-number">
                                    0{index + 1}
                                </span>
                                <span className="sc-category-arrow">↗</span>
                            </div>

                            <div className="sc-category-info">
                                <h3>{category.name}</h3>
                                <p>{category.description}</p>
                            </div>
                        </button>
                    ))}
                </div>

                <button
                    className="sc-text-button"
                    onClick={() => navigate("/services")}
                >
                    Explore all services <span>→</span>
                </button>
            </section>

            {/* WHY SERVICECONNECT */}
            <section className="sc-benefits">
                <div className="sc-benefits-intro">
                    <span className="sc-eyebrow">THE SERVICECONNECT DIFFERENCE</span>
                    <h2>
                        Good service starts
                        <span> with a better experience.</span>
                    </h2>
                    <p>
                        Getting help around the house shouldn't be complicated.
                        We make it easier to find, book and manage local services.
                    </p>

                    <button
                        className="sc-light-button"
                        onClick={() => navigate("/services")}
                    >
                        Find a Service <span>↗</span>
                    </button>
                </div>

                <div className="sc-benefit-list">
                    {benefits.map((benefit) => (
                        <div className="sc-benefit-item" key={benefit.number}>
                            <span className="sc-benefit-number">
                                {benefit.number}
                            </span>
                            <div>
                                <h3>{benefit.title}</h3>
                                <p>{benefit.description}</p>
                            </div>
                            <span className="sc-benefit-arrow">↗</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="sc-section sc-how">
                <div className="sc-centered-heading">
                    <span className="sc-eyebrow">A SIMPLE PROCESS</span>
                    <h2>Three steps. One less thing to worry about.</h2>
                    <p>
                        Getting the help your home needs is straightforward.
                    </p>
                </div>

                <div className="sc-steps">
                    <div className="sc-step">
                        <span className="sc-step-number">01</span>
                        <h3>Choose a service</h3>
                        <p>
                            Explore the available categories and select
                            the service you need.
                        </p>
                    </div>

                    <div className="sc-step">
                        <span className="sc-step-number">02</span>
                        <h3>Select a professional</h3>
                        <p>
                            Find an available local professional
                            for your selected service.
                        </p>
                    </div>

                    <div className="sc-step">
                        <span className="sc-step-number">03</span>
                        <h3>Book with confidence</h3>
                        <p>
                            Choose your booking details and keep track
                            of your service.
                        </p>
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="sc-final-cta">
                <div>
                    <span className="sc-eyebrow">LET'S MAKE HOME CARE EASIER</span>
                    <h2>Your home. In trusted hands.</h2>
                    <p>
                        Find the right help for your next home project.
                    </p>
                </div>

                <button
                    className="sc-primary-button"
                    onClick={() => navigate("/services")}
                >
                    Get Started <span>↗</span>
                </button>
            </section>

        </div>
    )
}

export default Home
