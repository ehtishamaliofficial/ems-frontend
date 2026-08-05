import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center font-bold tracking-wider rounded transition-all duration-200",
  {
    variants: {
      variant: {
        step: "text-[10px] py-1 px-2.5 bg-primary/8 text-primary",
        emerald: "bg-accent-emerald-light text-accent-emerald border border-accent-emerald/20 text-xs py-1 px-2.5",
        amber: "bg-accent-amber-light text-amber-800 dark:text-amber-300 border border-accent-amber/20 text-xs py-1 px-2.5",
        rose: "bg-accent-rose-light text-rose-800 dark:text-rose-300 border border-accent-rose/20 text-xs py-1 px-2.5",
      },
    },
    defaultVariants: {
      variant: "step",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge: React.FC<BadgeProps> = ({ className, variant, children, ...props }) => {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props}>
      {children}
    </span>
  );
};

export default Badge;
