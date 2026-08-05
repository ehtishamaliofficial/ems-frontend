import React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    return (
      <label className="checkbox-container flex items-center relative pl-7 cursor-pointer select-none text-xs text-content-secondary">
        <input
          type="checkbox"
          id={id}
          ref={ref}
          className={cn("absolute opacity-0 cursor-pointer h-0 w-0", className)}
          {...props}
        />
        <span className="checkmark absolute left-0 h-4.5 w-4.5 bg-surface-tertiary border border-divider rounded transition-all duration-200" />
        {label}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
export default Checkbox;
