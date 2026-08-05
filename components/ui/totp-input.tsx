import React from "react";
import { cn } from "@/lib/utils";

export interface TotpInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  onComplete?: (code: string) => void;
  className?: string;
  size?: "md" | "lg";
}

export const TotpInput: React.FC<TotpInputProps> = ({
  value,
  onChange,
  onComplete,
  className,
  size = "lg",
}) => {
  const handleInput = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    const val = target.value;

    if (val && !/^\d$/.test(val)) {
      const updated = [...value];
      updated[index] = "";
      onChange(updated);
      target.value = "";
      return;
    }

    const updated = [...value];
    updated[index] = val;
    onChange(updated);

    if (val && index < 5) {
      const nextInput = document.getElementById(`totp-${index + 1}`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }

    if (updated.every((code) => code !== "") && onComplete) {
      onComplete(updated.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;

    if (e.key === "Backspace") {
      if (!target.value && index > 0) {
        const updated = [...value];
        updated[index - 1] = "";
        onChange(updated);
        const prevInput = document.getElementById(`totp-${index - 1}`) as HTMLInputElement;
        if (prevInput) {
          prevInput.focus();
        }
      } else {
        const updated = [...value];
        updated[index] = "";
        onChange(updated);
      }
    }
  };

  return (
    <div className={cn("totp-input-grid flex gap-2 justify-between max-w-[280px] mx-auto w-full", className)}>
      {value.map((digit, i) => (
        <input
          key={i}
          type="text"
          id={`totp-${i}`}
          maxLength={1}
          autoComplete="one-time-code"
          inputMode="numeric"
          pattern="[0-8]*"
          value={value[i] || ""}
          onChange={(e) => {
            const updated = [...value];
            updated[i] = e.target.value;
            onChange(updated);
          }}
          onKeyUp={(e) => handleInput(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className={cn(
            "totp-field flex-1 w-full max-w-12 aspect-square text-center font-bold rounded-lg border border-divider bg-input-bg text-content-primary focus:outline-none focus:border-primary focus:bg-surface-secondary focus:ring-4 focus:ring-primary/10 transition-all duration-200",
            size === "lg" ? "text-xl" : "text-lg"
          )}
        />
      ))}
    </div>
  );
};

export default TotpInput;
