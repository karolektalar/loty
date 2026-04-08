import { useState, useRef, useEffect } from "react"
import { Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface TimePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"))
const minutes = ["00", "15", "30", "45"]

export function TimePicker({ value, onChange, placeholder = "Wybierz godzinę" }: TimePickerProps) {
  const [open, setOpen] = useState(false)
  const hourRef = useRef<HTMLDivElement>(null)
  const minuteRef = useRef<HTMLDivElement>(null)

  const [h, m] = value ? value.split(":") : ["", ""]

  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => {
      if (h && hourRef.current) {
        const el = hourRef.current.querySelector(`[data-value="${h}"]`)
        el?.scrollIntoView({ block: "center" })
      }
      if (m && minuteRef.current) {
        const rounded = minutes.reduce((prev, curr) =>
          Math.abs(Number(curr) - Number(m)) < Math.abs(Number(prev) - Number(m)) ? curr : prev
        )
        const el = minuteRef.current.querySelector(`[data-value="${rounded}"]`)
        el?.scrollIntoView({ block: "center" })
      }
    })
  }, [open, h, m])

  function select(hour: string, minute: string) {
    onChange(`${hour}:${minute}`)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full h-12 justify-start text-left font-normal px-3",
            !value && "text-muted-foreground"
          )}
        >
          <Clock className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          {value || placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-0" align="start">
        <div className="flex divide-x">
          <div ref={hourRef} className="flex-1 overflow-y-auto h-56 py-1">
            {hours.map((hour) => (
              <button
                key={hour}
                data-value={hour}
                onClick={() => select(hour, m || "00")}
                className={cn(
                  "w-full px-3 py-1.5 text-sm text-center transition-colors",
                  h === hour
                    ? "bg-primary text-primary-foreground font-medium"
                    : "hover:bg-accent"
                )}
              >
                {hour}
              </button>
            ))}
          </div>
          <div ref={minuteRef} className="flex-1 overflow-y-auto h-56 py-1">
            {minutes.map((minute) => (
              <button
                key={minute}
                data-value={minute}
                onClick={() => select(h || "00", minute)}
                className={cn(
                  "w-full px-3 py-1.5 text-sm text-center transition-colors",
                  m === minute
                    ? "bg-primary text-primary-foreground font-medium"
                    : "hover:bg-accent"
                )}
              >
                {minute}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
