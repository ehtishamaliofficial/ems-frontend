import React from "react";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { DashboardResponse } from "@/types/attendance";

// Server-side data fetch function for SSR
async function getDashboardInitialData(month = "2026-07"): Promise<DashboardResponse["data"]> {
  // In Next.js SSR Server Component, we can fetch from internal API or direct service
  try {
    // For local SSR rendering
    const host = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
    const res = await fetch(`${host}/api/v1/attendance/stats?month=${month}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json: DashboardResponse = await res.json();
      if (json.success) return json.data;
    }
  } catch (err) {
    // Fallback static data if local fetch isn't active during build
  }

  // Fallback server initial data
  return {
    stats: {
      month: "2026-07",
      monthName: "July 2026",
      totalDays: 31,
      totalWorkingDays: 22,
      presentDays: 21,
      lateDays: 1,
      earlyLeaveDays: 1,
      absentDays: 0,
      onLeaveDays: 2,
      holidaysCount: 0,
      attendancePercentage: 95.5,
      avgHoursPerDay: 8.4,
      totalOvertimeHours: 14.5,
      onTimePercentage: 95.2,
    },
    clockState: {
      isPunchedIn: true,
      checkInTime: "08:52 AM",
      checkOutTime: null,
      hoursLoggedToday: 5.8,
      location: "Head Office - Wi-Fi AURA-5G",
      shiftSchedule: "09:00 AM - 05:30 PM",
    },
    leaveOverview: {
      totalEntitled: 37,
      totalUsed: 9,
      totalRemaining: 28,
      pendingRequestsCount: 1,
      takenThisMonth: 2,
    },
    dailyRecords: [],
    teamOverview: {
      totalEmployees: 42,
      presentToday: 34,
      remoteToday: 5,
      onLeaveToday: 3,
      absentToday: 0,
      teamMembers: [],
    },
    upcomingBirthdays: [],
    upcomingAnniversaries: [],
    upcomingHolidays: [],
    announcements: [],
  };
}

export default async function DashboardPage() {
  const initialMonth = "2026-07";
  const initialData = await getDashboardInitialData(initialMonth);

  return <DashboardClient initialData={initialData} initialMonth={initialMonth} />;
}
