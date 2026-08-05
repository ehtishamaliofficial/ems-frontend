"use client";

import React, { useState, useEffect } from "react";
import { ClockState } from "@/types/attendance";
import { LogIn, LogOut, MapPin, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PunchClockWidgetProps {
  clockState: ClockState;
  onClockToggle?: (newClockState: ClockState) => void;
}

export const PunchClockWidget: React.FC<PunchClockWidgetProps> = ({
  clockState: initialClockState,
  onClockToggle,
}) => {
  const [clockState, setClockState] = useState<ClockState>(initialClockState);
  const [prevInitial, setPrevInitial] = useState<ClockState>(initialClockState);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDateStr, setCurrentDateStr] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  if (prevInitial !== initialClockState) {
    setPrevInitial(initialClockState);
    setClockState(initialClockState);
  }

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setCurrentDateStr(
        now.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handlePunchToggle = async () => {
    setLoading(true);
    setMessage(null);
    const targetAction = clockState.isPunchedIn ? "punch-out" : "punch-in";

    try {
      const res = await fetch("/api/v1/attendance/clock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: targetAction, location: clockState.location }),
      });
      const data = await res.json();
      if (data.success) {
        setClockState(data.data);
        setMessage(data.message);
        if (onClockToggle) {
          onClockToggle(data.data);
        }
      } else {
        setMessage(data.message || "Failed to toggle clock state");
      }
    } catch {
      setMessage("Error communicating with biometric server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="p-6 sm:p-7 rounded-3xl shadow-md relative overflow-hidden border border-divider flex flex-col justify-between transition-all bg-surface-secondary"
    >
      {/* Background Ambient Glow */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-cyan/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-brand-teal/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Biometric Sync Active
            </span>
            <span className="text-xs font-semibold text-content-tertiary">
              {currentDateStr}
            </span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight flex items-center gap-2 text-content-primary">
            <span>{currentTime || "09:00:00 AM"}</span>
          </h3>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handlePunchToggle}
            isLoading={loading}
            className={`px-6 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all duration-300 ${
              clockState.isPunchedIn
                ? "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/20"
                : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20"
            }`}
          >
            {clockState.isPunchedIn ? (
              <>
                <LogOut className="w-4 h-4" />
                <span>Clock Out</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Clock In</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Status Banner */}
      {message && (
        <div className="mt-4 p-3 rounded-2xl bg-primary/15 border border-primary/30 text-xs text-primary flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-4 h-4 text-accent-emerald shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Footer Metrics */}
      <div className="relative z-10 mt-6 pt-5 border-t border-divider grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-content-tertiary text-[11px] font-bold block">Current Status</span>
          <span className={`font-black mt-0.5 inline-flex items-center gap-1.5 ${
            clockState.isPunchedIn ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              clockState.isPunchedIn ? "bg-accent-emerald animate-pulse" : "bg-accent-amber"
            }`} />
            {clockState.isPunchedIn ? "Punched In" : "Punched Out"}
          </span>
        </div>

        <div>
          <span className="text-content-tertiary text-[11px] font-bold block">Check-In Time</span>
          <span className="font-black mt-0.5 block text-content-primary">
            {clockState.checkInTime || "--:--"}
          </span>
        </div>

        <div>
          <span className="text-content-tertiary text-[11px] font-bold block">Hours Logged Today</span>
          <span className="font-black text-primary mt-0.5 block">
            {clockState.hoursLoggedToday} hrs
          </span>
        </div>

        <div>
          <span className="text-content-tertiary text-[11px] font-bold block flex items-center gap-1">
            <MapPin className="w-3 h-3 text-content-tertiary" /> Location
          </span>
          <span className="font-bold truncate mt-0.5 block text-[11px] text-content-secondary">
            {clockState.location}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PunchClockWidget;
