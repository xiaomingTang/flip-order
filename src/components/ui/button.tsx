import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";

import { cn } from "src/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full border border-transparent text-sm font-medium whitespace-nowrap transition-all duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-[rgba(201,92,43,0.18)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[#c95c2b] text-white shadow-[0_12px_24px_rgba(201,92,43,0.22)] hover:brightness-105",
        outline:
          "border-stone-900/10 bg-white/80 text-stone-900 shadow-[0_10px_24px_rgba(76,40,10,0.08)] hover:bg-white",
        secondary:
          "bg-stone-900 text-stone-50 shadow-[0_12px_24px_rgba(24,24,23,0.16)] hover:bg-stone-800",
        ghost: "text-stone-700 hover:bg-stone-900/6 hover:text-stone-900",
        destructive:
          "border-amber-900/10 bg-amber-50 text-amber-900 hover:bg-amber-100",
        chip: "bg-white/70 text-stone-700 shadow-[0_8px_18px_rgba(76,40,10,0.05)] hover:bg-white",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 gap-2 px-5 py-3",
        xs: "h-8 gap-1.5 px-3 text-xs",
        sm: "h-9 gap-1.5 px-4 text-sm",
        lg: "h-12 gap-2 px-6 py-3.5 text-sm font-semibold",
        icon: "size-10",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
