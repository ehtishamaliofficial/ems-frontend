import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none active:translate-y-0 group",
  {
    variants: {
      variant: {
        gradient:
          "border-0 bg-gradient-to-r from-brand-cyan to-brand-teal text-white shadow-[0_4px_15px_rgba(14,165,233,0.2)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(14,165,233,0.3)] focus:ring-brand-cyan/20",
        primary:
          "bg-primary text-white hover:bg-primary-hover shadow-[0_4px_14px_rgba(14,165,233,0.25)] hover:-translate-y-0.5 focus:ring-primary/20",
        secondary:
          "border shadow-xs focus:ring-primary/10 bg-surface-secondary border-divider text-content-primary hover:bg-surface-hover",
        outline:
          "bg-transparent border border-divider text-content-secondary hover:bg-surface-hover hover:text-content-primary focus:ring-primary/10",
        ghost:
          "bg-transparent text-content-secondary hover:bg-surface-tertiary hover:text-content-primary focus:ring-primary/10",
        destructive:
          "bg-accent-rose text-white hover:bg-red-600 shadow-xs focus:ring-accent-rose/20",
      },
      size: {
        sm: "px-3 py-2 text-xs rounded-lg",
        md: "p-3.5 text-sm rounded-xl",
        lg: "px-6 py-4 text-base rounded-xl",
        icon: "h-9 w-9 p-0 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "gradient",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading = false, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || isLoading}
        ref={ref}
        {...props}
      >
        {isLoading ? (
          <>
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
            <span>Processing...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
