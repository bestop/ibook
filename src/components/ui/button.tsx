import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-[#6B8DAB] text-white rounded-2xl font-bold shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7] active:translate-y-[4px] active:shadow-[0_0_0_0_#3A5266]",
        destructive:
          "bg-[#D07566] text-white rounded-2xl font-bold shadow-[0_4px_0_0_#B75E50] hover:bg-[#DE8E80] active:translate-y-[4px] active:shadow-[0_0_0_0_#B75E50] focus-visible:ring-[#D07566]/20",
        outline:
          "border-2 border-[#EDE4D3] bg-white text-[#567794] rounded-2xl font-bold shadow-[0_4px_0_0_#EDE4D3] hover:bg-[#FDFBF6] hover:border-[#CCDDEA] active:translate-y-[4px] active:shadow-[0_0_0_0_#EDE4D3]",
        secondary:
          "bg-[#F7F2E7] text-[#4A443B] rounded-2xl font-bold shadow-[0_4px_0_0_#EDE4D3] hover:bg-[#F3EAD7] active:translate-y-[4px] active:shadow-[0_0_0_0_#EDE4D3]",
        ghost:
          "hover:bg-[#F7F2E7] hover:text-[#4A443B] rounded-2xl",
        link: "text-[#567794] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
