"use client";

import React, { useState } from "react";
import {
  TeamOverviewStats,
  BirthdayItem,
  AnniversaryItem,
  UpcomingHoliday,
  AnnouncementItem,
  TeamMemberStatus,
} from "@/types/attendance";
import {
  Users,
  Cake,
  Award,
  Calendar,
  Bell,
} from "lucide-react";
import { Card } from "@/components/ui/card";

interface EmployeeInsightsWidgetProps {
  teamOverview: TeamOverviewStats;
  birthdays: BirthdayItem[];
  anniversaries: AnniversaryItem[];
  holidays: UpcomingHoliday[];
  announcements: AnnouncementItem[];
}

type TabType = "TEAM" | "CELEBRATIONS" | "HOLIDAYS" | "BULLETINS";

export const EmployeeInsightsWidget: React.FC<EmployeeInsightsWidgetProps> = ({
  teamOverview,
  birthdays,
  anniversaries,
  holidays,
  announcements,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>("TEAM");

  const tabs: { id: TabType; label: string }[] = [
    { id: "TEAM", label: `Team Today (${teamOverview.totalEmployees})` },
    { id: "CELEBRATIONS", label: `Celebrations (${birthdays.length + anniversaries.length})` },
    { id: "HOLIDAYS", label: "Public Holidays" },
    { id: "BULLETINS", label: "Bulletins" },
  ];

  return (
    <Card maxWidth="full" className="p-6 sm:p-7">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-black tracking-tight flex items-center gap-2 text-content-primary">
            <Users className="w-5 h-5 text-primary" />
            <span>Employee & Team Insights</span>
          </h3>
          <p className="text-xs mt-1 text-content-secondary">
            Real-time department headcount, team status, celebrations, and bulletins.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface-inset text-content-secondary hover:bg-surface-hover"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Team Today Status */}
      {activeTab === "TEAM" && (
        <div className="space-y-5">
          {/* Summary Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-accent-emerald/15 border border-accent-emerald/30 text-emerald-950 dark:text-emerald-200 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-accent-emerald text-white font-black text-xs shrink-0 shadow-xs">
                {teamOverview.presentToday}
              </div>
              <div>
                <span className="text-[11px] font-black block uppercase tracking-wider">Present</span>
                <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300">In Office</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-primary/15 border border-primary/30 text-cyan-950 dark:text-cyan-200 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary text-white font-black text-xs shrink-0 shadow-xs">
                {teamOverview.remoteToday}
              </div>
              <div>
                <span className="text-[11px] font-black block uppercase tracking-wider">Remote</span>
                <span className="text-[10px] font-bold text-cyan-800 dark:text-cyan-300">Work from Home</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-accent-amber/15 border border-accent-amber/30 text-amber-950 dark:text-amber-200 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-accent-amber text-white font-black text-xs shrink-0 shadow-xs">
                {teamOverview.onLeaveToday}
              </div>
              <div>
                <span className="text-[11px] font-black block uppercase tracking-wider">On Leave</span>
                <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Approved Leave</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-inset border border-divider text-content-primary flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-content-tertiary text-white font-black text-xs shrink-0 shadow-xs">
                {teamOverview.totalEmployees}
              </div>
              <div>
                <span className="text-[11px] font-black block uppercase tracking-wider">Total</span>
                <span className="text-[10px] font-bold text-content-tertiary">Department Size</span>
              </div>
            </div>
          </div>

          {/* Members List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            {teamOverview.teamMembers.map((member) => (
              <div
                key={member.id}
                className="p-3.5 rounded-2xl border border-divider transition-all flex items-center justify-between shadow-xs bg-surface-tertiary"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-cyan to-brand-teal text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0">
                    {member.avatar}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-content-primary">
                      {member.name}
                    </h4>
                    <p className="text-[10px] font-semibold text-content-secondary">
                      {member.designation}
                    </p>
                  </div>
                </div>

                <div>
                  {member.status === "PRESENT" && (
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-accent-emerald/15 text-emerald-800 dark:text-emerald-300 border border-accent-emerald/30">
                      {member.checkInTime || "In Office"}
                    </span>
                  )}
                  {member.status === "REMOTE" && (
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-primary/15 text-cyan-800 dark:text-cyan-300 border border-primary/30">
                      Remote
                    </span>
                  )}
                  {member.status === "ON_LEAVE" && (
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-accent-amber/15 text-amber-800 dark:text-amber-300 border border-accent-amber/30">
                      On Leave
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Celebrations */}
      {activeTab === "CELEBRATIONS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Birthdays */}
          <div className="p-4 rounded-2xl border border-divider bg-surface-tertiary">
            <h4 className="text-xs font-black uppercase tracking-wider text-pink-600 dark:text-pink-400 mb-3 flex items-center gap-1.5">
              <Cake className="w-4 h-4" /> Upcoming Birthdays
            </h4>
            <div className="space-y-2.5">
              {birthdays.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-xl border border-divider-subtle bg-surface-secondary">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-pink-500/15 text-pink-700 dark:text-pink-300 font-bold text-xs flex items-center justify-center shrink-0">
                      {b.avatar}
                    </div>
                    <div>
                      <span className="text-xs font-black block text-content-primary">{b.name}</span>
                      <span className="text-[10px] font-medium text-content-secondary">{b.designation}</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-pink-700 dark:text-pink-300 bg-pink-500/15 px-2.5 py-1 rounded-lg border border-pink-500/30">
                    {b.date}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Anniversaries */}
          <div className="p-4 rounded-2xl border border-divider bg-surface-tertiary">
            <h4 className="text-xs font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-3 flex items-center gap-1.5">
              <Award className="w-4 h-4" /> Work Anniversaries
            </h4>
            <div className="space-y-2.5">
              {anniversaries.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-divider-subtle bg-surface-secondary">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold text-xs flex items-center justify-center shrink-0">
                      {a.avatar}
                    </div>
                    <div>
                      <span className="text-xs font-black block text-content-primary">{a.name}</span>
                      <span className="text-[10px] font-medium text-content-secondary">{a.years} Years Completed</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-purple-700 dark:text-purple-300 bg-purple-500/15 px-2.5 py-1 rounded-lg border border-purple-500/30">
                    {a.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Public Holidays */}
      {activeTab === "HOLIDAYS" && (
        <div className="space-y-3">
          {holidays.map((h) => (
            <div
              key={h.id}
              className="p-4 rounded-2xl border border-divider flex items-center justify-between shadow-xs bg-surface-tertiary"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-content-primary">
                    {h.name}
                  </h4>
                  <span className="text-[10px] font-bold text-content-tertiary">
                    {h.day} &bull; {h.type}
                  </span>
                </div>
              </div>

              <span className="text-xs font-black text-primary bg-primary/15 px-3 py-1.5 rounded-xl border border-primary/30">
                {h.date}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: HR Bulletins */}
      {activeTab === "BULLETINS" && (
        <div className="space-y-3">
          {announcements.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-divider space-y-2 shadow-xs bg-surface-tertiary"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">
                  {item.category}
                </span>
                <span className="text-[10px] font-bold text-content-tertiary">{item.date}</span>
              </div>
              <h4 className="text-sm font-black text-content-primary">
                {item.title}
              </h4>
              <p className="text-xs font-medium leading-relaxed text-content-secondary">
                {item.content}
              </p>
              <span className="text-[10px] font-bold text-content-tertiary block pt-1 flex items-center gap-1">
                <Bell className="w-3 h-3 text-primary" /> Posted by: {item.author}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default EmployeeInsightsWidget;
