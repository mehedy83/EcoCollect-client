import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-emerald-700 dark:hover:bg-emerald-400",
        destructive: "bg-red-700 text-white shadow hover:bg-red-800",
        outline: "border border-border bg-card hover:bg-muted text-foreground",
        secondary: "bg-muted text-foreground hover:bg-emerald-200 dark:hover:bg-emerald-900",
        ghost: "hover:bg-muted text-foreground",
        dark: "bg-emerald-950 text-emerald-50 hover:bg-emerald-900",
        gold: "bg-gradient-to-r from-lime-400 to-emerald-500 text-emerald-950 shadow hover:from-lime-500 hover:to-emerald-600",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Button({ className, variant, size, type = "button", ...props }) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
export { buttonVariants };
