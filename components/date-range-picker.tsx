"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { DateRange } from "react-day-picker"

interface DateRangePickerProps {
  selectedDate?: DateRange
  onDateChange?: (date: DateRange | undefined) => void
  placeholder?: string
  label?: string
}

export function DateRangePicker({ 
  selectedDate, 
  onDateChange, 
  placeholder = "Select date range",
  label = "Date Range"
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false)
  const hasSelection = selectedDate?.from !== undefined;

  return (
    <div>
      <div className='flex flex-col w-full'>
        <div className='w-full relative'>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger className="w-full focus:outline-none">
              <div className="relative">
                <Input 
                  placeholder={hasSelection ? "" : label}
                  value={hasSelection 
                    ? selectedDate.to
                      ? `${selectedDate.from?.toLocaleDateString()} - ${selectedDate.to.toLocaleDateString()}`
                      : selectedDate.from?.toLocaleDateString() || ""
                    : ""}
                  readOnly
                  className="w-full cursor-pointer border border-border hover:border-primary focus:border-primary focus:outline-none"
                />
                {hasSelection && (
                  <label className="absolute left-3 -top-2 text-xs text-muted-foreground bg-background px-1 transition-all duration-200">
                    {label}
                  </label>
                )}
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2" align="start">
              <Calendar
                mode="range"
                selected={selectedDate}
                showOutsideDays={false}
                numberOfMonths={1}
                className="rounded-md border-0 text-sm"
                onSelect={(newDate) => {
                  onDateChange?.(newDate as DateRange)
                  if ((newDate as DateRange)?.from && (newDate as DateRange)?.to) {
                    setOpen(false)
                  }
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  )
}
