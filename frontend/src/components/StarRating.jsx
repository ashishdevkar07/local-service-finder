import { useState } from "react";
import API_URL from "../config";

function StarRating({ providerId, bookingId, currentRating, onRated }) {
    const [hoverd, setHoverd] = useState(0)
    const [submitted, setSubmitted] = useState(false)

    async function handleRating(rating) {
        try {
            if (!providerId || !bookingId) {
                console.error("Provider ID or booking ID is missing");
                return;
            }

            const response = await fetch(`${API_URL}/api/providers/${providerId}/rate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({ rating, bookingId })
            });

            const data = await response.json();

            if (!response.ok) {
                console.error("Rating failed:", data.message || data);
                return;
            }

            console.log("Rating submitted successfully:", data);

            setSubmitted(true);

            if (onRated) {
                onRated(data.rating);
            }

        } catch (err) {
            console.error("Rating error:", err);
        }
    }


    return (
        <div style={{ display: "flex", gap: "4px", margin: "8px 0" }}>
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    style={{
                        fontSize: "20px",
                        cursor: "pointer",
                        color: star <= (hoverd || currentRating) ? "#C89B6D" : "#ddd",
                        transition: "color 0.2s"
                    }}
                    onMouseEnter={() => setHoverd(star)}
                    onMouseLeave={() => setHoverd(0)}
                    onClick={() => handleRating(star)}
                >
                    ★
                </span>
            ))}
        </div>
    )
}

export default StarRating