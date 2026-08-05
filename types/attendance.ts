/**
 * EMS Attendance Module TypeScript Definitions & Specifications
 */

export type AttendanceStatus =
  | "PRESENT"
  | "LATE"
  | "EARLY_LEAVE"
  | "ABSENT"
  | "ON_LEAVE"
  | "HOLIDAY"
  | "WEEKEND";

export interface AttendanceRecord {
  id: number;
  date: string; // YYYY-MM-DD
  dayName: string; // e.g. "Mon", "Tue"
  checkIn: string | null; // e.g. "08:52 AM"
  checkOut: string | null; // e.g. "05:35 PM"
  workHours: number; // e.g. 8.5
  status: AttendanceStatus;
  notes?: string;
  location?: string;
  ipAddress?: string;
}

export interface MonthlyAttendanceStats {
  month: string; // YYYY-MM e.g. "2026-07"
  monthName: string; // e.g. "July 2026"
  totalDays: number;
  totalWorkingDays: number;
  presentDays: number;
  lateDays: number;
  earlyLeaveDays: number;
  absentDays: number;
  onLeaveDays: number;
  holidaysCount: number;
  attendancePercentage: number;
  avgHoursPerDay: number;
  totalOvertimeHours: number;
  onTimePercentage: number;
}

export interface ClockState {
  isPunchedIn: boolean;
  checkInTime: string | null;
  checkOutTime: string | null;
  hoursLoggedToday: number;
  location: string;
  shiftSchedule: string;
}

export interface LeaveOverview {
  totalEntitled: number;
  totalUsed: number;
  totalRemaining: number;
  pendingRequestsCount: number;
  takenThisMonth: number;
}

export interface BirthdayItem {
  id: number;
  name: string;
  department: string;
  designation: string;
  date: string; // e.g. "Jul 28"
  avatar: string;
}

export interface AnniversaryItem {
  id: number;
  name: string;
  department: string;
  years: number;
  date: string; // e.g. "Jul 30"
  avatar: string;
}

export interface UpcomingHoliday {
  id: number;
  name: string;
  date: string; // e.g. "Aug 14"
  day: string; // e.g. "Friday"
  type: "PUBLIC" | "COMPANY" | "OPTIONAL";
}

export interface AnnouncementItem {
  id: number;
  title: string;
  category: string;
  date: string;
  author: string;
  content: string;
  urgent?: boolean;
}

export interface TeamMemberStatus {
  id: number;
  name: string;
  department: string;
  designation: string;
  status: "PRESENT" | "REMOTE" | "ON_LEAVE" | "ABSENT";
  avatar: string;
  checkInTime?: string;
}

export interface TeamOverviewStats {
  totalEmployees: number;
  presentToday: number;
  remoteToday: number;
  onLeaveToday: number;
  absentToday: number;
  teamMembers: TeamMemberStatus[];
}

export interface DashboardResponse {
  success: boolean;
  data: {
    stats: MonthlyAttendanceStats;
    clockState: ClockState;
    leaveOverview: LeaveOverview;
    dailyRecords: AttendanceRecord[];
    teamOverview: TeamOverviewStats;
    upcomingBirthdays: BirthdayItem[];
    upcomingAnniversaries: AnniversaryItem[];
    upcomingHolidays: UpcomingHoliday[];
    announcements: AnnouncementItem[];
  };
  message?: string;
}
