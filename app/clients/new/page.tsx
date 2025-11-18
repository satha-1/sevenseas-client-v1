"use client"

import type React from "react"

import { useState, useEffect, useCallback, useMemo } from "react"
import Link from "next/link"
import { UserCircle, ArrowLeft, Save, ShieldAlert, User, Mail, Phone, MapPin, Calendar, CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { toast } from "react-hot-toast"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { UserProvider, useUsers } from "@/contexts/user-context"
import type { ClientTitle } from "@/types/Client"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import type { PermissionAction } from "@/types/User"

// Form field type for better type safety
type FormField = keyof typeof initialFormState

// Initial form state
const initialFormState = {
  title: "Mr" as ClientTitle,
  initials: "",
  lastName: "",
  email: "",
  mobileNumber: "",
  address: "",
  residentialAddress: "",
  nic: "",
  birthdate: "",
}

function NewClientForm() {
  const { addUser } = useUsers()
  const { user } = useAuth()
  const hasActivePermission = (module: string, submodule: string, action: PermissionAction) => {
    if (!user || !user.permissions) return false
    return !!user.permissions[module]?.[submodule]?.[action]
  }
  
  const router = useRouter()

  // Memoize permission check to prevent unnecessary recalculations
  const canCreateClient = hasActivePermission("main_navigation", "Clients", "create")

  // Form state
  const [formData, setFormData] = useState(initialFormState)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Redirect if no permission - memoized effect dependencies
  useEffect(() => {
    if (!canCreateClient) {
      toast("You don't have permission to create new clients.")
      router.push("/clients")
    }
  }, [canCreateClient, router, toast])

  // Memoized form change handler
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target

      setFormData((prev) => ({ ...prev, [name]: value }))

      // Clear error when field is edited
      if (errors[name]) {
        setErrors((prev) => {
          const newErrors = { ...prev }
          delete newErrors[name]
          return newErrors
        })
      }
    },
    [errors],
  )

  // Memoized select change handler
  const handleSelectChange = useCallback(
    (value: string, field: FormField) => {
      setFormData((prev) => ({ ...prev, [field]: value }))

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
    const requiredFields: Array<[FormField, string]> = [
      ["initials", "Initials are required"],
      ["lastName", "Last name is required"],
      ["mobileNumber", "Mobile number is required"],
      ["address", "Address is required"],
    ]

    // Check required fields
    for (const [field, message] of requiredFields) {
      if (!formData[field].trim()) {
        newErrors[field] = message
      }
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // Memoized form submission handler
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm() || !canCreateClient || isSubmitting) {
        return
      }

      setIsSubmitting(true)

      try {
        await addUser({
          title: formData.title,
          initials: formData.initials,
          lastName: formData.lastName,
          email: formData.email,
          mobile: formData.mobileNumber,
          address: formData.address,
          residentialAddress: formData.residentialAddress || formData.address,
          nic: formData.nic,
          agreements: [],
          birthdate: formData.birthdate,
        })

        toast("The new client has been added to your database.")

        // Reset form or redirect
        router.push("/clients")
      } catch (error) {
        toast("There was a problem adding the client. Please try again.")
        setIsSubmitting(false)
      }
    },
    [formData, validateForm, canCreateClient, isSubmitting, addUser, toast, router],
  )

  // Memoized form field error status
  const getFieldErrorClass = useCallback(
    (field: string) => {
      return errors[field] ? "border-destructive ring-1 ring-destructive" : ""
    },
    [errors],
  )

  // Access denied component - memoized for performance
  const AccessDeniedCard = useMemo(
    () => (
      <Card className="w-full max-w-md shadow-sm border mx-auto">
        <CardHeader className="text-center pb-2">
          <ShieldAlert className="mx-auto h-12 w-12 text-destructive" />
          <CardTitle className="text-2xl mt-4">Access Denied</CardTitle>
          <CardDescription>You don't have permission to create new clients.</CardDescription>
        </CardHeader>
        <CardFooter className="flex justify-center pt-2">
          <Button className="mt-4 w-full sm:w-auto" asChild>
            <Link href="/clients">Back to Clients</Link>
          </Button>
        </CardFooter>
      </Card>
    ),
    [],
  )

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
                <Button variant="ghost" size="icon">
                  <Link href="/clients">
                    <ArrowLeft className="h-4 w-4" />  
                  </Link>
                </Button>
              </div>
              <div className="hidden md:flex">
                <h1 className="text-xl font-bold">New Client</h1>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <UserNav />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            {/* If no permission, show access denied */}
            {!canCreateClient ? (
              AccessDeniedCard
            ) : (
              <>
                <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Add New Client</h2>
                    <p className="text-muted-foreground">Enter client details to add them to your database</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="bg-primary/10 text-primary">
                      New
                    </Badge>
                  </div>
                </div>
                <Separator className="mb-6" />

                <form onSubmit={handleSubmit} className="space-y-8">
                  <Card className="shadow-sm border overflow-hidden">
                    <CardHeader className="bg-muted/10 pb-3">
                      <div className="flex items-center gap-2">
                        <User className="h-5 w-5 text-primary" />
                        <CardTitle>Personal Information</CardTitle>
                      </div>
                      <CardDescription>Enter the client's basic personal information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5 pt-6">
                      <div className="grid grid-cols-4 gap-5">
                        <div>
                          <Label htmlFor="title" className="text-sm font-medium">
                            Title
                          </Label>
                          <Select
                            name="title"
                            value={formData.title}
                            onValueChange={(value) => handleSelectChange(value, "title")}
                          >
                            <SelectTrigger className="mt-1.5">
                              <SelectValue placeholder="Select title" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Mr">Mr</SelectItem>
                              <SelectItem value="Mrs">Mrs</SelectItem>
                              <SelectItem value="Miss">Miss</SelectItem>
                              <SelectItem value="Ms">Ms</SelectItem>
                              <SelectItem value="Dr">Dr</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="initials" className="flex items-center text-sm font-medium">
                            Initials
                            <span className="text-destructive ml-1">*</span>
                          </Label>
                          <Input
                            id="initials"
                            name="initials"
                            placeholder="J.R."
                            value={formData.initials}
                            onChange={handleChange}
                            className={`mt-1.5 ${getFieldErrorClass("initials")}`}
                          />
                          {errors.initials && <p className="text-xs text-destructive mt-1.5">{errors.initials}</p>}
                        </div>
                        <div className="col-span-2">
                          <Label htmlFor="lastName" className="flex items-center text-sm font-medium">
                            Last Name
                            <span className="text-destructive ml-1">*</span>
                          </Label>
                          <Input
                            id="lastName"
                            name="lastName"
                            placeholder="Smith"
                            value={formData.lastName}
                            onChange={handleChange}
                            className={`mt-1.5 ${getFieldErrorClass("lastName")}`}
                          />
                          {errors.lastName && <p className="text-xs text-destructive mt-1.5">{errors.lastName}</p>}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-5">
                        <div>
                          <Label htmlFor="nic" className="flex items-center text-sm font-medium">
                            <CreditCard className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                            NIC (Optional)
                          </Label>
                          <Input
                            id="nic"
                            name="nic"
                            placeholder="123456789V"
                            value={formData.nic}
                            onChange={handleChange}
                            className="mt-1.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="birthdate" className="flex items-center text-sm font-medium">
                            <Calendar className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                            Birthdate (Optional)
                          </Label>
                          <Input
                            id="birthdate"
                            name="birthdate"
                            type="date"
                            value={formData.birthdate}
                            onChange={handleChange}
                            className="mt-1.5"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="shadow-sm border overflow-hidden">
                    <CardHeader className="bg-muted/10 pb-3">
                      <div className="flex items-center gap-2">
                        <Mail className="h-5 w-5 text-primary" />
                        <CardTitle>Contact Information</CardTitle>
                      </div>
                      <CardDescription>Enter the client's contact details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5 pt-6">
                      <div className="grid grid-cols-2 gap-5">
                        <div>
                          <Label htmlFor="email" className="flex items-center text-sm font-medium">
                            <Mail className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                            Email
                            <span className="text-destructive ml-1">*</span>
                          </Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="client@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            className={`mt-1.5 ${getFieldErrorClass("email")}`}
                          />
                          {errors.email && <p className="text-xs text-destructive mt-1.5">{errors.email}</p>}
                        </div>
                        <div>
                          <Label htmlFor="mobileNumber" className="flex items-center text-sm font-medium">
                            <Phone className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                            Mobile Number
                            <span className="text-destructive ml-1">*</span>
                          </Label>
                          <Input
                            id="mobileNumber"
                            name="mobileNumber"
                            placeholder="+94 77 123 4567"
                            value={formData.mobileNumber}
                            onChange={handleChange}
                            className={`mt-1.5 ${getFieldErrorClass("mobileNumber")}`}
                          />
                          {errors.mobileNumber && (
                            <p className="text-xs text-destructive mt-1.5">{errors.mobileNumber}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="address" className="flex items-center text-sm font-medium">
                          <MapPin className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                          Address
                          <span className="text-destructive ml-1">*</span>
                        </Label>
                        <Textarea
                          id="address"
                          name="address"
                          placeholder="123 Main St, Colombo"
                          value={formData.address}
                          onChange={handleChange}
                          className={`mt-1.5 min-h-24 ${getFieldErrorClass("address")}`}
                        />
                        {errors.address && <p className="text-xs text-destructive mt-1.5">{errors.address}</p>}
                      </div>

                      <div>
                        <Label htmlFor="residentialAddress" className="flex items-center text-sm font-medium">
                          <MapPin className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                          Residential Address (Optional)
                        </Label>
                        <Textarea
                          id="residentialAddress"
                          name="residentialAddress"
                          placeholder="If different from above"
                          value={formData.residentialAddress}
                          onChange={handleChange}
                          className="mt-1.5 min-h-24"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4 mt-2">
                    <Button variant="outline" asChild>
                      <Link href="/clients">Cancel</Link>
                    </Button>
                    <Button type="submit" className="gap-2" disabled={isSubmitting}>
                      <Save className="h-4 w-4" />
                      {isSubmitting ? "Saving..." : "Save Client"}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function NewClientPage() {
  return (
    <UserProvider>
      <NewClientForm />
    </UserProvider>
  )
}
