"use client";

import React, { useState } from "react";
import { AttendanceRecord, AttendanceStatus } from "@/types/attendance";
import {
  Calendar,
  Globe,
  MapPin,
  X,
  Filter,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AttendanceMonthlyCalendarProps {
  records: AttendanceRecord[];
  monthName: string;
}

export const AttendanceMonthlyCalendar: React.FC<AttendanceMonthlyCalendarProps> = ({
  records,
  monthName,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedDay, setSelectedDay] = useState<AttendanceRecord | null>(null);

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case "PRESENT":
        return <Badge variant="emerald" className="text-[10px] px-2 py-0.5 font-bold">Present</Badge>;
      case "LATE":
        return <Badge variant="amber" className="text-[10px] px-2 py-0.5 font-bold">Late</Badge>;
      case "EARLY_LEAVE":
        return <Badge variant="amber" className="text-[10px] px-2 py-0.5 font-bold">Early Exit</Badge>;
      case "ON_LEAVE":
        return <span className="bg-primary/15 text-primary border border-primary/30 text-[10px] font-extrabold px-2 py-0.5 rounded-full">Leave</span>;
      case "ABSENT":
        return <Badge variant="rose" className="text-[10px] px-2 py-0.5 font-bold">Absent</Badge>;
      case "HOLIDAY":
        return <span className="bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-[10px] font-extrabold px-2 py-0.5 rounded-full">Holiday</span>;
      case "WEEKEND":
        return <span className="bg-surface-inset text-content-secondary text-[10px] font-bold px-2 py-0.5 rounded-full">Off</span>;
      default:
        return null;
    }
  };

  const getStatusCardBg = (status: AttendanceStatus) => {
    switch (status) {
      case "PRESENT":
        return "border-accent-emerald/40 hover:border-accent-emerald bg-surface-secondary shadow-xs";
      case "LATE":
      case "EARLY_LEAVE":
        return "border-accent-amber/40 hover:border-accent-amber bg-surface-secondary shadow-xs";
      case "ON_LEAVE":
        return "border-primary/40 hover:border-primary bg-surface-secondary shadow-xs";
      case "ABSENT":
        return "border-accent-rose/40 hover:border-accent-rose bg-surface-secondary shadow-xs";
      case "HOLIDAY":
        return "border-purple-500/40 hover:border-purple-500 bg-surface-secondary shadow-xs";
      case "WEEKEND":
        return "border-divider-subtle bg-surface-inset opacity-75";
      default:
        return "border-divider bg-surface-secondary";
    }
  };

  const filteredRecords = records.filter((rec) => {
    if (filterStatus === "ALL") return true;
    if (filterStatus === "PRESENT") return rec.status === "PRESENT" || rec.status === "LATE" || rec.status === "EARLY_LEAVE";
    if (filterStatus === "LATE") return rec.status === "LATE" || rec.status === "EARLY_LEAVE";
    if (filterStatus === "LEAVE") return rec.status === "ON_LEAVE";
    if (filterStatus === "HOLIDAY") return rec.status === "HOLIDAY" || rec.status === "WEEKEND";
    return true;
  });

  return (
    <Card maxWidth="full" className="p-6 sm:p-7">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2 text-content-primary">
            <Calendar className="w-5 h-5 text-primary" />
            <span>Monthly Attendance Log & Calendar</span>
          </h2>
          <p className="text-xs mt-1 text-content-secondary">
            Showing daily punch-in, punch-out times, and attendance status for {monthName}.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar">
          <Filter className="w-3.5 h-3.5 text-content-tertiary shrink-0 mr-1" />
          {[
            { id: "ALL", label: "All Days" },
            { id: "PRESENT", label: "Present" },
            { id: "LATE", label: "Late / Early" },
            { id: "LEAVE", label: "On Leave" },
            { id: "HOLIDAY", label: "Holidays / Off" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                filterStatus === tab.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface-inset text-content-secondary hover:bg-surface-hover"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
        {filteredRecords.map((rec) => {
          const dayNum = parseInt(rec.date.split("-")[2], 10);

          return (
            <div
              key={rec.id}
              onClick={() => setSelectedDay(rec)}
              className={`p-3 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between h-32 relative group ${getStatusCardBg(
                rec.status
              )}`}
            >
              {/* Top Row: Day Name & Number */}
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase text-content-tertiary">
                  {rec.dayName}
                </span>
                <span className="text-sm font-black text-content-primary">
                  {dayNum}
                </span>
              </div>

              {/* Middle Row: Times or Status */}
              <div className="my-1">
                {rec.checkIn ? (
                  <div className="space-y-0.5 text-[11px]">
                    <div className="flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                      <span>In:</span>
                      <span>{rec.checkIn}</span>
                    </div>
                    {rec.checkOut && (
                      <div className="flex items-center gap-1 font-bold text-content-primary">
                        <span>Out:</span>
                        <span>{rec.checkOut}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] font-semibold text-content-tertiary italic">
                    {rec.status === "WEEKEND" ? "Off Day" : rec.notes || "No Punch Log"}
                  </div>
                )}
              </div>

              {/* Bottom Row: Status Badge & Work Hours */}
              <div className="flex items-center justify-between pt-1 border-t border-divider-subtle">
                {getStatusBadge(rec.status)}
                {rec.workHours > 0 && (
                  <span className="text-[10px] font-extrabold text-content-tertiary">
                    {rec.workHours}h
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Day Details Modal */}
      {selectedDay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-overlay"
          style={{ backdropFilter: "blur(4px)" }}
        >
          <div
            className="w-full max-w-md rounded-3xl p-6 shadow-2xl relative border border-divider bg-surface-secondary text-content-primary animate-fade-in"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-divider">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-primary">
                  Daily Attendance Specification
                </span>
                <h3 className="text-xl font-black tracking-tight mt-0.5 text-content-primary">
                  {selectedDay.dayName}, {selectedDay.date}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="p-2 rounded-xl bg-surface-tertiary text-content-tertiary hover:text-content-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="py-5 space-y-4 text-xs">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-inset border border-divider-subtle">
                <span className="font-bold text-content-secondary">Status:</span>
                <div>{getStatusBadge(selectedDay.status)}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-surface-inset border border-divider-subtle">
                  <span className="text-content-tertiary text-[11px] font-bold block">Punch In Time</span>
                  <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 mt-1 block">
                    {selectedDay.checkIn || "N/A"}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-surface-inset border border-divider-subtle">
                  <span className="text-content-tertiary text-[11px] font-bold block">Punch Out Time</span>
                  <span className="text-sm font-black text-primary mt-1 block">
                    {selectedDay.checkOut || "N/A"}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-surface-inset border border-divider-subtle space-y-2">
                <div className="flex justify-between">
                  <span className="text-content-tertiary font-bold">Net Work Duration:</span>
                  <span className="font-black text-content-primary">{selectedDay.workHours} Hours</span>
                </div>
                {selectedDay.location && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-content-tertiary font-bold flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-primary" /> Location:
                    </span>
                    <span className="font-bold text-content-primary">{selectedDay.location}</span>
                  </div>
                )}
                {selectedDay.ipAddress && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-content-tertiary font-bold flex items-center gap-1">
                      <Globe className="w-3 h-3 text-primary" /> Verified IP:
                    </span>
                    <span className="font-mono font-bold text-content-secondary">{selectedDay.ipAddress}</span>
                  </div>
                )}
              </div>

              {selectedDay.notes && (
                <div className="p-3.5 rounded-2xl bg-accent-amber-light border border-accent-amber/30 text-amber-950 dark:text-amber-200">
                  <span className="font-black block mb-1">Remarks & Notes:</span>
                  <p className="text-[11px] leading-relaxed">{selectedDay.notes}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-divider flex justify-end">
              <button
                onClick={() => setSelectedDay(null)}
                className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-hover transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default AttendanceMonthlyCalendar;
