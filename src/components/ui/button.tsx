import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonStyles = cva(
  "state-layer inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[background-color,color,box-shadow,transform] duration-200 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        filled: "bg-primary text-on-primary shadow-sm",
        tonal: "bg-container text-on-container",
        outline: "border border-outline text-fg",
        ghost: "text-fg",
        glass: "glass on-photo",
        danger: "bg-danger text-bg",
        dangerTonal: "bg-danger-container text-danger",
      },
      size: { sm: "h-9 px-4 text-sm", md: "h-12 px-6 text-[0.95rem]", lg: "h-14 px-8 text-base", icon: "size-11" },
    },
    defaultVariants: { variant: "filled", size: "md" },
  },
);

export type ButtonStyleProps = VariantProps<typeof buttonStyles> & { className?: string };

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleProps) {
  return <button type={type} className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
