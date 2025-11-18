"use client"

import type React from "react"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { UserCircle, ArrowLeft, Save, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "react-hot-toast"
import { useUsers } from "@/contexts/user-context"
import type { ClientTitle } from "@/types/Client"

// Initial form state
const initialFormState = {
  title: "",
  initials: "",
  lastName: "",
  fullName: "",
  email: "",
  mobile: "",
  address: "",
  residentialAddress: "",
  nic: "",
  birthdate: "",
}

// Required fields for validation
const requiredFields = ["fullName", "email", "mobile"] as const
type RequiredField = (typeof requiredFields)[number]

export default function EditClientPage() {
  const params = useParams()
  const router = useRouter()
  const { users, updateUser } = useUsers()
  

  const [client, setClient] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState(initialFormState)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Memoized client ID from params
  const clientId = useMemo(() => params.id as string, [params.id])

  // Memoized client finder
  const findClient = useCallback(
    (id: string) => {
      if (!id || users.length === 0) return null
      return users.find((user) => user._id === id) || null
    },
    [users],
  )

  // Load client data when available
  useEffect(() => {
    const foundClient = findClient(clientId)

    if (foundClient) {
      setClient(foundClient)
      setFormData({
        title: foundClient.title || "",
        initials: foundClient.initials || "",
        lastName: foundClient.lastName || "",
        fullName: foundClient.fullName || "",
        email: foundClient.email || "",
        mobile: foundClient.mobile || "",
        address: foundClient.address || "",
        residentialAddress: foundClient.residentialAddress || "",
        nic: foundClient.nic || "",
        birthdate: foundClient.birthdate ? foundClient.birthdate.split("T")[0] : "",
      })
      setIsLoading(false)
    } else if (users.length > 0) {
      // Only set loading to false if we've loaded users but didn't find the client
      setIsLoading(false)
    }
  }, [clientId, findClient, users])

  // Memoized input change handler
  const handleInputChange = useCallback(
    (field: string, value: string) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }))

      // Clear error when field is edited
      if (errors[field]) {
        setErrors((prev) => {
          const newErrors = { ...prev }
          delete newErrors[field]
          return newErrors
        })
      }
    },
    [errors],
  )

  // Memoized form validation
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {}

    // Check required fields
    for (const field of requiredFields) {
      if (!formData[field]?.trim()) {
        newErrors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`
      }
    }

    // Email validation
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // Memoized form submission handler
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!client || isSaving) return

      if (!validateForm()) {
        toast("Please fix the errors in the form.")
        return
      }

      setIsSaving(true)

      try {
        const updatedData = {
          ...client,
          ...formData,
          title: formData.title as ClientTitle,
          updatedAt: new Date().toISOString(),
        }

        await updateUser(client._id, updatedData)

        toast("Client updated successfully!")

        router.push("/clients")
      } catch (error) {
        console.error("Error updating client:", error)
        toast("Failed to update client. Please try again.")
      } finally {
        setIsSaving(false)
      }
    },
    [client, formData, isSaving, validateForm, updateUser, toast, router],
  )

  // Memoized loading state component
  const LoadingState = useMemo(
    () => (
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div className="container py-6 md:py-8">
            <div className="flex justify-center items-center h-[60vh]">
              <div className="text-center">
                <UserCircle className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-medium">Loading client information...</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    [],
  )

  // Memoized client not found component
  const ClientNotFoundState = useMemo(
    () => (
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div className="container py-6 md:py-8">
            <div className="flex justify-center items-center h-[60vh]">
              <div className="text-center">
                <UserCircle className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-medium">Client not found</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  The client you're trying to edit doesn't exist or has been removed.
                </p>
                <Button className="mt-4" asChild>
                  <Link href="/clients">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Clients
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    [],
  )

  if (isLoading) {
    return LoadingState
  }

  if (!client) {
    return ClientNotFoundState
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2 md:gap-4">
            <Link href="/clients" className="mr-2">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <UserCircle className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Edit Client</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden md:flex" asChild>
              <Link href="/clients">
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Link>
            </Button>
            <Button size="sm" className="hidden md:flex" onClick={handleSubmit} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto">
        <div className="container py-6 md:py-8">
          <div className="mb-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Edit {client.fullName}</h2>
            <p className="text-muted-foreground">Update client information and contact details</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title</Label>
                      <Select value={formData.title} onValueChange={(value) => handleInputChange("title", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select title" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Mr">Mr</SelectItem>
                          <SelectItem value="Mrs">Mrs</SelectItem>
                          <SelectItem value="Ms">Ms</SelectItem>
                          <SelectItem value="Dr">Dr</SelectItem>
                          <SelectItem value="Prof">Prof</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="initials">Initials</Label>
                      <Input
                        id="initials"
                        value={formData.initials}
                        onChange={(e) => handleInputChange("initials", e.target.value)}
                        placeholder="e.g., J.D."
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                      placeholder="Enter last name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="flex items-center">
                      Full Name <span className="text-destructive ml-1">*</span>
                    </Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange("fullName", e.target.value)}
                      placeholder="Enter full name"
                      className={errors.fullName ? "border-destructive" : ""}
                      required
                    />
                    {errors.fullName && <p className="text-xs text-destructive mt-1">{errors.fullName}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nic">NIC</Label>
                    <Input
                      id="nic"
                      value={formData.nic}
                      onChange={(e) => handleInputChange("nic", e.target.value)}
                      placeholder="Enter NIC number"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birthdate">Birthdate</Label>
                    <Input
                      id="birthdate"
                      type="date"
                      value={formData.birthdate}
                      onChange={(e) => handleInputChange("birthdate", e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center">
                      Email <span className="text-destructive ml-1">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="Enter email address"
                      className={errors.email ? "border-destructive" : ""}
                      required
                    />
                    {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mobile" className="flex items-center">
                      Mobile <span className="text-destructive ml-1">*</span>
                    </Label>
                    <Input
                      id="mobile"
                      type="tel"
                      value={formData.mobile}
                      onChange={(e) => handleInputChange("mobile", e.target.value)}
                      placeholder="Enter mobile number"
                      className={errors.mobile ? "border-destructive" : ""}
                      required
                    />
                    {errors.mobile && <p className="text-xs text-destructive mt-1">{errors.mobile}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      placeholder="Enter address"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="residentialAddress">Residential Address</Label>
                    <Textarea
                      id="residentialAddress"
                      value={formData.residentialAddress}
                      onChange={(e) => handleInputChange("residentialAddress", e.target.value)}
                      placeholder="Enter residential address (if different)"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Mobile action buttons */}
            <div className="flex gap-2 md:hidden">
              <Button type="button" variant="outline" className="flex-1" asChild>
                <Link href="/clients">
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Link>
              </Button>
              <Button type="submit" className="flex-1" disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" />
                {isSaving ? "Saving..." : "Save"}
              </Button>
            </div>

            {/* Desktop save button (hidden on mobile since it's in header) */}
            <div className="hidden md:flex justify-end">
              <Button type="submit" disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" />
                {isSaving ? "Saving Changes..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
