import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", label, leftIcon, rightElement, error, id, ...props }, ref) => {
    return (
      <div className="input-group flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-bold tracking-wide text-content-secondary"
          >
            {label}
          </label>
        )}
        <div className="input-wrapper relative flex items-center w-full">
          {leftIcon && (
            <div className="field-icon absolute left-4 pointer-events-none flex items-center shrink-0 text-content-tertiary">
              {leftIcon}
            </div>
          )}
          <input
            type={type}
            id={id}
            ref={ref}
            className={cn(
              "w-full py-3.5 rounded-xl text-sm transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-primary/10 bg-input-bg border border-input-border text-input-text placeholder:text-input-placeholder",
              leftIcon ? "pl-11" : "pl-4",
              rightElement ? "pr-11" : "pr-4",
              error && "!border-accent-rose focus:!border-accent-rose focus:!ring-accent-rose/10",
              className
            )}
            placeholder={props.placeholder}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-4 flex items-center">
              {rightElement}
            </div>
          )}
        </div>
        {error && <span className="text-[11px] font-semibold text-accent-rose mt-0.5">{error}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
