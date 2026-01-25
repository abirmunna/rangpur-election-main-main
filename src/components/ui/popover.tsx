import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

interface PopoverContextType {
  open: boolean
  setOpen: (open: boolean) => void
}

const PopoverContext = React.createContext<PopoverContextType | undefined>(undefined)

const usePopover = () => {
  const context = React.useContext(PopoverContext)
  if (!context) {
    throw new Error("usePopover must be used within Popover")
  }
  return context
}

interface PopoverProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

const Popover = ({ open: controlledOpen, onOpenChange, children }: PopoverProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = (newOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(newOpen)
    }
    onOpenChange?.(newOpen)
  }

  return (
    <PopoverContext.Provider value={{ open, setOpen }}>
      <div className="relative w-full">
        {children}
      </div>
    </PopoverContext.Provider>
  )
}

const PopoverTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button"> & {
    asChild?: boolean
  }
>(({ asChild = false, onClick, ...props }, ref) => {
  const { setOpen, open } = usePopover()

  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      ref={ref}
      onClick={(e) => {
        setOpen(!open)
        onClick?.(e)
      }}
      {...props}
    />
  )
})
PopoverTrigger.displayName = "PopoverTrigger"

interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: "start" | "center" | "end"
  side?: "top" | "bottom" | "left" | "right"
  sideOffset?: number
}

const PopoverContent = React.forwardRef<
  HTMLDivElement,
  PopoverContentProps
>(
  (
    {
      className,
      align = "center",
      side = "bottom",
      sideOffset = 4,
      ...props
    },
    ref
  ) => {
    const { open, setOpen } = usePopover()

    if (!open) return null

    const alignClasses = {
      start: "left-0",
      center: "left-1/2 -translate-x-1/2",
      end: "right-0",
    }

    return (
      <>
        {/* Backdrop to close popover */}
        <div
          className="fixed inset-0 z-40"
          onClick={() => setOpen(false)}
        />
        <div
          ref={ref}
          className={cn(
            "absolute z-50 rounded-md border border-border bg-popover p-4 text-popover-foreground shadow-md",
            alignClasses[align],
            className
          )}
          style={{
            [side === "bottom" || side === "top" ? "top" : "left"]:
              side === "bottom" ? "100%" :
                side === "top" ? "auto" :
                  side === "right" ? "100%" : "auto",
            [side === "bottom" || side === "top" ? "marginTop" : "marginLeft"]:
              side === "bottom" ? `${sideOffset}px` :
                side === "right" ? `${sideOffset}px` :
                  "0",
            [side === "top" ? "bottom" : ""]: side === "top" ? "100%" : undefined,
            [side === "top" ? "marginBottom" : ""]: side === "top" ? `${sideOffset}px` : undefined,
          }}
          onClick={(e) => e.stopPropagation()}
          {...props}
        />
      </>
    )
  }
)
PopoverContent.displayName = "PopoverContent"

export { Popover, PopoverTrigger, PopoverContent }
