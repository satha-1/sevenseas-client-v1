"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { CalendarIcon, Camera, Loader2, Save } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { toast } from "react-hot-toast"
import { ProtectedRoute } from "@/components/protected-route"
import { UserRole } from "@/types/User"
import { safeLocalStorage } from "@/lib/safeLocalStorage";
import * as Dialog from "@radix-ui/react-dialog"
import { Lock, Eye, EyeOff } from "lucide-react"

// Extended user type with additional profile fields
type ExtendedUser = {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  address?: string
  mobile?: string
  nic?: string
  birthdate?: Date | string
  bio?: string
}

export default function ProfilePage() {
  const { user, isLoading, updateUser,changePassword } = useAuth()
  const router = useRouter()
  
  const [isSaving, setIsSaving] = useState(false)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [profileData, setProfileData] = useState<ExtendedUser | null>(null)
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [resetToken, setResetToken] = useState<string | null>(null)
  const [showNewPassword, setShowNewPassword] = useState(false);
  // Initialize profile data from user context
  useEffect(() => {
    if (user) {
      const extendedUserData = safeLocalStorage.getItem(`sevenseas_extended_user_${user.id}`)
      let extendedUser: ExtendedUser = { ...user }

      if (extendedUserData) {
        console.log("Extended user data found in localStorage:", extendedUserData)
        try {
          const parsedData = JSON.parse(extendedUserData)
          extendedUser = {
            ...extendedUser,
            ...parsedData,
            // Convert birthdate string back to Date object if it exists
            birthdate: parsedData.birthdate ? new Date(parsedData.birthdate) : undefined,
          }
          if (extendedUser.birthdate) {
            setDate(new Date(extendedUser.birthdate))
          }
        } catch (error) {
          console.error("Failed to parse extended user data:", error)
        }

        setProfileData(extendedUser)
        setResetToken(safeLocalStorage.getItem('sevenseas_token'));
      } else {
        console.log("No extended user data found in localStorage")
        setProfileData(user)
        setResetToken(safeLocalStorage.getItem('sevenseas_token'));
      }
    }
  }, [user])

  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedImage(file)

      // Create preview URL
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!profileData) return

    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    })
  }

  // Handle date change
  const handleDateChange = (date: Date | { from?: Date; to?: Date } | undefined) => {
    let selectedDate: Date | undefined
    if (date instanceof Date) {
      selectedDate = date
    } else if (date && "from" in date && date.from) {
      selectedDate = date.from
    } else {
      selectedDate = undefined
    }
    setDate(selectedDate)
    if (!profileData) return

    setProfileData({
      ...profileData,
      birthdate: selectedDate,
    })
  }

  // Save profile changes
  const handleSave = async () => {
    if (!profileData || !user) {
      console.error("Profile data or user is not available")
      return
    }

    setIsSaving(true)

    try {
      // Simulate API call with timeout
      await updateUser(profileData)
      
      const updatedUser = {
        ...profileData,
        avatar: imagePreview || profileData.avatar,
      }

      // Save extended user data to localStorage
      safeLocalStorage.setItem(
        `sevenseas_extended_user_${user.id}`,
        JSON.stringify({
          address: updatedUser.address,
          mobile: updatedUser.mobile,
          nic: updatedUser.nic,
          birthdate: updatedUser.birthdate,
          bio: updatedUser.bio,
          avatar: updatedUser.avatar,
        }),
      )

      // Update the main user object in localStorage
      const currentUserData = safeLocalStorage.getItem("sevenseas_user")
      if (currentUserData) {
        const currentUser = JSON.parse(currentUserData)
        const updatedMainUser = {
          ...currentUser,
          name: updatedUser.name,
          avatar: updatedUser.avatar,
        }
        safeLocalStorage.setItem("sevenseas_user", JSON.stringify(updatedMainUser))
      }

      // Show success message
      toast.success("Profile updated successfully")

      // Force a reload to update the UI with new user data
      window.location.reload()
    } catch (error) {
      console.error("Error saving profile:", error)
      toast.error("Failed to save profile. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!user || !newPassword) return;
    setIsChangingPassword(true);
  
    try {
      const success = await changePassword(user.email, newPassword);
      if (success) {
        toast.success("Password changed successfully. Please log in again.");
        setShowPasswordModal(false);
        setNewPassword("");
    
        // Redirect to login page and reload
        window.location.href = "/login";
      } else {
        toast.error("Failed to change password. Please try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while changing the password.");
    } finally {
      setIsChangingPassword(false);
    }
    };    

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // if (!user) {
  //   console.error("User is not authenticated")
  //   router.push("/login")
  //   return null
  // } else if (!profileData) {
  //   console.error("Profile data is not available")
  //   router.push("/login")
  //   return null
  // }

  return (
    <ProtectedRoute>
      <div className="flex-1 overflow-y-auto">
        <div className="container px-4 py-6 md:px-6 md:py-8">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Profile</h1>
            <p className="text-sm md:text-base text-muted-foreground">Manage your account settings and preferences.</p>
          </div>

          <Tabs defaultValue="personal" className="space-y-4 md:space-y-6">
            <TabsList>
              <TabsTrigger value="personal">Personal Information</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-6">
              {/* Profile Header Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Profile Picture</CardTitle>
                  <CardDescription>
                    Update your profile picture. This will be displayed across the SevenSeas Lands platform.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center sm:flex-row sm:items-start gap-6">
                  <div className="relative">
                    <Avatar className="h-24 w-24 border-2 border-border">
                      <AvatarImage
                        src={imagePreview || profileData?.avatar || "/placeholder.svg?height=96&width=96&query=user"}
                        alt={profileData?.name || "User"}
                      />
                      <AvatarFallback className="text-2xl">{profileData?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <label
                      htmlFor="avatar-upload"
                      className="absolute bottom-0 right-0 p-1 rounded-full bg-primary text-primary-foreground cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                      <span className="sr-only">Upload new picture</span>
                    </label>
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </div>
                  <div className="space-y-2 text-center sm:text-left">
                    <h3 className="font-medium text-lg">{profileData?.name}</h3>
                    <p className="text-sm text-muted-foreground">{profileData?.email}</p>
                    <p className="text-xs font-medium text-primary">
                      {profileData?.role.replace("_", " ").toUpperCase()}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Personal Information Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Update your personal details and contact information.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 md:space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" name="name" value={profileData?.name || ""} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" value={profileData?.email || ""} disabled className="bg-muted" />
                      <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="mobile">Mobile Number</Label>
                      <Input
                        id="mobile"
                        name="mobile"
                        value={profileData?.mobile || ""}
                        onChange={handleInputChange}
                        placeholder="Enter your mobile number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nic">National ID (NIC)</Label>
                      <Input
                        id="nic"
                        name="nic"
                        value={profileData?.nic || ""}
                        onChange={handleInputChange}
                        placeholder="Enter your NIC number"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birthdate">Date of Birth</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={handleDateChange}
                          disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      name="address"
                      value={profileData?.address || ""}
                      onChange={handleInputChange}
                      placeholder="Enter your address"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      value={profileData?.bio || ""}
                      onChange={handleInputChange}
                      placeholder="Tell us a little about yourself"
                      rows={4}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save changes
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Manage your account security and authentication options.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-medium">Password</h3>
                    <p className="text-sm text-muted-foreground">
                      Your password was last changed on {format(new Date(), "MMMM d, yyyy")}
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => setShowPasswordModal(true)}>
  Change password
</Button>
<Dialog.Root open={showPasswordModal} onOpenChange={setShowPasswordModal}>
  <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-sm" />
    <Dialog.Content className="fixed left-1/2 top-1/2 z-[9999] w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-background p-6 shadow-lg">
    <Dialog.Title className="text-lg font-bold">Change Password</Dialog.Title>
    <Dialog.Description className="text-sm text-muted-foreground mb-4">
      Enter a new password for your account.
    </Dialog.Description>

    <div className="relative mb-4">
      <Lock className="absolute left-3 top-[0.865rem] h-4 w-4 text-muted-foreground" />
      <Input
        type={showNewPassword ? "text" : "password"}
        placeholder="New password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        className="pl-9 pr-10"
        required
      />
      <button
        type="button"
        onClick={() => setShowNewPassword(!showNewPassword)}
        className="absolute right-3 top-[0.865rem] text-muted-foreground hover:text-foreground transition-colors"
      >
        {showNewPassword ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
      </button>
    </div>

    <div className="flex justify-end gap-2">
      <Button variant="outline" onClick={() => setShowPasswordModal(false)}>
        Cancel
      </Button>
      <Button onClick={handleChangePassword} disabled={isChangingPassword}>
        {isChangingPassword ? "Saving..." : "Save"}
      </Button>
    </div>
  </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
                  <Separator className="my-4" />

                  <div className="space-y-2">
                    <h3 className="font-medium">Two-factor authentication</h3>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                  </div>
                  <Button variant="outline">Set up two-factor authentication</Button>

                  <Separator className="my-4" />

                  <div className="space-y-2">
                    <h3 className="font-medium">Login sessions</h3>
                    <p className="text-sm text-muted-foreground">Manage your active sessions across devices</p>
                  </div>
                  <Button variant="outline">Manage sessions</Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  )
}
