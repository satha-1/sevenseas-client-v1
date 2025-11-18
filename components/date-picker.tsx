"use client"

import * as React from "react"

import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"


interface DatePickerProps {
  selectedDate?: Date
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  label?: string
}

export function DatePicker({
  selectedDate,
  onDateChange,
  placeholder = "Select date",
  label = "Date"
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const hasSelection = !!selectedDate;

  return (
    <div>
      <div className='flex flex-col w-full'>
        <div className='w-full relative'>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger className="w-full focus:outline-none">
              <div className="relative">
                <Input
                  placeholder={hasSelection ? "" : label}
                  value={hasSelection ? selectedDate?.toLocaleDateString() : ""}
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
                mode="single"
                selected={selectedDate}
                showOutsideDays={false}
                numberOfMonths={1}
                className="rounded-md border-0 text-sm"
                onSelect={(newDate) => {
                  onDateChange?.(newDate as Date)
                  if (newDate) {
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
