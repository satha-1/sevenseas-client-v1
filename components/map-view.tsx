"use client"
import { useEffect, useRef } from "react"
import { MapPin } from "lucide-react"

interface MapViewProps {
  coordinates: [number, number]
  lots?: any[]
  siteName: string
  address: string
}

export function MapView({ coordinates, lots, siteName, address }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [longitude, latitude] = coordinates

  useEffect(() => {
    // Load the Mapbox GL JS script dynamically
    const script = document.createElement("script")
    script.src = "https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js"
    script.async = true

    script.onload = initializeMap

    document.head.appendChild(script)

    // Add Mapbox CSS
    const link = document.createElement("link")
    link.href = "https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css"
    link.rel = "stylesheet"
    document.head.appendChild(link)

    return () => {
      document.head.removeChild(script)
      document.head.removeChild(link)
    }
  }, [])

  const initializeMap = () => {
    if (!mapRef.current || !window.mapboxgl) return

    // Replace with your Mapbox access token
    window.mapboxgl.accessToken = "pk.eyJ1IjoiZXhhbXBsZXRva2VuIiwiYSI6ImV4YW1wbGV0b2tlbiJ9.example"

    const map = new window.mapboxgl.Map({
      container: mapRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [longitude || 80.7718, latitude || 7.8731], // Default to Sri Lanka if no coordinates
      zoom: 15,
      interactive: true,
    })

    map.addControl(new window.mapboxgl.NavigationControl())

    map.on("load", () => {
      // Add site marker
      new window.mapboxgl.Marker({ color: "#10b981" })
        .setLngLat([longitude || 80.7718, latitude || 7.8731])
        .setPopup(
          new window.mapboxgl.Popup({ offset: 25 }).setHTML(
            `<h3 style="font-weight: bold; margin-bottom: 0.5rem;">${siteName}</h3><p style="margin: 0;">${address}</p>`
          )
        )
        .addTo(map)

      // Add lot markers if available
      if (lots && lots.length > 0) {
        lots.forEach((lot) => {
          if (lot.location && lot.location.type === "Point") {
            const color = lot.status === "Available" ? "#10b981" : "#ef4444"
            new window.mapboxgl.Marker({ color })
              .setLngLat(lot.location.coordinates)
              .setPopup(
                new window.mapboxgl.Popup({ offset: 25 }).setHTML(`
                  <h3 style="font-weight: bold; margin-bottom: 0.5rem;">Lot ${lot.lotNumber || "N/A"}</h3>
                  <p style="margin: 0.25rem 0;">Size: ${lot.size?.toLocaleString() || "N/A"} sqft</p>
                  <p style="margin: 0.25rem 0;">Status: ${lot.status || "N/A"}</p>
                `)
              )
              .addTo(map)
          }
        })
      }
    })

    return () => map.remove()
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full rounded-lg" />
      {(!longitude || !latitude) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 bg-opacity-80 rounded-lg">
          <MapPin className="h-12 w-12 text-slate-400 mb-2" />
          <p className="text-slate-600 font-medium">No location coordinates available</p>
          <p className="text-slate-500 text-sm">Please add location data to view the map</p>
        </div>
      )}
    </div>
  )
}