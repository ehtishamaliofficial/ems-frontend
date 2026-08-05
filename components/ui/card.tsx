import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  maxWidth?: "sm" | "md" | "lg" | "xl" | "3xl" | "full";
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, maxWidth = "md", children, ...props }, ref) => {
    const maxWidthClasses = {
      sm: "max-w-sm",
      md: "max-w-md",
      lg: "max-w-lg",
      xl: "max-w-xl",
      "3xl": "max-w-3xl",
      full: "max-w-full",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "w-full bg-surface-elevated backdrop-blur-xl border border-divider-subtle text-content-primary shadow-md rounded-3xl p-6 sm:p-8 transition-all duration-200 flex flex-col",
          maxWidthClasses[maxWidth],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export const CardHeader = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("pane-header mb-6", className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h2
    className={cn("text-2xl font-extrabold tracking-tight mb-1 text-content-primary", className)}
    {...props}
  >
    {children}
  </h2>
);

export const CardDescription = ({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn("text-sm text-content-secondary", className)}
    {...props}
  >
    {children}
  </p>
);

export default Card;
