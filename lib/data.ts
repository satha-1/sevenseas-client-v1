export interface Site {
  id: string
  name: string
  description: string
  location: string
  lots: Lot[]
  team?: string
  documents: string[]
  image: string
  priceRange: {
    min: number
    max: number
  }
  projectLocation?: string
  deedNumber?: string
  lawyerName?: string
  deedDate?: string
  planNumber?: string
  surveyorName?: string
  planDate?: string
}

export interface Lot {
  id: string
  lotNumber: string
  size: number
  listingPrice: number
  status: string
}

export const sites: Site[] = [
  {
    id: "1",
    name: "Ocean View Estates",
    description: "Luxury ocean view properties",
    location: "California Coast",
    lots: [
      { id: "1-1", lotNumber: "A1", size: 5000, listingPrice: 500000, status: "Available" },
      { id: "1-2", lotNumber: "A2", size: 6000, listingPrice: 600000, status: "Sold" },
    ],
    team: "Blue Team",
    documents: ["Deed", "Survey"],
    image: "/expansive-ocean-vista.png",
    priceRange: {
      min: 500000,
      max: 600000,
    },
  },
  {
    id: "2",
    name: "Mountain Ridge Plots",
    description: "Scenic mountain plots with breathtaking views",
    location: "Colorado Rockies",
    lots: [
      { id: "2-1", lotNumber: "B1", size: 7000, listingPrice: 700000, status: "Available" },
      { id: "2-2", lotNumber: "B2", size: 8000, listingPrice: 800000, status: "Available" },
    ],
    team: "Red Team",
    documents: ["Deed", "Survey"],
    image: "/mountain-ridge.png",
    priceRange: {
      min: 700000,
      max: 800000,
    },
  },
  {
    id: "3",
    name: "Riverside Retreats",
    description: "Peaceful riverside properties",
    location: "Oregon River Valley",
    lots: [
      { id: "3-1", lotNumber: "C1", size: 4000, listingPrice: 400000, status: "Available" },
      { id: "3-2", lotNumber: "C2", size: 4500, listingPrice: 450000, status: "Sold" },
    ],
    team: "Green Team",
    documents: ["Deed", "Survey"],
    image: "/peaceful-riverside.png",
    priceRange: {
      min: 400000,
      max: 450000,
    },
  },
]

export const getSiteById = (id: string) => {
  return sites.find((site) => site.id === id)
}

export const teams = [
  {
    id: "team-1",
    name: "Blue Team",
    description: "Handles ocean view properties",
    members: [
      { id: "member-1", name: "John Smith", role: "Manager", status: "Active" },
      { id: "member-2", name: "Alice Johnson", role: "Agent", status: "Active" },
    ],
  },
  {
    id: "team-2",
    name: "Red Team",
    description: "Handles mountain view properties",
    members: [
      { id: "member-3", name: "Bob Williams", role: "Manager", status: "Active" },
      { id: "member-4", name: "Emily Brown", role: "Agent", status: "Inactive" },
    ],
  },
  {
    id: "team-3",
    name: "Green Team",
    description: "Handles riverside properties",
    members: [
      { id: "member-5", name: "Charlie Davis", role: "Manager", status: "Active" },
      { id: "member-6", name: "Sophia Miller", role: "Agent", status: "Active" },
    ],
  },
]

// Mock data for property listings - for compatibility with property management pages
export const LAND_SITES = [
  {
    id: "1",
    name: "Oceanfront Estates",
    location: "Coastal Region",
    totalLots: 120,
    availableLots: 45,
    reservedLots: 30,
    soldLots: 45,
    status: "active",
    createdAt: "2023-06-15T10:30:00Z",
    updatedAt: "2023-11-22T14:45:00Z",
    description: "Premium oceanfront properties with stunning views and private beach access.",
    manager: "Sarah Johnson",
    image: "/oceanfront-property.png",
    address: "123 Coastal Drive, Seaside, CA",
    size: 25000,
    priceRange: { min: 250000, max: 450000 },
    location: { lat: 36.98, lng: -122.02 },
    amenities: ["Beach Access", "Utilities", "Gated Community", "Parks"],
  },
  {
    id: "2",
    name: "Mountain View Heights",
    location: "Highland Region",
    totalLots: 85,
    availableLots: 20,
    reservedLots: 15,
    soldLots: 50,
    status: "active",
    createdAt: "2023-05-20T09:15:00Z",
    updatedAt: "2023-11-18T11:30:00Z",
    description: "Scenic mountain properties with panoramic views and hiking trails nearby.",
    manager: "Michael Chen",
    image: "/scenic-mountain-vista.png",
    address: "456 Mountain View Rd, Highland, CA",
    size: 35000,
    priceRange: { min: 300000, max: 550000 },
    location: { lat: 34.12, lng: -117.21 },
    amenities: ["Hiking Trails", "Utilities", "Clubhouse", "Tennis Courts"],
  },
  {
    id: "3",
    name: "Riverside Meadows",
    location: "River Valley",
    totalLots: 65,
    availableLots: 0,
    reservedLots: 5,
    soldLots: 60,
    status: "almost-sold",
    createdAt: "2023-04-10T14:20:00Z",
    updatedAt: "2023-11-15T16:40:00Z",
    description: "Tranquil riverside properties perfect for nature lovers and water enthusiasts.",
    manager: "Emily Rodriguez",
    image: "/riverside-meadows.png",
    address: "789 River Lane, Brookside, CA",
    size: 18000,
    priceRange: { min: 180000, max: 320000 },
    location: { lat: 33.95, lng: -117.39 },
    amenities: ["River Access", "Utilities", "Nature Preserve", "Walking Paths"],
  },
  {
    id: "4",
    name: "Desert Oasis Retreat",
    location: "Arid Region",
    totalLots: 50,
    availableLots: 50,
    reservedLots: 0,
    soldLots: 0,
    status: "new",
    createdAt: "2023-10-05T08:45:00Z",
    updatedAt: "2023-11-01T10:20:00Z",
    description: "Exclusive desert properties with modern amenities and stunning sunset views.",
    manager: "David Wilson",
    image: "/placeholder.svg?height=300&width=400&query=desert oasis",
    address: "303 Palm Springs Dr, Sandstone, CA",
    size: 30000,
    priceRange: { min: 200000, max: 380000 },
    location: { lat: 33.83, lng: -116.54 },
    amenities: ["Mountain Views", "Utilities", "Desert Landscape", "Golf Courses"],
  },
  {
    id: "5",
    name: "Forest Haven",
    location: "Woodland Area",
    totalLots: 40,
    availableLots: 10,
    reservedLots: 10,
    soldLots: 20,
    status: "active",
    createdAt: "2023-07-22T11:10:00Z",
    updatedAt: "2023-11-10T09:15:00Z",
    description: "Secluded forest properties surrounded by mature trees and wildlife.",
    manager: "Lisa Thompson",
    image: "/placeholder.svg?height=300&width=400&query=forest haven",
    address: "202 Evergreen Blvd, Woodland, CA",
    size: 15000,
    priceRange: { min: 150000, max: 280000 },
    location: { lat: 38.67, lng: -121.77 },
    amenities: ["Forest Views", "Utilities", "Wildlife", "Hiking Trails"],
  },
  {
    id: "6",
    name: "Lakeside Community",
    location: "Lake District",
    totalLots: 75,
    availableLots: 0,
    reservedLots: 0,
    soldLots: 75,
    status: "sold-out",
    createdAt: "2023-03-15T13:25:00Z",
    updatedAt: "2023-09-28T15:50:00Z",
    description: "Premium lakefront properties with private docks and water access.",
    manager: "Robert Garcia",
    image: "/placeholder.svg?height=300&width=400&query=lakeside",
    address: "789 River Lane, Brookside, CA",
    size: 18000,
    priceRange: { min: 180000, max: 320000 },
    location: { lat: 33.95, lng: -117.39 },
    amenities: ["River Access", "Utilities", "Nature Preserve", "Walking Paths"],
  },
]

// Mock data for lots - for compatibility with property management pages
export const generateLots = (siteId: string, count: number) => {
  const lots = []
  const site = LAND_SITES.find((site) => site.id === siteId)

  if (!site) return []

  const priceBase = site.priceRange.min
  const priceRange = site.priceRange.max - site.priceRange.min
  const sizeBase = Math.floor((site.size / count) * 0.8)
  const sizeVariation = Math.floor((site.size / count) * 0.4)

  for (let i = 1; i <= count; i++) {
    // Randomize price and size a bit
    const priceVariation = Math.floor(Math.random() * priceRange)
    const sizeVariationAmount = Math.floor(Math.random() * sizeVariation)
    const price = priceBase + priceVariation
    const size = sizeBase + sizeVariationAmount

    lots.push({
      id: `${siteId}-${i}`,
      siteId: siteId,
      lotNumber: `L${siteId}-${i.toString().padStart(3, "0")}`,
      listingPrice: price,
      size: size,
      status: Math.random() > 0.3 ? "Available" : "Sold",
      location: {
        x: Math.random() * 100,
        y: Math.random() * 100,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  return lots
}

// Common amenities for selection - for compatibility with property management pages
export const COMMON_AMENITIES = [
  "Beach Access",
  "Mountain Views",
  "River Access",
  "Lake Views",
  "Forest Views",
  "City Views",
  "Ocean Views",
  "Utilities",
  "Gated Community",
  "Parks",
  "Hiking Trails",
  "Clubhouse",
  "Tennis Courts",
  "Swimming Pool",
  "Golf Course",
  "Shopping Centers",
  "Public Transport",
  "Schools Nearby",
  "Medical Facilities",
  "Wildlife",
  "Nature Preserve",
  "Walking Paths",
  "Biking Trails",
  "Fishing Access",
  "Boating Access",
  "Playground",
  "Community Center",
  "Security",
  "Landscaping",
  "Water Features",
]
