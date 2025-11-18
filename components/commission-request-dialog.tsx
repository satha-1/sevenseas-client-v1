// "use client"

// import { useState, useEffect } from "react"
// import { useAuth } from "@/contexts/auth-context"
// import { useTeams } from "@/hooks/use-teams"
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
// import { Checkbox } from "@/components/ui/checkbox"
// import { toast } from "react-hot-toast"
// import { User, Users, DollarSign, AlertCircle } from "lucide-react"
// import type { Agreement } from "@/types/Agreement"
// import type { User as UserType } from "@/types/User"

// interface CommissionAllocation {
//   userId: string
//   user: UserType
//   amount: number
// }

// interface CommissionRequestDialogProps {
//   open: boolean
//   onOpenChange: (open: boolean) => void
//   agreement: Agreement
//   availableCommissionAmount: number
//   onSuccess?: () => void
//   createCommissionRequest: (requestData: {
//     agreementId: string
//     commission: Array<{
//       user: string
//       commissionPercentage: number
//     }>
//   }) => Promise<any>
// }

// export function CommissionRequestDialog({
//   open,
//   onOpenChange,
//   agreement,
//   availableCommissionAmount,
//   onSuccess,
//   createCommissionRequest,
// }: CommissionRequestDialogProps) {
//   
//   const { user: currentUser, getAllUsers } = useAuth()
//   const { teams } = useTeams()

//   const [allUsers, setAllUsers] = useState<UserType[]>([])
//   const [teamMembers, setTeamMembers] = useState<UserType[]>([])
//   const [eligibleUsers, setEligibleUsers] = useState<UserType[]>([])
//   const [selectedAllocations, setSelectedAllocations] = useState<CommissionAllocation[]>([])
//   const [isLoading, setIsLoading] = useState(false)

//   const formatCurrency = (amount: number) => {
//     return new Intl.NumberFormat("en-US", {
//       style: "currency",
//       currency: "LKR",
//     }).format(amount)
//   }

//   const getInitials = (name: string) => {
//     return name
//       .split(" ")
//       .map((part) => part[0])
//       .join("")
//       .toUpperCase()
//       .substring(0, 2)
//   }

//   const totalAllocated = selectedAllocations.reduce((sum, allocation) => sum + allocation.amount, 0)
//   const remainingAmount = availableCommissionAmount - totalAllocated

//   const totalLandValue =
//     agreement.totalBeforeDiscount || agreement.lotIds.reduce((total, lot) => total + (lot.listingPrice || 0), 0)

//   useEffect(() => {
//     const loadData = async () => {
//       if (!open || !currentUser) return

//       setIsLoading(true)
//       try {
//         const users = await getAllUsers()
//         setAllUsers(users || [])

//         // Find current user's team - memberIds is now User[] according to Team.ts
//         const currentUserTeam = teams.find((team) => team.memberIds.some((member) => member.id === currentUser.id))

//         if (currentUserTeam) {
//           // memberIds already contains User objects, no need to fetch them
//           setTeamMembers(currentUserTeam.memberIds)
//         }

//         const eligible = (users || []).filter(
//           (user) => user.role === "assistant_sales_manager" || user.role === "sales_executive",
//         )
//         setEligibleUsers(eligible)

//         if (currentUser) {
//           setSelectedAllocations([
//             {
//               userId: currentUser.id,
//               user: currentUser,
//               amount: 0,
//             },
//           ])
//         }
//       } catch (error) {
//         toast(
//           id: "error",
//           title: "Error",
//           description: "Failed to load user data",
//           variant: "destructive",
//         })
//       } finally {
//         setIsLoading(false)
//       }
//     }

//     loadData()
//   }, [open, currentUser, teams, getAllUsers, toast])

//   const handleUserSelect = (user: UserType, checked: boolean) => {
//     if (checked) {
//       if (selectedAllocations.length >= 4) {
//         toast(
//           id: "error",
//           title: "Selection Limit",
//           description: "You can only select up to 4 users (including yourself)",
//           variant: "destructive",
//         })
//         return
//       }

//       setSelectedAllocations((prev) => [
//         ...prev,
//         {
//           userId: user.id,
//           user,
//           amount: 0,
//         },
//       ])
//     } else {
//       if (user.id === currentUser?.id) {
//         toast(
//           id: "error",
//           title: "Cannot Remove",
//           description: "You cannot remove yourself from the commission allocation",
//           variant: "destructive",
//         })
//         return
//       }

//       setSelectedAllocations((prev) => prev.filter((allocation) => allocation.userId !== user.id))
//     }
//   }

//   const handleAmountChange = (userId: string, amount: number) => {
//     setSelectedAllocations((prev) =>
//       prev.map((allocation) =>
//         allocation.userId === userId ? { ...allocation, amount: Math.max(0, amount) } : allocation,
//       ),
//     )
//   }

//   const handleSubmit = async () => {
//     if (selectedAllocations.length === 0) {
//       toast(
//         id: "error",
//         title: "No Allocations",
//         description: "Please select at least one user and specify commission amounts",
//         variant: "destructive",
//       })
//       return
//     }

//     if (totalAllocated <= 0) {
//       toast(
//         id: "error",
//         title: "Invalid Amount",
//         description: "Please specify commission amounts for selected users",
//         variant: "destructive",
//       })
//       return
//     }

//     if (totalAllocated > availableCommissionAmount) {
//       toast(
//         id: "error",
//         title: "Amount Exceeded",
//         description: `Total commission cannot exceed ${formatCurrency(availableCommissionAmount)}`,
//         variant: "destructive",
//       })
//       return
//     }

//     const allocationsWithAmounts = selectedAllocations.filter((allocation) => allocation.amount > 0)
//     if (allocationsWithAmounts.length === 0) {
//       toast(
//         id: "error",
//         title: "No Commission Amounts",
//         description: "Please specify commission amounts for at least one user",
//         variant: "destructive",
//       })
//       return
//     }

//     setIsLoading(true)
//     try {
//       const commissionData = allocationsWithAmounts.map((allocation) => ({
//         user: allocation.userId,
//         commissionPercentage: (allocation.amount / totalLandValue) * 100,
//       }))

//       await createCommissionRequest({
//         agreementId: agreement.id,
//         commission: commissionData,
//       })

//       toast(
//         id: "success",
//         title: "Commission Request Submitted",
//         description: `Request for ${formatCurrency(totalAllocated)} has been submitted successfully`,
//       })

//       if (onSuccess) {
//         onSuccess()
//       }

//       onOpenChange(false)
//     } catch (error: any) {
//       console.error("Commission request error:", error)
//       toast(
//         id: "failed",
//         title: "Submission Failed",
//         description: error?.message || "Failed to submit commission request. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   // Combine and deduplicate users for selection
//   const availableUsers = Array.from(
//     new Map(
//       [
//         ...teamMembers.map((user) => [user.id, { ...user, isTeamMember: true }]),
//         ...eligibleUsers.map((user) => [user.id, { ...user, isTeamMember: false }]),
//       ].map(([id, user]) => [id, user]),
//     ).values(),
//   )

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle>Commission Request</DialogTitle>
//           <DialogDescription>
//             Distribute commission among team members and eligible users for Agreement {agreement.id.slice(-8)}
//           </DialogDescription>
//         </DialogHeader>

//         <div className="space-y-6">
//           {/* Commission Summary */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <DollarSign className="h-5 w-5" />
//                 Commission Summary
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid grid-cols-3 gap-4">
//                 <div>
//                   <Label className="text-sm text-muted-foreground">Available Commission</Label>
//                   <p className="text-lg font-semibold">{formatCurrency(availableCommissionAmount)}</p>
//                 </div>
//                 <div>
//                   <Label className="text-sm text-muted-foreground">Total Allocated</Label>
//                   <p className="text-lg font-semibold text-blue-600">{formatCurrency(totalAllocated)}</p>
//                 </div>
//                 <div>
//                   <Label className="text-sm text-muted-foreground">Remaining</Label>
//                   <p className={`text-lg font-semibold ${remainingAmount < 0 ? "text-red-600" : "text-green-600"}`}>
//                     {formatCurrency(remainingAmount)}
//                   </p>
//                 </div>
//               </div>
//               {remainingAmount < 0 && (
//                 <div className="flex items-center gap-2 mt-2 text-red-600">
//                   <AlertCircle className="h-4 w-4" />
//                   <span className="text-sm">Total allocation exceeds available commission amount</span>
//                 </div>
//               )}
//             </CardContent>
//           </Card>

//           {/* User Selection */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Users className="h-5 w-5" />
//                 Select Users ({selectedAllocations.length}/4)
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto">
//                 {availableUsers.map((user) => {
//                   const isSelected = selectedAllocations.some((allocation) => allocation.userId === user.id)
//                   const isCurrentUser = user.id === currentUser?.id

//                   return (
//                     <div
//                       key={user.id}
//                       className={`flex items-center space-x-3 p-3 rounded-lg border ${
//                         isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200"
//                       }`}
//                     >
//                       <Checkbox
//                         checked={isSelected}
//                         onCheckedChange={(checked) => handleUserSelect(user, checked as boolean)}
//                         disabled={isCurrentUser}
//                       />
//                       <Avatar className="h-8 w-8">
//                         <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
//                         <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
//                       </Avatar>
//                       <div className="flex-1">
//                         <p className="font-medium text-sm">
//                           {user.name}
//                           {isCurrentUser && " (You)"}
//                         </p>
//                         <div className="flex items-center gap-2">
//                           <Badge variant="outline" className="text-xs">
//                             {user.role.replace("_", " ")}
//                           </Badge>
//                           {user.isTeamMember && (
//                             <Badge variant="secondary" className="text-xs">
//                               Team Member
//                             </Badge>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Commission Allocation */}
//           {selectedAllocations.length > 0 && (
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <User className="h-5 w-5" />
//                   Commission Allocation
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-4">
//                   {selectedAllocations.map((allocation) => (
//                     <div key={allocation.userId} className="flex items-center gap-4 p-3 border rounded-lg">
//                       <Avatar className="h-10 w-10">
//                         <AvatarImage src={allocation.user.avatar || "/placeholder.svg"} alt={allocation.user.name} />
//                         <AvatarFallback>{getInitials(allocation.user.name)}</AvatarFallback>
//                       </Avatar>
//                       <div className="flex-1">
//                         <p className="font-medium">
//                           {allocation.user.name}
//                           {allocation.userId === currentUser?.id && " (You)"}
//                         </p>
//                         <p className="text-sm text-muted-foreground">{allocation.user.role.replace("_", " ")}</p>
//                       </div>
//                       <div className="flex items-center gap-2">
//                         <Label htmlFor={`amount-${allocation.userId}`} className="text-sm">
//                           Amount:
//                         </Label>
//                         <Input
//                           id={`amount-${allocation.userId}`}
//                           type="text"
//                           value={allocation.amount ? allocation.amount.toLocaleString("en-US") : ""}
//                           onChange={(e) => {
//                             const numericValue = Number.parseFloat(e.target.value.replace(/,/g, "")) || 0
//                             handleAmountChange(allocation.userId, numericValue)
//                           }}
//                           className="w-32"
//                           placeholder="0"
//                         />
//                         <div className="flex items-center gap-1 text-sm text-muted-foreground">
//                           <span>(</span>
//                           <span className="font-medium">
//                             {totalLandValue > 0 ? ((allocation.amount / totalLandValue) * 100).toFixed(4) : "0.0000"}%
//                           </span>
//                           <span>)</span>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>
//           )}
//         </div>

//         <DialogFooter>
//           <Button variant="outline" onClick={() => onOpenChange(false)}>
//             Cancel
//           </Button>
//           <Button
//             onClick={handleSubmit}
//             disabled={isLoading || totalAllocated <= 0 || totalAllocated > availableCommissionAmount}
//           >
//             {isLoading ? "Submitting..." : `Submit Request (${formatCurrency(totalAllocated)})`}
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   )
// }


"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useTeams } from "@/hooks/use-teams"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "react-hot-toast"
import { User, Users, DollarSign, AlertCircle } from "lucide-react"
import type { Agreement } from "@/types/Agreement"
import type { User as UserType } from "@/types/User"

interface CommissionAllocation {
  userId: string
  user: UserType
  percentage: number
}

interface CommissionRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  agreement: Agreement
  availableCommissionAmount: number
  onSuccess?: () => void
  createCommissionRequest: (requestData: {
    agreementId: string
    commission: Array<{
      user: string
      commissionPercentage: number
    }>
  }) => Promise<any>
}

export function CommissionRequestDialog({
  open,
  onOpenChange,
  agreement,
  availableCommissionAmount,
  onSuccess,
  createCommissionRequest,
}: CommissionRequestDialogProps) {
  
  const { user: currentUser, getAllUsers } = useAuth()
  const { teams } = useTeams()

  const [allUsers, setAllUsers] = useState<UserType[]>([])
  const [teamMembers, setTeamMembers] = useState<UserType[]>([])
  const [eligibleUsers, setEligibleUsers] = useState<UserType[]>([])
  const [selectedAllocations, setSelectedAllocations] = useState<CommissionAllocation[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
    }).format(amount)

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)

  // 🧮 Commission percentage logic
  const totalAllocatedPercentage = selectedAllocations.reduce((sum, a) => sum + a.percentage, 0)

  const totalLandValue =
    agreement.totalBeforeDiscount ||
    agreement.lotIds.reduce((total, lot) => total + (lot.listingPrice || 0), 0)

  // Use land value for actual commission value calculations (covers discounts)
  const totalAllocated = (totalAllocatedPercentage / 1.25) * availableCommissionAmount
  const remainingPercentage = 1.25 - totalAllocatedPercentage

  useEffect(() => {
    const loadData = async () => {
      if (!open || !currentUser) return
      setIsLoading(true)
      try {
        const users = await getAllUsers()
        setAllUsers(users || [])

        const currentUserTeam = teams.find((team) =>
          team.memberIds.some((member) => member.id === currentUser.id),
        )
        if (currentUserTeam) {
          setTeamMembers(currentUserTeam.memberIds)
        }

        const eligible = (users || []).filter(
          (user) => user.role === "assistant_sales_manager" || user.role === "sales_executive",
        )
        setEligibleUsers(eligible)

        setSelectedAllocations([
          {
            userId: currentUser.id,
            user: currentUser,
            percentage: 0,
          },
        ])
      } catch (error) {
        toast.error("Failed to load user data")
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [open, currentUser, teams, getAllUsers, toast])

  const handleUserSelect = (user: UserType, checked: boolean) => {
    if (checked) {
      if (selectedAllocations.length >= 4) {
        toast.error("You can only select up to 4 users (including yourself)")
        return
      }
      setSelectedAllocations((prev) => [...prev, { userId: user.id, user, percentage: 0 }])
    } else {
      if (user.id === currentUser?.id) {
        toast.error("You cannot remove yourself from the commission allocation")
        return
      }
      setSelectedAllocations((prev) => prev.filter((a) => a.userId !== user.id))
    }
  }

  const handlePercentageChange = (userId: string, percentage: number) => {
    setSelectedAllocations((prev) =>
      prev.map((a) =>
        a.userId === userId
          ? { ...a, percentage: Math.max(0, Math.min(1.25, percentage)) }
          : a,
      ),
    )
  }

  const handleSubmit = async () => {
    if (selectedAllocations.length === 0) {
      toast.error("Please select at least one user and specify commission percentages")
      return
    }

    if (totalAllocatedPercentage <= 0) {
      toast.error("Please specify commission percentages for selected users")
      return
    }

    if (totalAllocatedPercentage > 1.25) {
      toast.error("Total commission percentage cannot exceed 1.25%")
      return
    }

    const validAllocations = selectedAllocations.filter((a) => a.percentage > 0)
    if (validAllocations.length === 0) {
      toast.error("Please specify commission percentages for at least one user")
      return
    }

    setIsLoading(true)
    try {
      const commissionData = validAllocations.map((a) => ({
        user: a.userId,
        commissionPercentage: a.percentage,
      }))

      await createCommissionRequest({
        agreementId: agreement.id,
        commission: commissionData,
      })

      toast.success(`Commission request for ${totalAllocatedPercentage.toFixed(4)}% submitted successfully`)

      onSuccess?.()
      onOpenChange(false)
    } catch (error: any) {
      console.error("Commission request error:", error)
      toast.error(
        error?.message || "Failed to submit commission request. Please try again.",
      )
    } finally {
      setIsLoading(false)
    }
  }

  const availableUsers = Array.from(
    new Map(
      [
        ...teamMembers.map((user) => [user.id, { ...user, isTeamMember: true }]),
        ...eligibleUsers.map((user) => [user.id, { ...user, isTeamMember: false }]),
      ].map(([id, user]) => [id, user]),
    ).values(),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Commission Request</DialogTitle>
          <DialogDescription>
            Distribute commission percentages among team members and eligible users for Agreement{" "}
            {agreement.id.slice(-8)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Commission Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Available Commission</Label>
                  <p className="text-lg font-semibold">{formatCurrency(availableCommissionAmount)}</p>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Allocated</Label>
                  <p className="text-lg font-semibold text-blue-600">
                    {totalAllocatedPercentage.toFixed(4)}% ({formatCurrency(totalAllocated)})
                  </p>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Remaining</Label>
                  <p
                    className={`text-lg font-semibold ${
                      remainingPercentage < 0 ? "text-red-600" : "text-green-600"
                    }`}
                  >
                    {remainingPercentage.toFixed(4)}%
                  </p>
                </div>
              </div>
              {remainingPercentage < 0 && (
                <div className="flex items-center gap-2 mt-2 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">Total percentage exceeds 1.25%</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* User Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Select Users ({selectedAllocations.length}/4)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto">
                {availableUsers.map((user) => {
                  const isSelected = selectedAllocations.some((a) => a.userId === user.id)
                  const isCurrentUser = user.id === currentUser?.id

                  return (
                    <div
                      key={user.id}
                      className={`flex items-center space-x-3 p-3 rounded-lg border ${
                        isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200"
                      }`}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => handleUserSelect(user, checked as boolean)}
                        disabled={isCurrentUser}
                      />
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-sm">
                          {user.name}
                          {isCurrentUser && " (You)"}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {user.role.replace("_", " ")}
                          </Badge>
                          {user.isTeamMember && (
                            <Badge variant="secondary" className="text-xs">
                              Team Member
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Commission Allocation */}
          {selectedAllocations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Commission Allocation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedAllocations.map((allocation) => (
                    <div key={allocation.userId} className="flex items-center gap-4 p-3 border rounded-lg">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={allocation.user.avatar || "/placeholder.svg"} alt={allocation.user.name} />
                        <AvatarFallback>{getInitials(allocation.user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">
                          {allocation.user.name}
                          {allocation.userId === currentUser?.id && " (You)"}
                        </p>
                        <p className="text-sm text-muted-foreground">{allocation.user.role.replace("_", " ")}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`percentage-${allocation.userId}`} className="text-sm">
                          %
                        </Label>
                        <Input
                          id={`percentage-${allocation.userId}`}
                          type="number"
                          step="0.0001"
                          value={allocation.percentage || ""}
                          onChange={(e) =>
                            handlePercentageChange(allocation.userId, parseFloat(e.target.value) || 0)
                          }
                          className="w-24"
                          placeholder="0"
                        />
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <span>(≈</span>
                          <span className="font-medium">
                            {formatCurrency((allocation.percentage / 1.25) * availableCommissionAmount)}
                          </span>
                          <span>)</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || totalAllocatedPercentage <= 0 || totalAllocatedPercentage > 1.25}
          >
            {isLoading ? "Submitting..." : `Submit (${totalAllocatedPercentage.toFixed(4)}%)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


