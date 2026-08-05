import { NextRequest, NextResponse } from "next/server";
import {
  AttendanceRecord,
  MonthlyAttendanceStats,
  ClockState,
  LeaveOverview,
  TeamOverviewStats,
  BirthdayItem,
  AnniversaryItem,
  UpcomingHoliday,
  AnnouncementItem,
} from "@/types/attendance";

// Mock helper to generate realistic monthly attendance data based on YYYY-MM
function generateMonthlyData(monthParam?: string) {
  const selectedMonth = monthParam || "2026-07";
  const [yearStr, monthStr] = selectedMonth.split("-");
  const year = parseInt(yearStr, 10) || 2026;
  const monthIdx = (parseInt(monthStr, 10) || 7) - 1;

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const monthName = `${monthNames[monthIdx]} ${year}`;

  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const dailyRecords: AttendanceRecord[] = [];

  let totalWorkingDays = 0;
  let presentDays = 0;
  let lateDays = 0;
  let earlyLeaveDays = 0;
  const absentDays = 0;
  let onLeaveDays = 0;
  let holidaysCount = 0;
  let totalHours = 0;

  const dayNamesShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, monthIdx, d);
    const dayOfWeek = dateObj.getDay();
    const dayName = dayNamesShort[dayOfWeek];
    const dateStr = `${year}-${String(monthIdx + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (isWeekend) {
      dailyRecords.push({
        id: d,
        date: dateStr,
        dayName,
        checkIn: null,
        checkOut: null,
        workHours: 0,
        status: "WEEKEND",
        notes: "Weekly Off",
      });
      continue;
    }

    // Specific Company Holiday example
    if (d === 14 && monthIdx === 7) { // Aug 14
      holidaysCount++;
      dailyRecords.push({
        id: d,
        date: dateStr,
        dayName,
        checkIn: null,
        checkOut: null,
        workHours: 0,
        status: "HOLIDAY",
        notes: "Independence Day Holiday",
      });
      continue;
    }

    totalWorkingDays++;

    // Simulating realistic status distributions
    if (d === 4 || d === 18) {
      onLeaveDays++;
      dailyRecords.push({
        id: d,
        date: dateStr,
        dayName,
        checkIn: null,
        checkOut: null,
        workHours: 0,
        status: "ON_LEAVE",
        notes: d === 4 ? "Approved Casual Leave" : "Approved Sick Leave",
      });
    } else if (d === 12) {
      lateDays++;
      presentDays++;
      totalHours += 7.8;
      dailyRecords.push({
        id: d,
        date: dateStr,
        dayName,
        checkIn: "09:28 AM",
        checkOut: "05:30 PM",
        workHours: 7.8,
        status: "LATE",
        notes: "Late arrival due to traffic",
        location: "Head Office - Gate 2",
        ipAddress: "192.168.10.45",
      });
    } else if (d === 22) {
      earlyLeaveDays++;
      presentDays++;
      totalHours += 7.2;
      dailyRecords.push({
        id: d,
        date: dateStr,
        dayName,
        checkIn: "08:50 AM",
        checkOut: "04:15 PM",
        workHours: 7.2,
        status: "EARLY_LEAVE",
        notes: "Prior approval for doctor appointment",
        location: "Head Office - Main Gate",
        ipAddress: "192.168.10.45",
      });
    } else {
      presentDays++;
      const inMinutes = 48 + Math.floor(Math.random() * 10);
      const outMinutes = 30 + Math.floor(Math.random() * 25);
      const inTime = `08:${String(inMinutes).padStart(2, "0")} AM`;
      const outTime = `05:${String(outMinutes).padStart(2, "0")} PM`;
      const hours = 8.5 + (Math.floor(Math.random() * 6) / 10);

      totalHours += hours;

      dailyRecords.push({
        id: d,
        date: dateStr,
        dayName,
        checkIn: inTime,
        checkOut: outTime,
        workHours: Number(hours.toFixed(1)),
        status: "PRESENT",
        notes: "Regular Work Day",
        location: "Head Office - Main Gate",
        ipAddress: "192.168.10.45",
      });
    }
  }

  const attendancePercentage = totalWorkingDays > 0 
    ? Number(((presentDays / totalWorkingDays) * 100).toFixed(1)) 
    : 100;

  const onTimePercentage = presentDays > 0 
    ? Number((((presentDays - lateDays) / presentDays) * 100).toFixed(1)) 
    : 100;

  const avgHoursPerDay = presentDays > 0 ? Number((totalHours / presentDays).toFixed(1)) : 8.0;

  const stats: MonthlyAttendanceStats = {
    month: selectedMonth,
    monthName,
    totalDays: daysInMonth,
    totalWorkingDays,
    presentDays,
    lateDays,
    earlyLeaveDays,
    absentDays,
    onLeaveDays,
    holidaysCount,
    attendancePercentage,
    avgHoursPerDay,
    totalOvertimeHours: 14.5,
    onTimePercentage,
  };

  const clockState: ClockState = {
    isPunchedIn: true,
    checkInTime: "08:52 AM",
    checkOutTime: null,
    hoursLoggedToday: 5.8,
    location: "Head Office - Wi-Fi AURA-5G",
    shiftSchedule: "09:00 AM - 05:30 PM",
  };

  const leaveOverview: LeaveOverview = {
    totalEntitled: 37,
    totalUsed: 9,
    totalRemaining: 28,
    pendingRequestsCount: 1,
    takenThisMonth: 2,
  };

  const teamOverview: TeamOverviewStats = {
    totalEmployees: 42,
    presentToday: 34,
    remoteToday: 5,
    onLeaveToday: 3,
    absentToday: 0,
    teamMembers: [
      { id: 1, name: "Sara Ahmed", department: "Engineering", designation: "Frontend Lead", status: "PRESENT", avatar: "SA", checkInTime: "08:45 AM" },
      { id: 2, name: "Bilal Khan", department: "Engineering", designation: "Backend Engineer", status: "PRESENT", avatar: "BK", checkInTime: "08:58 AM" },
      { id: 3, name: "Ayesha Malik", department: "Design", designation: "UI/UX Designer", status: "REMOTE", avatar: "AM", checkInTime: "09:05 AM" },
      { id: 4, name: "Zubair Raza", department: "DevOps", designation: "Cloud Specialist", status: "ON_LEAVE", avatar: "ZR" },
      { id: 5, name: "Fatima Noor", department: "Product", designation: "Product Manager", status: "PRESENT", avatar: "FN", checkInTime: "08:40 AM" },
      { id: 6, name: "Usman Tariq", department: "QA", designation: "QA Engineer", status: "REMOTE", avatar: "UT", checkInTime: "09:12 AM" },
    ],
  };

  const upcomingBirthdays: BirthdayItem[] = [
    { id: 1, name: "Ayesha Malik", department: "Design", designation: "UI Designer", date: "Jul 28", avatar: "AM" },
    { id: 2, name: "Hamza Farooq", department: "Engineering", designation: "Mobile Dev", date: "Aug 02", avatar: "HF" },
    { id: 3, name: "Maria Chen", department: "HR", designation: "HR Specialist", date: "Aug 09", avatar: "MC" },
  ];

  const upcomingAnniversaries: AnniversaryItem[] = [
    { id: 1, name: "Ehtisham Ali", department: "Engineering", years: 3, date: "Jul 30", avatar: "EA" },
    { id: 2, name: "Zainab Shah", department: "Marketing", years: 2, date: "Aug 05", avatar: "ZS" },
  ];

  const upcomingHolidays: UpcomingHoliday[] = [
    { id: 1, name: "Independence Day", date: "Aug 14, 2026", day: "Friday", type: "PUBLIC" },
    { id: 2, name: "Labor Day / Defense Day", date: "Sep 06, 2026", day: "Sunday", type: "PUBLIC" },
    { id: 3, name: "Eid-e-Milad-un-Nabi", date: "Sep 24, 2026", day: "Thursday", type: "PUBLIC" },
  ];

  const announcements: AnnouncementItem[] = [
    {
      id: 1,
      title: "Q3 Mid-Year Performance & Attendance Rollover",
      category: "HR Policy",
      date: "Jul 24, 2026",
      author: "People & Culture Team",
      content: "Please ensure all pending leave requests for Q2 are submitted by Friday, July 31st.",
      urgent: true,
    },
    {
      id: 2,
      title: "Biometric & Remote Geofencing System Upgrade",
      category: "IT Security",
      date: "Jul 20, 2026",
      author: "IT Infrastructure",
      content: "Mobile punch-in with geofencing is now enabled for all authorized remote team members.",
    },
  ];

  return {
    stats,
    clockState,
    leaveOverview,
    dailyRecords,
    teamOverview,
    upcomingBirthdays,
    upcomingAnniversaries,
    upcomingHolidays,
    announcements,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const monthParam = searchParams.get("month") || "2026-07";

  const data = generateMonthlyData(monthParam);

  return NextResponse.json({
    success: true,
    data,
    message: "Monthly attendance & leave statistics fetched successfully",
  });
}
