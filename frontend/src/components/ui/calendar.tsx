import { DayPicker } from "react-day-picker"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({ className, classNames, ...props }: CalendarProps) {
  return (
    <DayPicker
      className={cn("p-3 relative", className)}
      classNames={{
        months: "flex flex-col",
        month: "space-y-4",
        month_caption: "flex justify-center items-center h-9",
        caption_label: "text-sm font-medium capitalize",
        nav: "absolute top-3 left-3 right-3 flex items-center justify-between h-9",
        button_previous: cn(
          "inline-flex items-center justify-center h-7 w-7 rounded-md",
          "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
          "transition-colors disabled:opacity-50"
        ),
        button_next: cn(
          "inline-flex items-center justify-center h-7 w-7 rounded-md",
          "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
          "transition-colors disabled:opacity-50"
        ),
        month_grid: "w-full border-collapse space-y-1",
        weekdays: "flex",
        weekday: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        week: "flex w-full mt-2",
        day: cn(
          "h-9 w-9 text-center text-sm relative",
          "[&:has([aria-selected].rdp-day_button)]:bg-accent",
          "first:[&:has([aria-selected])]:rounded-l-md",
          "last:[&:has([aria-selected])]:rounded-r-md"
        ),
        day_button: cn(
          "inline-flex items-center justify-center h-9 w-9 rounded-md p-0",
          "font-normal transition-colors",
          "hover:bg-accent hover:text-accent-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "aria-selected:opacity-100"
        ),
        selected: cn(
          "[&>.rdp-day_button]:bg-primary [&>.rdp-day_button]:text-primary-foreground",
          "[&>.rdp-day_button]:hover:bg-primary [&>.rdp-day_button]:hover:text-primary-foreground",
          "[&>.rdp-day_button]:focus:bg-primary [&>.rdp-day_button]:focus:text-primary-foreground"
        ),
        today: "[&>.rdp-day_button]:bg-accent [&>.rdp-day_button]:text-accent-foreground",
        outside: "text-muted-foreground/50",
        disabled: "text-muted-foreground/30",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      showOutsideDays
      {...props}
    />
  )
}

export { Calendar }
export type { CalendarProps }
