"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { LeaveBalanceCard } from "@/components/leave/leave-balance-card";
import { LeaveBadge } from "@/components/leave/leave-badge";
import { ApprovalTimeline } from "@/components/leave/approval-timeline";
import { LeaveBalance, LeaveRequest } from "@/types/leave";
import { FilePlus, RefreshCw, XCircle, Search, Eye, Palmtree } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LeaveHistoryPage() {
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const fetchLeaveData = useCallback(async () => {
    setLoading(true);
    try {
      const [balRes, reqRes] = await Promise.all([
        fetch("/api/v1/leaves/my-balances"),
        fetch("/api/v1/leaves/my-leaves"),
      ]);
      const balData = await balRes.json();
      const reqData = await reqRes.json();

      if (balData.success) setBalances(balData.data);
      if (reqData.success) setRequests(reqData.data);
    } catch (err) {
      console.error("Failed to fetch leave data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaveData();
  }, [fetchLeaveData]);

  const handleCancelLeave = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this leave application?")) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/v1/leaves/${id}/cancel`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        alert("Leave application cancelled successfully.");
        setSelectedRequest(null);
        fetchLeaveData();
      } else {
        alert(data.message || "Failed to cancel leave.");
      }
    } catch {
      alert("Error occurred while cancelling leave.");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredRequests = requests.filter(
    (req) =>
      req.requestNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.leaveTypeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.currentStage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner & Quick Action */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl shadow-xs border"
        style={{
          backgroundColor: "var(--color-surface-secondary)",
          borderColor: "var(--color-border-primary)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold shrink-0">
            <Palmtree className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: "var(--color-text-primary)" }}>
              Leave History & Entitlements
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-text-secondary)" }}>
              View current fiscal year balances, 3-stage approval timelines, and application records.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchLeaveData}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>

          <Link href="/dashboard/leaves/apply">
            <Button variant="gradient" size="sm" className="gap-1.5">
              <FilePlus className="w-4 h-4" />
              <span>Apply for Leave</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Leave Entitlement Balances Grid */}
      <div>
        <h2 className="text-xs font-extrabold uppercase tracking-wider mb-4 text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
          <span>Annual Entitlement Balances</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {balances.map((balance) => (
            <LeaveBalanceCard key={balance.id} balance={balance} />
          ))}
        </div>
      </div>

      {/* Leave History Table Section */}
      <div
        className="rounded-3xl shadow-xs overflow-hidden p-6 space-y-5 border"
        style={{
          backgroundColor: "var(--color-surface-secondary)",
          borderColor: "var(--color-border-primary)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black tracking-tight" style={{ color: "var(--color-text-primary)" }}>
              Application Records & Log
            </h3>
            <p className="text-xs text-slate-500">Historical records for FY 2026</p>
          </div>

          <div className="relative flex items-center max-w-xs w-full">
            <Search className="w-4 h-4 absolute left-3 text-cyan-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Search request ID or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
              style={{
                backgroundColor: "var(--color-surface-tertiary)",
                border: "1px solid var(--color-border-primary)",
                color: "var(--color-text-primary)",
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr
                className="font-bold uppercase tracking-wider text-xs border-b"
                style={{
                  borderColor: "var(--color-border-primary)",
                  color: "var(--color-text-tertiary)",
                  backgroundColor: "var(--color-surface-tertiary)",
                }}
              >
                <th className="py-3.5 px-4 rounded-l-xl">Request No</th>
                <th className="py-3.5 px-4">Leave Type</th>
                <th className="py-3.5 px-4">Dates</th>
                <th className="py-3.5 px-4 text-center">Days</th>
                <th className="py-3.5 px-4">Approval Stage</th>
                <th className="py-3.5 px-4 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--color-border-secondary)" }}>
              {filteredRequests.map((req) => (
                <tr
                  key={req.id}
                  className="hover:bg-slate-100/60 dark:hover:bg-slate-900/60 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-600 dark:text-cyan-400">
                    {req.requestNo}
                  </td>
                  <td className="py-3.5 px-4 font-bold" style={{ color: "var(--color-text-primary)" }}>
                    {req.leaveTypeName}
                    {req.isHalfDay && (
                      <span className="ml-2 text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/20">
                        Half Day ({req.halfDaySession})
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    {req.startDate} to {req.endDate}
                  </td>
                  <td className="py-3.5 px-4 text-center font-extrabold" style={{ color: "var(--color-text-primary)" }}>
                    {req.totalDays}
                  </td>
                  <td className="py-3.5 px-4">
                    <LeaveBadge status={req.currentStage} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedRequest(req)}
                        className="h-8 px-2.5 text-xs gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </Button>
                      {req.finalStatus === "PENDING" && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleCancelLeave(req.id)}
                          disabled={actionLoading}
                          className="h-8 px-2 text-xs gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No leave application records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details & Approval Timeline Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--color-surface-overlay)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative border animate-fade-in"
            style={{
              backgroundColor: "var(--color-surface-secondary)",
              borderColor: "var(--color-border-primary)",
              color: "var(--color-text-primary)",
            }}
          >
            <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: "var(--color-border-primary)" }}>
              <div>
                <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">
                  {selectedRequest.requestNo}
                </span>
                <h3 className="text-xl font-extrabold" style={{ color: "var(--color-text-primary)" }}>
                  {selectedRequest.leaveTypeName} Specification
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60">
                <span style={{ color: "var(--color-text-secondary)" }} className="block text-[11px]">Applicant</span>
                <span className="font-extrabold text-sm" style={{ color: "var(--color-text-primary)" }}>
                  {selectedRequest.applicantName} ({selectedRequest.applicantErpNo})
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60">
                <span style={{ color: "var(--color-text-secondary)" }} className="block text-[11px]">Department</span>
                <span className="font-extrabold text-sm" style={{ color: "var(--color-text-primary)" }}>
                  {selectedRequest.applicantDepartment}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60">
                <span style={{ color: "var(--color-text-secondary)" }} className="block text-[11px]">Duration</span>
                <span className="font-extrabold text-sm" style={{ color: "var(--color-text-primary)" }}>
                  {selectedRequest.startDate} to {selectedRequest.endDate} ({selectedRequest.totalDays} Days)
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60">
                <span style={{ color: "var(--color-text-secondary)" }} className="block text-[11px]">Emergency Contact</span>
                <span className="font-extrabold text-sm" style={{ color: "var(--color-text-primary)" }}>
                  {selectedRequest.emergencyContact}
                </span>
              </div>
            </div>

            <div className="text-xs">
              <span style={{ color: "var(--color-text-secondary)" }} className="block mb-1 font-bold">Reason for Leave</span>
              <p
                className="p-3 rounded-2xl italic text-xs leading-relaxed"
                style={{
                  backgroundColor: "var(--color-surface-tertiary)",
                  border: "1px solid var(--color-border-primary)",
                  color: "var(--color-text-primary)",
                }}
              >
                &quot;{selectedRequest.reason}&quot;
              </p>
            </div>

            {/* 3-Stage Hierarchical Timeline */}
            <ApprovalTimeline
              currentStage={selectedRequest.currentStage}
              finalStatus={selectedRequest.finalStatus}
              approvalStages={selectedRequest.approvalStages}
            />

            <div className="flex justify-end pt-2">
              <Button variant="secondary" onClick={() => setSelectedRequest(null)}>
                Close Details
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
