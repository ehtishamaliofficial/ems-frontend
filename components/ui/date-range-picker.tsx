"use client";

import * as React from "react";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onRangeChange: (start: string, end: string) => void;
  disabled?: boolean;
  className?: string;
  isHalfDay?: boolean;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onRangeChange,
  disabled,
  className,
  isHalfDay,
}) => {
  const [open, setOpen] = React.useState(false);
  const [tempStart, setTempStart] = React.useState(startDate);
  const [tempEnd, setTempEnd] = React.useState(endDate);

  React.useEffect(() => {
    setTempStart(startDate);
    setTempEnd(endDate);
  }, [startDate, endDate]);

  const handleApply = () => {
    if (isHalfDay) {
      onRangeChange(tempStart, tempStart);
    } else {
      onRangeChange(tempStart, tempEnd || tempStart);
    }
    setOpen(false);
  };

  const formatDateDisplay = () => {
    if (!startDate) return "Select date range...";
    if (isHalfDay || startDate === endDate || !endDate) return startDate;
    return `${startDate}  ➔  ${endDate}`;
  };

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      <label className="text-xs font-bold text-content-secondary flex items-center justify-between">
        <span>{isHalfDay ? "Leave Date *" : "Leave Date Range *"}</span>
        <span className="text-[11px] font-normal text-content-tertiary">
          {isHalfDay ? "Single Day" : "Start ➔ End Date"}
        </span>
      </label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "flex h-12 w-full items-center justify-between rounded-xl border border-divider bg-input-bg px-4 py-3 text-xs font-bold text-content-primary shadow-xs transition-all hover:bg-surface-hover focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-left cursor-pointer",
              !startDate && "text-content-tertiary font-normal"
            )}
          >
            <div className="flex items-center gap-2.5">
              <CalendarIcon className="w-4 h-4 text-primary shrink-0" />
              <span>{formatDateDisplay()}</span>
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 uppercase">
              {isHalfDay ? "Half Day" : "Calendar Range"}
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-80 p-5 space-y-4" align="start">
          <div className="flex items-center justify-between border-b border-divider pb-2">
            <h4 className="text-xs font-extrabold text-content-primary uppercase tracking-wider">
              {isHalfDay ? "Select Date" : "Select Date Range"}
            </h4>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-content-tertiary hover:text-content-primary transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-content-tertiary block mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={tempStart}
                onChange={(e) => {
                  setTempStart(e.target.value);
                  if (isHalfDay || !tempEnd || new Date(e.target.value) > new Date(tempEnd)) {
                    setTempEnd(e.target.value);
                  }
                }}
                className="w-full p-2.5 rounded-xl border border-divider bg-surface-tertiary text-xs text-content-primary focus:outline-none focus:border-primary"
              />
            </div>

            {!isHalfDay && (
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-content-tertiary block mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={tempEnd}
                  min={tempStart}
                  onChange={(e) => setTempEnd(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-divider bg-surface-tertiary text-xs text-content-primary focus:outline-none focus:border-primary"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-divider">
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" size="sm" onClick={handleApply}>
              Apply Dates
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default DateRangePicker;
