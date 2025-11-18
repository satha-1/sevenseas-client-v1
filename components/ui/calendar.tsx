"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import {
  getDay,
  isToday,
  isSameDay,
  addMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isAfter,
  isBefore,
  startOfDay,
  setYear,
} from "date-fns"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type DateRange = {
  from?: Date
  to?: Date
}

export type CalendarProps = {
  selected?: Date | DateRange
  onSelect?: (date: Date | DateRange) => void
  mode?: "single" | "range"
  showOutsideDays?: boolean
  numberOfMonths?: number
  defaultMonth?: Date
  monthNames?: string[]
  dayNames?: string[]
  className?: string
  disabled?: Date[] | ((date: Date) => boolean)
  minDate?: Date
  maxDate?: Date
}

function Calendar({
  selected,
  onSelect,
  mode = "single",
  numberOfMonths = 1,
  defaultMonth,
  monthNames,
  dayNames,
  className,
  disabled,
  minDate,
  maxDate,
}: CalendarProps) {
  const getInitialMonth = () => {
    if (defaultMonth) return defaultMonth
    if (mode === "single" && selected) return selected as Date
    if (mode === "range" && (selected as DateRange)?.from) return (selected as DateRange).from!
    return new Date()
  }

  const [currentMonth, setCurrentMonth] = React.useState<Date>(getInitialMonth())
  const [hoveredDate, setHoveredDate] = React.useState<Date | null>(null)
  const [isYearPickerOpen, setIsYearPickerOpen] = React.useState(false)
  const [yearPickerPageStartYear, setYearPickerPageStartYear] = React.useState(() => {
    const initialYear = getInitialMonth().getFullYear()
    return initialYear - (initialYear % 12)
  })

  const handleMonthChange = (amount: number) => {
    setCurrentMonth((prev) => addMonths(prev, amount))
  }

  const handleYearChange = (amount: number) => {
    setCurrentMonth((prev) => addMonths(prev, amount * 12))
  }


  const handleYearTextClick = () => {
    const currentCalendarYear = currentMonth.getFullYear()
    setYearPickerPageStartYear(currentCalendarYear - (currentCalendarYear % 12))
    setIsYearPickerOpen(!isYearPickerOpen)
  }

  const handleSelectYearFromPicker = (year: number) => {
    setCurrentMonth((prev) => setYear(prev, year))
    setIsYearPickerOpen(false)
  }

  const defaultDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const daysToDisplay = dayNames || defaultDays
  const defaultMonths = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]
  const monthsToDisplayInPicker = monthNames || defaultMonths

  const isDateDisabled = React.useCallback(
    (date: Date): boolean => {
      const day = startOfDay(date)
      if (minDate && isBefore(day, startOfDay(minDate))) return true
      if (maxDate && isAfter(day, startOfDay(maxDate))) return true

      if (disabled) {
        if (Array.isArray(disabled)) {
          return disabled.some((disabledDate) => isSameDay(day, disabledDate))
        }
        if (typeof disabled === "function") {
          return disabled(day)
        }
      }
      return false
    },
    [disabled, minDate, maxDate],
  )

  const handleDateSelect = React.useCallback(
    (date: Date) => {
      if (isDateDisabled(date)) return

      if (onSelect) {
        if (mode === "single") {
          onSelect(date)
        } else if (mode === "range") {
          const range = (selected as DateRange) || {}
          if (!range.from || (range.from && range.to)) {
            onSelect({ from: date, to: undefined })
          } else if (!range.to && isAfter(date, range.from)) {
            onSelect({ from: range.from, to: date })
          } else {
            onSelect({ from: date, to: undefined })
          }
        }
      }
    },
    [onSelect, mode, selected, isDateDisabled],
  )

  const renderMonthGrid = (monthDate: Date) => {
    const monthStart = startOfMonth(monthDate)
    const daysInCurrentMonth = eachDayOfInterval({ start: monthStart, end: endOfMonth(monthDate) })
    const firstDayOfMonthWeekday = getDay(monthStart)
    const dayCells = []

    for (let i = 0; i < firstDayOfMonthWeekday; i++) {
      dayCells.push(<div key={`empty-start-${monthDate.getMonth()}-${i}`} className="h-10 w-full" />)
    }

    daysInCurrentMonth.forEach((date) => {
      const isDisabled = isDateDisabled(date)
      const isCurrentDay = isToday(date)
      let isSelected = false
      let isRangeStart = false
      let isRangeEnd = false
      let isInRange = false
      let isPreviewing = false

      if (mode === "single" && selected) {
        isSelected = isSameDay(date, selected as Date)
      } else if (mode === "range" && selected) {
        const range = selected as DateRange
        isRangeStart = !!range.from && isSameDay(date, range.from)
        isRangeEnd = !!range.to && isSameDay(date, range.to)
        isSelected = isRangeStart || isRangeEnd
        isInRange = !!range.from && !!range.to && isAfter(date, range.from) && isBefore(date, range.to)

        if (range.from && !range.to && hoveredDate && !isSameDay(range.from, hoveredDate)) {
          const [startRange, endRange] = isAfter(hoveredDate, range.from)
            ? [range.from, hoveredDate]
            : [hoveredDate, range.from]
          isPreviewing = isAfter(date, startRange) && isBefore(date, endRange)
        }
      }

      dayCells.push(
        <div
          key={date.toString()}
          className={cn(
            "relative flex items-center justify-center",
            (isInRange || isPreviewing) && "bg-accent",
            isRangeStart && !isRangeEnd && "rounded-l-full",
            isRangeEnd && !isRangeStart && "rounded-r-full",
            isRangeStart && isRangeEnd && "rounded-full",
            isInRange && !isRangeStart && !isRangeEnd && "bg-accent",
          )}
        >
          <Button
            variant="ghost"
            className={cn(
              "h-10 w-full p-0 font-normal",
              "hover:bg-accent hover:text-accent-foreground",
              isCurrentDay && !isSelected && "bg-accent text-accent-foreground",
              isSelected && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              isInRange && !isSelected && "rounded-none text-accent-foreground",
              isPreviewing && !isSelected && "rounded-none text-accent-foreground",
              isDisabled && "text-muted-foreground opacity-50 cursor-not-allowed hover:bg-transparent",
            )}
            onClick={() => handleDateSelect(date)}
            onMouseEnter={() => setHoveredDate(date)}
            onMouseLeave={() => setHoveredDate(null)}
            disabled={isDisabled}
          >
            {date.getDate()}
          </Button>
        </div>,
      )
    })

    const totalCellsRendered = firstDayOfMonthWeekday + daysInCurrentMonth.length
    const remainingCellsToFill6Weeks = Math.max(0, 6 * 7 - totalCellsRendered)
    for (let i = 0; i < remainingCellsToFill6Weeks; i++) {
      dayCells.push(<div key={`empty-end-${monthDate.getMonth()}-${i}`} className="h-10 w-full" />)
    }

    return (
      <div key={monthDate.toString()} className="space-y-4">
        {numberOfMonths > 1 && !isYearPickerOpen && (
          <div className="relative flex items-center justify-center py-2">
            <h2 className="text-lg font-semibold" aria-live="polite">
              {monthsToDisplayInPicker[monthDate.getMonth()]} {monthDate.getFullYear()}
            </h2>
          </div>
        )}
        <div className="grid grid-cols-7 gap-1">
          {daysToDisplay.map((day, i) => (
            <div key={i} className="text-center text-sm font-medium text-muted-foreground">
              {day.slice(0, 3)}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 animate-calendar-fade-in">{dayCells}</div>
      </div>
    )
  }

  const renderYearPicker = () => {
    const yearsInGrid = Array.from({ length: 12 }, (_, i) => yearPickerPageStartYear + i)
    const currentSelectedYear = currentMonth.getFullYear()

    return (
      <div className="p-4 animate-calendar-fade-in">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {yearsInGrid.map((year) => {
            const isDisabledByDateLimits =
              (minDate && year < minDate.getFullYear()) || (maxDate && year > maxDate.getFullYear())

            return (
              <Button
                key={year}
                variant={year === currentSelectedYear ? "default" : "ghost"}
                onClick={() => handleSelectYearFromPicker(year)}
                disabled={isDisabledByDateLimits}
                className="w-full"
              >
                {year}
              </Button>
            )
          })}
        </div>
      </div>
    )
  }

  const monthsToRender = React.useMemo(() => {
    return Array.from({ length: numberOfMonths }, (_, i) => addMonths(currentMonth, i))
  }, [currentMonth, numberOfMonths])

  const prevButtonHandler = isYearPickerOpen
    ? () => setYearPickerPageStartYear((prev) => prev - 12)
    : () => handleMonthChange(-1)
  const nextButtonHandler = isYearPickerOpen
    ? () => setYearPickerPageStartYear((prev) => prev + 12)
    : () => handleMonthChange(1)
  const prevBigButtonHandler = isYearPickerOpen
    ? () => setYearPickerPageStartYear((prev) => prev - 120)
    : () => handleYearChange(-1)
  const nextBigButtonHandler = isYearPickerOpen
    ? () => setYearPickerPageStartYear((prev) => prev + 120)
    : () => handleYearChange(1)

  const prevLabel = isYearPickerOpen ? "Previous 12 years" : "Previous month"
  const nextLabel = isYearPickerOpen ? "Next 12 years" : "Next month"
  const prevBigLabel = isYearPickerOpen ? "Previous 120 years" : "Previous year"
  const nextBigLabel = isYearPickerOpen ? "Next 120 years" : "Next year"

  return (
    <div className={cn("p-4 w-full", className)}>
      <div className="mb-4 flex items-center justify-between">
        {" "}
        {/* Key change: justify-between */}
        <div className="flex items-center gap-1">
          {" "}
          {/* Left navigation group */}
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={prevBigButtonHandler}
            aria-label={prevBigLabel}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={prevButtonHandler} aria-label={prevLabel}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
        <div className="px-1 text-center">
          {" "}
          {/* Central title area - no flex-grow */}
          {isYearPickerOpen ? (
            <div className="text-lg font-semibold h-8 flex items-center justify-center">
              {yearPickerPageStartYear} - {yearPickerPageStartYear + 11}
            </div>
          ) : numberOfMonths === 1 ? (
            <h2 className="text-lg font-semibold h-8 flex items-center justify-center" aria-live="polite">
              {monthsToDisplayInPicker[currentMonth.getMonth()]}{" "}
              <Button variant="link" onClick={handleYearTextClick} className="p-0 text-lg font-semibold align-baseline">
                {currentMonth.getFullYear()}
              </Button>
            </h2>
          ) : (
            // For multi-month view, this central area in the main header is intentionally minimal
            // as each month grid below will display its own title.
            // A fixed height div ensures vertical alignment consistency.
            <div className="h-8" />
          )}
        </div>
        <div className="flex items-center gap-1">
          {" "}
          {/* Right navigation group */}
         
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={nextButtonHandler} aria-label={nextLabel}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={nextBigButtonHandler}
            aria-label={nextBigLabel}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isYearPickerOpen ? (
        renderYearPicker()
      ) : (
        <div className={cn("grid gap-x-8 gap-y-4", numberOfMonths > 1 && "grid-cols-1 sm:grid-cols-2")}>
          {monthsToRender.map((monthDate) => renderMonthGrid(monthDate))}
        </div>
      )}
    </div>
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
