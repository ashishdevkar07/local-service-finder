
function Footer() {
    return (
        <footer className="sc-footer">

            <div className="sc-footer-main">
                <div className="sc-footer-brand">
                    <div className="sc-footer-logo">
                        <span>SC</span>
                        <h2>ServiceConnect</h2>
                    </div>

                    <p>
                        Your home deserves the best care.
                        Find trusted local professionals and make
                        everyday home care simpler.
                    </p>
                </div>

                <div className="sc-footer-links">
                    <h3>Explore</h3>
                    <a href="/home">Home</a>
                    <a href="/services">Services</a>
                    <a href="/booking">Book a Service</a>
                </div>

                <div className="sc-footer-links">
                    <h3>Account</h3>
                    <a href="/login">Login</a>
                    <a href="/register">Create Account</a>
                </div>

                <div className="sc-footer-note">
                    <span className="sc-eyebrow">MADE FOR YOUR HOME</span>
                    <h3>Good care starts right here.</h3>
                </div>
            </div>

            <div className="sc-footer-bottom">
                <p>© 2026 ServiceConnect. All rights reserved.</p>
                <span>Home services, made simple.</span>
            </div>

        </footer>
    )
}

export default Footer
