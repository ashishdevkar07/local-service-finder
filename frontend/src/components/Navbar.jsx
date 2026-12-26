
import { Link, useNavigate, useLocation } from "react-router-dom"

function Navbar({ isLoggedIn, username, setIsLoggedIn }) {
    const navigate = useNavigate()
    const location = useLocation()

    const isAdmin = Boolean(localStorage.getItem("adminToken"))
    const currentPath = location.pathname

    const isServicemanPage = [
        "/serviceman-register",
        "/serviceman-login",
        "/serviceman-dashboard"
    ].includes(currentPath)

    const isCustomerAuthPage = [
        "/login",
        "/register"
    ].includes(currentPath)

    function handleLogout() {
        localStorage.removeItem("token")
        localStorage.removeItem("username")
        localStorage.removeItem("userEmail")
        navigate("/")
        setIsLoggedIn(false)
    }

    function handleAdminLogout() {
        localStorage.removeItem("adminToken")
        localStorage.removeItem("isAdmin")
        navigate("/")
    }

    function handleServicemanLogout() {
        localStorage.removeItem("servicemanToken")
        localStorage.removeItem("servicemanName")
        localStorage.removeItem("servicemanStatus")
        navigate("/")
    }

    return (
        <nav className="sc-navbar">

            <div
                className="sc-navbar-brand"
                onClick={() => navigate(isLoggedIn || isAdmin ? "/home" : "/")}
            >
                <span className="sc-brand-icon">SC</span>
                <span className="sc-brand-name">ServiceConnect</span>
            </div>

            <div className="sc-nav-links">

                {isAdmin ? (
                    <>
                        <Link to="/admin">Dashboard</Link>
                        <button
                            className="sc-nav-logout"
                            onClick={handleAdminLogout}
                        >
                            Logout Admin
                        </button>
                    </>
                ) : isServicemanPage ? (
                    currentPath === "/serviceman-dashboard" ? (
                        <>
                            <Link to="/serviceman-dashboard">Dashboard</Link>
                            <button
                                className="sc-nav-logout"
                                onClick={handleServicemanLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/">Back to Home</Link>
                            {currentPath === "/serviceman-register" ? (
                                <Link className="sc-nav-register" to="/serviceman-login">
                                    Partner Login
                                </Link>
                            ) : (
                                <Link className="sc-nav-register" to="/serviceman-register">
                                    Register as Professional
                                </Link>
                            )}
                        </>
                    )
                ) : currentPath === "/admin-login" ? (
                    null
                ) : isCustomerAuthPage ? (
                    <>
                        <Link to="/">Back to Home</Link>
                        {currentPath === "/register" ? (
                            <Link className="sc-nav-register" to="/login">
                                Login
                            </Link>
                        ) : (
                            <Link className="sc-nav-register" to="/register">
                                Register
                            </Link>
                        )}
                    </>
                ) : isLoggedIn ? (
                    <>
                        <Link to="/home">Home</Link>
                        <Link to="/services">Services</Link>
                        <Link to="/booking">Booking</Link>
                        <Link to="/my-bookings">My Bookings</Link>

                        <span className="sc-nav-username">
                            <span>♟</span> {username}
                        </span>

                        <button
                            className="sc-nav-logout"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link className="sc-nav-register" to="/register">
                            Register
                        </Link>
                    </>
                )}

            </div>
        </nav>
    )
}

export default Navbar
