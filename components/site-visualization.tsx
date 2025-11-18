"use client"
import { useEffect, useRef, useState } from "react"
import { Ruler, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface SiteVisualizationProps {
  lots: any[]
  selectedLots: string[]
  onLotSelect: (lotId: string) => void
}

export function SiteVisualization({ lots, selectedLots, onLotSelect }: SiteVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredLot, setHoveredLot] = useState<any>(null)
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  // Draw the visualization
  useEffect(() => {
    if (!canvasRef.current || !lots || lots.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size to match container
    if (containerRef.current) {
      canvas.width = containerRef.current.clientWidth
      canvas.height = containerRef.current.clientHeight
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Calculate bounds to center the visualization
    let minX = Number.POSITIVE_INFINITY,
      minY = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxY = Number.NEGATIVE_INFINITY

    lots.forEach((lot) => {
      if (lot.coordinates && Array.isArray(lot.coordinates)) {
        lot.coordinates.forEach((point: [number, number]) => {
          minX = Math.min(minX, point[0])
          minY = Math.min(minY, point[1])
          maxX = Math.max(maxX, point[0])
          maxY = Math.max(maxY, point[1])
        })
      }
    })

    const width = maxX - minX
    const height = maxY - minY
    const padding = 50

    const scaleX = (canvas.width - padding * 2) / width
    const scaleY = (canvas.height - padding * 2) / height
    const baseScale = Math.min(scaleX, scaleY)

    // Apply zoom and pan
    ctx.save()
    ctx.translate(canvas.width / 2 + pan.x, canvas.height / 2 + pan.y)
    ctx.scale(baseScale * scale, baseScale * scale)
    ctx.translate(-(minX + width / 2), -(minY + height / 2))

    // Draw lots
    lots.forEach((lot) => {
      if (lot.coordinates && Array.isArray(lot.coordinates) && lot.coordinates.length > 2) {
        ctx.beginPath()
        ctx.moveTo(lot.coordinates[0][0], lot.coordinates[0][1])

        for (let i = 1; i < lot.coordinates.length; i++) {
          ctx.lineTo(lot.coordinates[i][0], lot.coordinates[i][1])
        }

        ctx.closePath()

        // Fill based on status
        if (lot.status === "Available") {
          ctx.fillStyle = "rgba(16, 185, 129, 0.3)"
        } else {
          ctx.fillStyle = "rgba(239, 68, 68, 0.3)"
        }

        // Highlight selected lots
        if (selectedLots.includes(lot.id)) {
          ctx.fillStyle = "rgba(59, 130, 246, 0.5)"
        }

        // Highlight hovered lot
        if (hoveredLot && hoveredLot.id === lot.id) {
          ctx.fillStyle = "rgba(245, 158, 11, 0.5)"
        }

        ctx.fill()

        // Draw border
        ctx.strokeStyle = lot.status === "Available" ? "#10b981" : "#ef4444"
        ctx.lineWidth = 2 / (baseScale * scale)
        ctx.stroke()

        // Draw lot number in the center
        if (lot.lotNumber) {
          // Calculate center of the lot
          let centerX = 0,
            centerY = 0
          lot.coordinates.forEach((point: [number, number]) => {
            centerX += point[0]
            centerY += point[1]
          })
          centerX /= lot.coordinates.length
          centerY /= lot.coordinates.length

          ctx.fillStyle = "#000000"
          ctx.font = `${14 / (baseScale * scale)}px Arial`
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(lot.lotNumber.toString(), centerX, centerY)
        }
      }
    })

    ctx.restore()
  }, [lots, selectedLots, hoveredLot, scale, pan])

  // Handle mouse interactions
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // Handle dragging
      if (isDragging) {
        setPan({
          x: pan.x + (e.clientX - dragStart.x),
          y: pan.y + (e.clientY - dragStart.y),
        })
        setDragStart({ x: e.clientX, y: e.clientY })
        return
      }

      // Hit testing for hover
      // This is simplified and would need to be adjusted based on your coordinate system
      setHoveredLot(null)
      // Implement proper hit testing here
    }

    const handleMouseDown = (e: MouseEvent) => {
      setIsDragging(true)
      setDragStart({ x: e.clientX, y: e.clientY })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    const handleClick = (e: MouseEvent) => {
      if (hoveredLot) {
        onLotSelect(hoveredLot.id)
      }
    }

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? 0.9 : 1.1
      setScale((prevScale) => Math.max(0.1, Math.min(10, prevScale * delta)))
    }

    canvas.addEventListener("mousemove", handleMouseMove)
    canvas.addEventListener("mousedown", handleMouseDown)
    canvas.addEventListener("mouseup", handleMouseUp)
    canvas.addEventListener("mouseleave", handleMouseUp)
    canvas.addEventListener("click", handleClick)
    canvas.addEventListener("wheel", handleWheel)

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove)
      canvas.removeEventListener("mousedown", handleMouseDown)
      canvas.removeEventListener("mouseup", handleMouseUp)
      canvas.removeEventListener("mouseleave", handleMouseUp)
      canvas.removeEventListener("click", handleClick)
      canvas.removeEventListener("wheel", handleWheel)
    }
  }, [hoveredLot, isDragging, dragStart, pan, onLotSelect])

  return (
    <div className="relative w-full h-full" ref={containerRef}>
      <canvas ref={canvasRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button className="bg-white p-2 rounded-full shadow-md hover:bg-slate-50" onClick={() => setScale(scale * 1.2)}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
        <button
          className="bg-white p-2 rounded-full shadow-md hover:bg-slate-50"
          onClick={() => setScale(Math.max(0.1, scale * 0.8))}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
        <button
          className="bg-white p-2 rounded-full shadow-md hover:bg-slate-50"
          onClick={() => {
            setScale(1)
            setPan({ x: 0, y: 0 })
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-md">
        <h4 className="text-sm font-medium mb-2">Legend</h4>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-emerald-300 border border-emerald-500"></div>
            <span className="text-xs">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-300 border border-red-500"></div>
            <span className="text-xs">Sold</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-amber-300 border border-amber-500"></div>
            <span className="text-xs">Hovered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-300 border border-blue-500"></div>
            <span className="text-xs">Selected</span>
          </div>
        </div>
      </div>

      {/* Info tooltip */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="absolute top-4 left-4 bg-white p-2 rounded-full shadow-md hover:bg-slate-50">
              <Info className="h-5 w-5 text-slate-600" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-xs">
            <p className="text-sm">
              Use mouse wheel to zoom in/out. Click and drag to pan the view. Click on a lot to select it.
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Scale indicator */}
      <div className="absolute bottom-4 right-4 bg-white px-3 py-2 rounded-lg shadow-md flex items-center gap-2">
        <Ruler className="h-4 w-4 text-slate-600" />
        <span className="text-xs font-medium">Zoom: {(scale * 100).toFixed(0)}%</span>
      </div>

      {/* Hover info */}
      {hoveredLot && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white p-3 rounded-lg shadow-md">
          <h4 className="text-sm font-medium">Lot {hoveredLot.lotNumber}</h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-1">
            <span className="text-xs text-slate-500">Size:</span>
            <span className="text-xs">{hoveredLot.size?.toLocaleString() || "N/A"} sqft</span>
            <span className="text-xs text-slate-500">Price:</span>
            <span className="text-xs">{hoveredLot.listingPrice?.toLocaleString() || "N/A"} LKR</span>
            <span className="text-xs text-slate-500">Status:</span>
            <span className={`text-xs ${hoveredLot.status === "Available" ? "text-emerald-600" : "text-red-600"}`}>
              {hoveredLot.status}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
