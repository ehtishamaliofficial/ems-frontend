"use client";

import React, { useState } from "react";
import { DashboardResponse, ClockState } from "@/types/attendance";
import { AttendanceStatsCards } from "@/components/dashboard/attendance-stats-cards";
import { PunchClockWidget } from "@/components/dashboard/punch-clock-widget";
import { AttendanceMonthlyCalendar } from "@/components/dashboard/attendance-monthly-calendar";
import { LeaveSummaryWidget } from "@/components/dashboard/leave-summary-widget";
import { EmployeeInsightsWidget } from "@/components/dashboard/employee-insights-widget";
import {
  Calendar as CalendarIcon,
  RefreshCw,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardClientProps {
  initialData: DashboardResponse["data"];
  initialMonth: string;
}

export const DashboardClient: React.FC<DashboardClientProps> = ({
  initialData,
  initialMonth,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth);
  const [dashboardData, setDashboardData] = useState<DashboardResponse["data"]>(initialData);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const monthsList = [
    { value: "2026-07", label: "July 2026 (Current)" },
    { value: "2026-06", label: "June 2026" },
    { value: "2026-05", label: "May 2026" },
    { value: "2026-04", label: "April 2026" },
  ];

  const fetchMonthData = async (month: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/attendance/stats?month=${month}`);
      const json: DashboardResponse = await res.json();
      if (json.success) {
        setDashboardData(json.data);
      } else {
        setError(json.message || "Failed to fetch dashboard data");
      }
    } catch {
      setError("Error connecting to EMS API backend server");
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMonth = e.target.value;
    setSelectedMonth(newMonth);
    fetchMonthData(newMonth);
  };

  const handleRefresh = () => {
    fetchMonthData(selectedMonth);
  };

  const handleClockToggle = (newClockState: ClockState) => {
    setDashboardData((prev) => ({
      ...prev,
      clockState: newClockState,
    }));
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header Controls & Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/30">
              Enterprise Portal
            </span>
            <span className="text-xs text-content-tertiary font-medium">
              Employee ID: EMP-9042
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight mt-1 text-content-primary">
            Welcome back, Ehtisham Ali!
          </h1>
          <p className="text-xs mt-0.5 text-content-secondary">
            Senior Software Engineer &bull; Engineering & Infrastructure Department
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3">
          {/* Month Selector */}
          <div className="relative flex items-center">
            <CalendarIcon className="w-4 h-4 absolute left-3 text-primary pointer-events-none" />
            <select
              value={selectedMonth}
              onChange={handleMonthChange}
              className="pl-9 pr-8 py-2.5 text-xs font-bold rounded-2xl bg-surface-secondary border border-divider text-content-primary shadow-xs focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer appearance-none"
            >
              {monthsList.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => alert(`Attendance report for ${selectedMonth} downloaded successfully.`)}
            className="gap-1.5 hidden md:flex text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </Button>
        </div>
      </div>

      {/* Error View */}
      {error && (
        <div className="p-6 rounded-3xl bg-accent-rose-light border border-accent-rose/20 text-accent-rose text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Live Punch Clock Widget */}
      <PunchClockWidget
        clockState={dashboardData.clockState}
        onClockToggle={handleClockToggle}
      />

      {/* Key Metric Stats Cards */}
      <AttendanceStatsCards
        stats={dashboardData.stats}
        leaveOverview={dashboardData.leaveOverview}
      />

      {/* Core Grid Section: Monthly Attendance Calendar & Leave Entitlements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AttendanceMonthlyCalendar
            records={dashboardData.dailyRecords}
            monthName={dashboardData.stats.monthName}
          />
        </div>

        <div>
          <LeaveSummaryWidget overview={dashboardData.leaveOverview} />
        </div>
      </div>

      {/* Employee & Team Insights Section */}
      <EmployeeInsightsWidget
        teamOverview={dashboardData.teamOverview}
        birthdays={dashboardData.upcomingBirthdays}
        anniversaries={dashboardData.upcomingAnniversaries}
        holidays={dashboardData.upcomingHolidays}
        announcements={dashboardData.announcements}
      />
    </div>
  );
};

export default DashboardClient;
