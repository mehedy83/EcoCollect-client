import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
  {
    variants: {
      variant: {
        default: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
        premium: "bg-gradient-to-r from-lime-400 to-emerald-500 text-emerald-950 shadow",
        success: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
        warning: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
        destructive: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
        muted: "bg-muted text-muted-foreground",
        info: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100",
        violet: "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-100",
        dark: "bg-emerald-950 text-emerald-50",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
export { badgeVariants };
