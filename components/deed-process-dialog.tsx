"use client"
import { useState, useCallback, useEffect } from "react"
import {
  CheckCircle2,
  Clock,
  Play,
  Gavel,
  FileSignature,
  Building,
  HandHeart,
  AlertCircle,
  CalendarIcon,
  Loader2,
  Edit2,
  Save,
  X,
} from "lucide-react"
import { format, isAfter, isBefore, startOfDay } from "date-fns"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {toast} from "react-hot-toast" 
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import { useDeedByAgreementId, useCreateDeed, useDeed } from "@/hooks/use-deed"
import type { Agreement } from "@/types/Agreement"
import type { DeedProcessStage, DeedStatus, DeedDateEntry } from "@/types/Deed"

const formatSafeDate = (date: Date | null, formatString: string): string => {
  if (!date || isNaN(date.getTime())) return "Invalid Date"
  return format(date, formatString)
}

interface DeedProcessDialogProps {
  agreement: Agreement | null
  isOpen: boolean
  onClose: () => void
}

const DeedStatusBadge = ({ status }: { status: DeedStatus }) => {
  switch (status) {
    case "Completed":
      return (
        <Badge className="bg-green-500 hover:bg-green-600">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Completed
        </Badge>
      )
    case "Processing":
      return (
        <Badge className="bg-blue-500 hover:bg-blue-600">
          <Clock className="mr-1 h-3 w-3" /> Processing
        </Badge>
      )
    case "Started":
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600">
          <Play className="mr-1 h-3 w-3" /> Started
        </Badge>
      )
    case "Pending":
      return (
        <Badge className="bg-orange-500 hover:bg-orange-600">
          <AlertCircle className="mr-1 h-3 w-3" /> Pending
        </Badge>
      )
    default:
      return <Badge variant="outline">-</Badge>
  }
}

const DeedStageIcon = ({ stage }: { stage: DeedProcessStage }) => {
  switch (stage) {
    case "Sign Process":
      return <FileSignature className="h-5 w-5 text-blue-600" />
    case "Land Registry Submission":
      return <Building className="h-5 w-5 text-purple-600" />
    case "Customer Handover Process":
      return <HandHeart className="h-5 w-5 text-green-600" />
    default:
      return <Gavel className="h-5 w-5 text-gray-600" />
  }
}

export const DeedProcessDialog = ({ agreement, isOpen, onClose }: DeedProcessDialogProps) => {
  const { deed: currentDeed, isLoading: isDeedLoading, mutate: mutateDeed } = useDeedByAgreementId(agreement?.id || "")
  const { createDeed, isMutating } = useCreateDeed()
  const { updateDeed } = useDeed(currentDeed?._id || null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [editingDate, setEditingDate] = useState<{ stage: DeedProcessStage; date: Date } | null>(null)
  const [isEditDateOpen, setIsEditDateOpen] = useState(false)
  const [currentAction, setCurrentAction] = useState<{
    deedId: string
    stage: DeedProcessStage
    action: "start" | "complete"
  } | null>(null)

  const isLoading = isDeedLoading || isMutating || isUpdating

  const stages: DeedProcessStage[] = ["Sign Process", "Land Registry Submission", "Customer Handover Process"]

  const getStageStatus = useCallback(
    (stage: DeedProcessStage): DeedStatus => {
      if (!currentDeed) return "Pending"

      if (currentDeed.stage === stage) {
        return currentDeed.status
      } else if (stages.indexOf(stage) < stages.indexOf(currentDeed.stage)) {
        return "Completed"
      } else {
        return "Pending"
      }
    },
    [currentDeed, stages],
  )

  const getStageDate = useCallback(
    (stage: DeedProcessStage): Date | null => {
      if (!currentDeed || !currentDeed.dates) return null

      // console.log("test11111111111",currentDeed)
      // console.log("test22222222222",currentDeed.dates)

      const dateEntry = currentDeed.dates.find((d: DeedDateEntry) => d.stage === stage)

      // console.log("test33333333333",dateEntry)

      if (!dateEntry) return null

      const date = new Date(dateEntry.date)
      // Check if the date is valid
      if (isNaN(date.getTime())) return null

      return date
    },
    [currentDeed],
  )

  const canStartStage = useCallback(
    (stage: DeedProcessStage): boolean => {
      if (!currentDeed) return stage === "Sign Process"

      const stageIndex = stages.indexOf(stage)
      const currentStageIndex = stages.indexOf(currentDeed.stage)

      // Can start current stage if it's pending
      if (stageIndex === currentStageIndex && currentDeed.status === "Pending") {
        return true
      }

      // Can start next stage if current stage is completed
      if (stageIndex === currentStageIndex + 1 && currentDeed.status === "Completed") {
        return true
      }

      return false
    },
    [currentDeed, stages],
  )

  const canCompleteStage = useCallback(
    (stage: DeedProcessStage): boolean => {
      if (!currentDeed) return false

      if (currentDeed.stage !== stage) return false

      // Can complete if status is Processing (date has passed)
      if (currentDeed.status === "Processing") return true

      // Can complete if status is Started and the scheduled date has passed
      if (currentDeed.status === "Started") {
        const stageDate = getStageDate(stage)
        if (!stageDate) return false

        const today = startOfDay(new Date())
        const scheduledDate = startOfDay(stageDate)

        return isAfter(today, scheduledDate) || today.getTime() === scheduledDate.getTime()
      }

      return false
    },
    [currentDeed, getStageDate],
  )

  const shouldShowProcessing = useCallback(
    (stage: DeedProcessStage): boolean => {
      if (!currentDeed || currentDeed.stage !== stage) return false

      const stageDate = getStageDate(stage)
      if (!stageDate || currentDeed.status !== "Started") return false

      const today = startOfDay(new Date())
      const scheduledDate = startOfDay(stageDate)

      return isAfter(today, scheduledDate) || today.getTime() === scheduledDate.getTime()
    },
    [currentDeed, getStageDate],
  )

  useEffect(() => {
    if (!currentDeed || isLoading || !updateDeed) return

    const stageDate = getStageDate(currentDeed.stage)
    if (!stageDate || currentDeed.status !== "Started") return

    const today = startOfDay(new Date())
    const scheduledDate = startOfDay(stageDate)

    if (isAfter(today, scheduledDate) || today.getTime() === scheduledDate.getTime()) {
      setIsUpdating(true)
      // Extract the agreement ID properly from the deed structure
      const agreementId =
        typeof currentDeed.agreementId === "string"
          ? currentDeed.agreementId
          : currentDeed.agreementId._id || currentDeed.agreementId.id

      updateDeed({ agreementId, status: "Processing" })
        .then(() => {
          toast("Deed status auto-updated to Processing", { id: "auto-update" })
        })
        .catch((error) => {
          console.error("Failed to auto-update status:", error)
        })
        .finally(() => {
          setIsUpdating(false)
        })
    }
  }, [currentDeed, updateDeed, toast, getStageDate, isLoading])

  useEffect(() => {
    if (isOpen && agreement?.id) {
      mutateDeed()
    }
  }, [isOpen, agreement?.id, mutateDeed])

  const handleStartDeedProcess = async () => {
    console.log("Starting deed process for agreement:", agreement?.id)
    if (!agreement) return

    try {
      const result = await createDeed({
        agreementId: agreement.id,
        stage: "Sign Process",
        status: "Pending",
        dates: [],
      })

      // Refresh the deed data after creation
      await mutateDeed();

      toast("Deed process started successfully", { id: "deed-started" });
    } catch (error) {
      console.error("Error creating deed:", error)
      toast.error("Failed to start deed process. Please try again.", { id: "deed-error" })
    }
  }

  const handleStageAction = async (stage: DeedProcessStage, action: "start" | "complete") => {
    if (!currentDeed || !updateDeed) return

    // Extract the agreement ID properly from the deed structure
    const agreementId =
      typeof currentDeed.agreementId === "string"
        ? currentDeed.agreementId
        : currentDeed.agreementId._id || currentDeed.agreementId.id

    if (action === "start") {
      setCurrentAction({ deedId: currentDeed._id, stage, action })
      setIsDatePickerOpen(true)
    } else if (action === "complete") {
      setIsUpdating(true)
      try {
        // Mark current stage as completed
        await updateDeed({ agreementId, status: "Completed" })

        // Move to next stage if not the last stage
        const currentIndex = stages.indexOf(stage)
        if (currentIndex < stages.length - 1) {
          const nextStage = stages[currentIndex + 1]
          await updateDeed({
            agreementId,
            stage: nextStage,
            status: "Pending",
          })
        }

        // Refresh the deed data
        await mutateDeed();

        toast.success("Stage completed successfully", { id: "stage-completed" });
      } catch (error) {
        console.error("Error completing stage:", error)
        toast.error("Failed to complete stage. Please try again.", { id: "stage-error" });
      } finally {
        setIsUpdating(false)
      }
    }
  }

  const handleDateConfirm = async () => {
    if (!currentAction || !selectedDate || !currentDeed || !updateDeed) return

    // Extract the agreement ID properly from the deed structure
    const agreementId =
      typeof currentDeed.agreementId === "string"
        ? currentDeed.agreementId
        : currentDeed.agreementId._id || currentDeed.agreementId.id

    setIsUpdating(true)
    try {
      if (currentAction.action === "start") {
        const newDates: DeedDateEntry[] = currentDeed.dates ? [...currentDeed.dates] : []
        const existingDateEntryIndex = newDates.findIndex((d: DeedDateEntry) => d.stage === currentAction.stage)

        if (existingDateEntryIndex !== -1) {
          newDates[existingDateEntryIndex] = { stage: currentAction.stage, date: selectedDate.toISOString() }
        } else {
          newDates.push({ stage: currentAction.stage, date: selectedDate.toISOString() })
        }

        // Update to the target stage if different from current stage
        const currentStageIndex = stages.indexOf(currentDeed.stage)
        const targetStageIndex = stages.indexOf(currentAction.stage)

        if (targetStageIndex > currentStageIndex) {
          // Moving to a new stage
          await updateDeed({
            agreementId,
            stage: currentAction.stage,
            status: "Started",
            dates: newDates,
          })
        } else {
          // Starting current stage
          await updateDeed({
            agreementId,
            status: "Started",
            dates: newDates,
          })
        }

        // Ensure data is refreshed properly after update
        setTimeout(async () => {
          await mutateDeed()
          // Force another refresh after a short delay to ensure UI updates
          setTimeout(() => {
            mutateDeed()
          }, 500)
        }, 200);

        toast.success(`${currentAction.stage} started successfully`, { id: "stage-started" });
      }

      setIsDatePickerOpen(false)
      setCurrentAction(null)
      setSelectedDate(undefined)
    } catch (error) {
      console.error("Error updating stage:", error);
      toast.error("Failed to update stage. Please try again.", { id: "stage-update-error" });
    } finally {
      setIsUpdating(false)
    }
  }

  const handleEditDate = (stage: DeedProcessStage) => {
    const currentDate = getStageDate(stage)
    if (currentDate) {
      setEditingDate({ stage, date: currentDate })
      setIsEditDateOpen(true)
    }
  }

  const handleSaveEditedDate = async () => {
    if (!editingDate || !currentDeed || !updateDeed) return

    const agreementId =
      typeof currentDeed.agreementId === "string"
        ? currentDeed.agreementId
        : currentDeed.agreementId._id || currentDeed.agreementId.id

    setIsUpdating(true)
    try {
      const newDates: DeedDateEntry[] = currentDeed.dates ? [...currentDeed.dates] : []
      const existingDateEntryIndex = newDates.findIndex((d: DeedDateEntry) => d.stage === editingDate.stage)

      if (existingDateEntryIndex !== -1) {
        newDates[existingDateEntryIndex] = { stage: editingDate.stage, date: editingDate.date.toISOString() }
      } else {
        newDates.push({ stage: editingDate.stage, date: editingDate.date.toISOString() })
      }

      await updateDeed({
        agreementId,
        dates: newDates,
      })

      await mutateDeed()

      toast.success(`${editingDate.stage} date has been updated to ${format(editingDate.date, "MMM d, yyyy")}.`, {
        id: "date-updated"
      })

      setIsEditDateOpen(false)
      setEditingDate(null)
    } catch (error) {
      console.error("Error updating date:", error)
      toast.error("Failed to update date. Please try again.", {
        id: "error"
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const canEditDate = (stage: DeedProcessStage): boolean => {
    if (!currentDeed) return false
    const status = getStageStatus(stage)
    return status === "Started" || status === "Processing"
  }

  useEffect(() => {
    if (isOpen && agreement?.id) {
      // Small delay to ensure the dialog is fully rendered
      const timer = setTimeout(() => {
        mutateDeed()
      }, 100)

      return () => clearTimeout(timer)
    }
  }, [isOpen, agreement?.id, mutateDeed])

  if (!agreement) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gavel className="h-5 w-5" />
            Deed Process Management
          </DialogTitle>
          <DialogDescription>Manage the deed process stages for Agreement #{agreement.id.slice(-6)}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Agreement Details</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-xs text-muted-foreground">Buyer</Label>
                    <p className="font-medium">
                      {typeof agreement.buyerId === "object" &&
                      agreement.buyerId !== null &&
                      "fullName" in agreement.buyerId
                        ? (agreement.buyerId as { fullName?: string }).fullName || "Unknown"
                        : String(agreement.buyerId)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Project</Label>
                    <p className="font-medium">
                      {typeof agreement.siteId === "object" && agreement.siteId !== null && "name" in agreement.siteId
                        ? (agreement.siteId as { name?: string }).name || "Unknown"
                        : String(agreement.siteId)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {!currentDeed && !isMutating && !isDeedLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center space-y-4">
                    <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                      <Gavel className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-medium">Deed Process Not Started</h3>
                      <p className="text-sm text-muted-foreground">
                        Initialize the deed process to begin tracking stages.
                      </p>
                    </div>
                    <Button onClick={handleStartDeedProcess} disabled={isLoading}>
                      <Play className="mr-2 h-4 w-4" />
                      Start Deed Process
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : isMutating || isDeedLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center space-y-4">
                    <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                      <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
                    </div>
                    <div>
                      <h3 className="font-medium">
                        {isDeedLoading ? "Loading Deed Process..." : "Starting Deed Process..."}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Please wait while we load/initialize the deed process.
                      </p>
                    </div>
                    <Button disabled>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isDeedLoading ? "Loading..." : "Starting Process..."}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {stages.map((stage, index) => {
                  const status = getStageStatus(stage)
                  const stageDate = getStageDate(stage)
                  const isProcessing = shouldShowProcessing(stage)
                  const actualStatus = isProcessing && status === "Started" ? "Processing" : status

                  return (
                    <Card
                      key={stage}
                      className={cn(
                        "transition-all duration-200",
                        currentDeed?.stage === stage && "ring-2 ring-primary/20 bg-primary/5",
                      )}
                    >
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div
                              className={cn(
                                "mt-1 p-2 rounded-full",
                                actualStatus === "Completed"
                                  ? "bg-green-100"
                                  : actualStatus === "Processing"
                                    ? "bg-blue-100"
                                    : actualStatus === "Started"
                                      ? "bg-yellow-100"
                                      : "bg-gray-100",
                              )}
                            >
                              <DeedStageIcon stage={stage} />
                            </div>
                            <div className="space-y-2">
                              <div>
                                <h3 className="font-medium">{stage}</h3>
                                <div className="flex items-center gap-2 mt-1">
                                  <DeedStatusBadge status={actualStatus} />
                                  {stageDate &&
                                    !isNaN(stageDate.getTime()) &&
                                    (actualStatus === "Started" ||
                                      actualStatus === "Processing" ||
                                      actualStatus === "Completed") && (
                                      <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-xs">
                                          <CalendarIcon className="mr-1 h-3 w-3" />
                                          {formatSafeDate(stageDate, "MMM d, yyyy")}
                                        </Badge>
                                        {canEditDate(stage) && (
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-6 px-2 text-xs"
                                            onClick={() => handleEditDate(stage)}
                                            disabled={isLoading}
                                          >
                                            <Edit2 className="h-3 w-3" />
                                          </Button>
                                        )}
                                        {actualStatus === "Started" && (
                                          <Badge className="bg-yellow-100 text-yellow-800 text-xs">Date Set</Badge>
                                        )}
                                      </div>
                                    )}
                                </div>
                              </div>

                              {actualStatus === "Processing" && (
                                <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                                  <div className="flex items-center justify-between">
                                    <p className="text-xs text-blue-600">
                                      Ready for completion - date has passed
                                    </p>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 px-2 text-xs text-blue-700 hover:bg-blue-100"
                                      onClick={() => handleEditDate(stage)}
                                      disabled={isLoading}
                                    >
                                      <Edit2 className="h-3 w-3 mr-1" />
                                      Edit Date
                                    </Button>
                                  </div>
                                </div>
                              )}

                              {actualStatus === "Started" && (
                                <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-sm">
                                      <CalendarIcon className="h-4 w-4 text-yellow-600" />
                                      <span className="font-medium text-yellow-800">
                                        Scheduled Date:{" "}
                                        {formatSafeDate(stageDate, "EEEE, MMMM d, yyyy")}
                                      </span>
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 px-2 text-xs text-yellow-700 hover:bg-yellow-100"
                                      onClick={() => handleEditDate(stage)}
                                      disabled={isLoading}
                                    >
                                      <Edit2 className="h-3 w-3 mr-1" />
                                      Edit
                                    </Button>
                                  </div>
                                </div>
                              )}
                              {actualStatus === "Started" && stageDate && !isNaN(stageDate.getTime()) && (
                                <p className="text-xs text-muted-foreground">
                                  Scheduled for {formatSafeDate(stageDate, "MMMM d, yyyy")}
                                  {isBefore(new Date(), startOfDay(stageDate)) &&
                                    ` (${Math.ceil((stageDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days remaining)`}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {canStartStage(stage) && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleStageAction(stage, "start")}
                                disabled={isLoading}
                              >
                                <Play className="mr-1 h-3 w-3" />
                                Start
                              </Button>
                            )}

                            {canCompleteStage(stage) && (
                              <Button
                                size="sm"
                                onClick={() => handleStageAction(stage, "complete")}
                                disabled={isLoading}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Complete
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}

            {/* Progress Overview */}
            {currentDeed && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Progress Overview</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Overall Progress</span>
                      <span className="font-medium">
                        {Math.round(
                          ((stages.indexOf(currentDeed.stage) + (currentDeed.status === "Completed" ? 1 : 0)) /
                            stages.length) *
                            100,
                        )}
                        %
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${((stages.indexOf(currentDeed.stage) + (currentDeed.status === "Completed" ? 1 : 0)) / stages.length) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-xs text-center">
                      {stages.map((stage, index) => (
                        <div
                          key={stage}
                          className={cn(
                            "p-2 rounded",
                            getStageStatus(stage) === "Completed"
                              ? "bg-green-50 text-green-700"
                              : currentDeed.stage === stage
                                ? "bg-primary/10 text-primary"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {stage.split(" ")[0]}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Date Picker Dialog */}
      <Dialog open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Select Date</DialogTitle>
            <DialogDescription>Choose the date for {currentAction?.stage}</DialogDescription>
          </DialogHeader>

          <div className="flex justify-center py-4">
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => isBefore(date, startOfDay(new Date()))}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDatePickerOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleDateConfirm} disabled={!selectedDate || isUpdating}>
              {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm Date
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Date Dialog */}
      <Dialog open={isEditDateOpen} onOpenChange={setIsEditDateOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Edit Date</DialogTitle>
            <DialogDescription>Update the date for {editingDate?.stage}</DialogDescription>
          </DialogHeader>

          <div className="flex justify-center py-4">
          {/* <div className="flex justify-center py-4"> */}
            <CalendarComponent
              mode="single"
              selected={editingDate?.date}
              onSelect={(date) => {
                if (!date || !editingDate) return

                // Normalize the calendar selection to a single Date.
                // The calendar may return a Date or a DateRange-like object/array depending on configuration.
                let selected: Date | undefined

                if (date instanceof Date) {
                  selected = date
                } else if (Array.isArray(date) && date.length > 0 && date[0] instanceof Date) {
                  selected = date[0]
                } else if ((date as any)?.from instanceof Date) {
                  selected = (date as any).from
                }

                if (selected) {
                  setEditingDate({ ...editingDate, date: selected })
                }
              }}
              disabled={(date) => isBefore(date, startOfDay(new Date()))}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEditedDate} disabled={!editingDate || isUpdating}>
              {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Save className="mr-2 h-4 w-4" />
              Save Date
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  )
}
