
import { useEffect, useRef, useState } from "react"
import {
    setOptions,
    importLibrary
} from "@googlemaps/js-api-loader"

// Load Google Maps only once
let googleMapsPromise

function loadGoogleMaps() {
    if (!googleMapsPromise) {
        setOptions({
            key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
            v: "weekly"
        })

        googleMapsPromise = Promise.all([
            importLibrary("maps"),
            importLibrary("geocoding")
        ])
    }

    return googleMapsPromise
}

function LocationPicker({ onLocationSelect, initialLocation }) {
    const mapRef = useRef(null)
    const mapInstance = useRef(null)
    const markerInstance = useRef(null)
    const geocoderRef = useRef(null)

    const [search, setSearch] = useState("")
    const [address, setAddress] = useState("")
    const [mapError, setMapError] = useState("")

    useEffect(() => {
        let isMounted = true

        async function initializeMap() {
            try {
                const [, geocodingLibrary] = await loadGoogleMaps()

                if (!isMounted || !mapRef.current) return

                const defaultLocation = initialLocation || {
                    lat: 18.5204,
                    lng: 73.8567
                }

                const map = new window.google.maps.Map(mapRef.current, {
                    center: defaultLocation,
                    zoom: 13,
                    mapTypeControl: false,
                    streetViewControl: false
                })

                mapInstance.current = map

                const marker = new window.google.maps.Marker({
                    position: defaultLocation,
                    map,
                    draggable: true,
                    title: "Your service location"
                })

                markerInstance.current = marker

                const geocoder = new geocodingLibrary.Geocoder()
                geocoderRef.current = geocoder

                async function updateLocation(position) {
                    const lat = position.lat()
                    const lng = position.lng()

                    marker.setPosition({ lat, lng })

                    try {
                        const result = await geocoder.geocode({
                            location: { lat, lng }
                        })

                        if (!isMounted) return

                        const formattedAddress =
                            result.results[0]?.formatted_address || ""

                        if (!formattedAddress) {
                            setMapError("Address not found. Try another location.")
                            return
                        }

                        setAddress(formattedAddress)
                        setMapError("")

                        onLocationSelect({
                            type: "Point",
                            coordinates: [lng, lat],
                            address: formattedAddress
                        })

                    } catch (error) {
                        console.error("Geocoding error:", error)
                        if (isMounted) {
                            setMapError("Could not identify this address.")
                        }
                    }
                }

                map.addListener("click", (event) => {
                    if (event.latLng) {
                        updateLocation(event.latLng)
                    }
                })

                marker.addListener("dragend", (event) => {
                    if (event.latLng) {
                        updateLocation(event.latLng)
                    }
                })

            } catch (error) {
                console.error("Google Maps error:", error)

                if (isMounted) {
                    setMapError(
                        "Google Maps could not load. Check your API key, API restrictions and billing."
                    )
                }
            }
        }

        initializeMap()

        return () => {
            isMounted = false
            mapInstance.current = null
            markerInstance.current = null
            geocoderRef.current = null
        }
    }, [])

    async function handleSearch() {
        if (!search.trim() || !mapInstance.current || !geocoderRef.current) {
            return
        }

        try {
            const result = await geocoderRef.current.geocode({
                address: search
            })

            if (!result.results.length) {
                setMapError("Location not found. Try another address.")
                return
            }

            const selected = result.results[0]
            const location = selected.geometry.location

            mapInstance.current.setCenter(location)
            mapInstance.current.setZoom(16)
            markerInstance.current.setPosition(location)

            const lat = location.lat()
            const lng = location.lng()
            const formattedAddress = selected.formatted_address

            setAddress(formattedAddress)
            setMapError("")

            onLocationSelect({
                type: "Point",
                coordinates: [lng, lat],
                address: formattedAddress
            })

        } catch (error) {
            console.error("Location search error:", error)
            setMapError("Unable to search this location.")
        }
    }

    return (
        <div className="sc-location-picker">
            <div className="sc-location-heading">
                <span className="sc-location-eyebrow">LOCATION DETAILS</span>
                <h3>Select Your Service Location</h3>
                <p>
                    Search your address or move the map pin to pinpoint
                    exactly where you need the service.
                </p>
            </div>

            <div className="sc-location-search">
                <div className="sc-location-input-wrapper">
                    <span className="sc-location-search-icon">⌕</span>
                    <input
                        type="text"
                        placeholder="Enter your area, street or address..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleSearch()
                        }}
                    />
                </div>

                <button
                    type="button"
                    className="sc-location-search-button"
                    onClick={handleSearch}
                >
                    Search Location <span>→</span>
                </button>
            </div>

            <div className="sc-location-map-wrapper">
                <div ref={mapRef} className="sc-location-map" />
            </div>

            {address && (
                <div className="sc-location-selected">
                    <span className="sc-location-selected-icon">✓</span>
                    <div>
                        <strong>Selected Service Location</strong>
                        <p>{address}</p>
                    </div>
                </div>
            )}

            {mapError && (
                <div className="sc-location-error">
                    {mapError}
                </div>
            )}
        </div>
    )
}

export default LocationPicker
