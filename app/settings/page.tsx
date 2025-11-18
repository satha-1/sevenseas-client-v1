"use client"

import { useState } from "react"
import { Bell, Globe, Moon, Sun } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "react-hot-toast"
import { ProtectedRoute } from "@/components/protected-route"
import { safeLocalStorage } from "@/lib/safeLocalStorage"
import { RoleGuard } from "@/components/role-guard"
import { useTheme } from "next-themes"


export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const { theme: themeMode, setTheme: setThemeMode } = useTheme()
  const [theme, setTheme] = useState<"light" | "dark" | "system">(
    (themeMode ?? "system") as "light" | "dark" | "system"
  )  

  const [isLoading, setIsLoading] = useState(false)

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [marketingEmails, setMarketingEmails] = useState(false)
  const [securityAlerts, setSecurityAlerts] = useState(true)

  // Language settings
  const [language, setLanguage] = useState("english")

  const handleSaveSettings = async () => {
    if (!user) return
    setIsLoading(true)
  
    try {
      const newSettings = {
        theme,
        language,
        notifications: {
          email: emailNotifications,
          push: pushNotifications,
          marketing: marketingEmails,
          security: securityAlerts,
        },
      }
   
      await updateUser({
        ...user,
        settings: newSettings,
      })
  
      safeLocalStorage.setItem(
        `sevenseas_settings_${user.id}`,
        JSON.stringify(newSettings)
      )
      toast.success("Settings saved successfully!")
      window.location.reload();
    } catch (error) {
      console.error("Error saving settings:", error)
      toast.error("Failed to save settings. Please try again.")
    } finally {
      setIsLoading(false)
    }
  };  

  return (
    <ProtectedRoute>
      <div className="container max-w-5xl py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your application preferences and settings.</p>
        </div>

        <Tabs defaultValue="appearance" className="space-y-6">
          <TabsList>
            <TabsTrigger value="appearance">
              <Sun className="h-4 w-4 mr-2" />
              Appearance
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="language">
              <Globe className="h-4 w-4 mr-2" />
              Language
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appearance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize how SevenSeas Lands looks on your device.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label>Theme</Label>
                  <RadioGroup
  value={theme || "system"}
  onValueChange={(value) => {
    const newTheme = value as "light" | "dark" | "system"
    setTheme(newTheme)         
    setThemeMode(newTheme)     
  }}  
  className="grid grid-cols-1 sm:grid-cols-3 gap-4"
>
  <div>
    <RadioGroupItem value="light" id="theme-light" className="peer sr-only" />
    <Label
      htmlFor="theme-light"
      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary"
    >
      <Sun className="mb-3 h-6 w-6" />
      Light
    </Label>
  </div>
  <div>
    <RadioGroupItem value="dark" id="theme-dark" className="peer sr-only" />
    <Label
      htmlFor="theme-dark"
      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary"
    >
      <Moon className="mb-3 h-6 w-6" />
      Dark
    </Label>
  </div>
  <div>
    <RadioGroupItem value="system" id="theme-system" className="peer sr-only" />
    <Label
      htmlFor="theme-system"
      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary"
    >
      <div className="mb-3 flex items-center">
        <Sun className="h-6 w-6" />
        <span className="mx-1">/</span>
        <Moon className="h-6 w-6" />
      </div>
      System
    </Label>
  </div>
</RadioGroup>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Animations</Label>
                      <p className="text-sm text-muted-foreground">Enable animations throughout the interface</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Reduced motion</Label>
                      <p className="text-sm text-muted-foreground">Reduce motion effects for accessibility</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Configure how you want to be notified about activities and updates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Email Notifications</h3>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive email notifications for important updates</p>
                    </div>
                    <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Marketing emails</Label>
                      <p className="text-sm text-muted-foreground">Receive emails about new features and offers</p>
                    </div>
                    <Switch checked={marketingEmails} onCheckedChange={setMarketingEmails} />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Push Notifications</h3>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive push notifications in your browser</p>
                    </div>
                    <Switch checked={pushNotifications} onCheckedChange={setPushNotifications} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Security alerts</Label>
                      <p className="text-sm text-muted-foreground">Get notified about security-related events</p>
                    </div>
                    <Switch checked={securityAlerts} onCheckedChange={setSecurityAlerts} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="language" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Language & Region</CardTitle>
                <CardDescription>Set your preferred language and regional settings.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label>Language</Label>
                  <RadioGroup
                    defaultValue={language}
                    onValueChange={setLanguage}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <RadioGroupItem value="english" id="lang-english" className="peer sr-only" />
                      <Label
                        htmlFor="lang-english"
                        className="flex items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🇺🇸</span>
                          <div>
                            <p className="font-medium">English</p>
                            <p className="text-sm text-muted-foreground">United States</p>
                          </div>
                        </div>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="spanish" id="lang-spanish" className="peer sr-only" />
                      <Label
                        htmlFor="lang-spanish"
                        className="flex items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🇪🇸</span>
                          <div>
                            <p className="font-medium">Español</p>
                            <p className="text-sm text-muted-foreground">Spanish</p>
                          </div>
                        </div>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="french" id="lang-french" className="peer sr-only" />
                      <Label
                        htmlFor="lang-french"
                        className="flex items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🇫🇷</span>
                          <div>
                            <p className="font-medium">Français</p>
                            <p className="text-sm text-muted-foreground">French</p>
                          </div>
                        </div>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="german" id="lang-german" className="peer sr-only" />
                      <Label
                        htmlFor="lang-german"
                        className="flex items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🇩🇪</span>
                          <div>
                            <p className="font-medium">Deutsch</p>
                            <p className="text-sm text-muted-foreground">German</p>
                          </div>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Date format</Label>
                      <p className="text-sm text-muted-foreground">Choose your preferred date format</p>
                    </div>
                    <RadioGroup defaultValue="mdy" className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="mdy" id="date-mdy" />
                        <Label htmlFor="date-mdy">MM/DD/YYYY</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="dmy" id="date-dmy" />
                        <Label htmlFor="date-dmy">DD/MM/YYYY</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        <RoleGuard requiredPermission={[
                        { module: "administration", submodule: "Settings", action: "update" }
                      ]}
                    >
        <div className="mt-6 flex justify-end">
          <Button onClick={handleSaveSettings} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save settings"}
          </Button>
        </div>
        </RoleGuard>
      </div>
    </ProtectedRoute>
  )
}
