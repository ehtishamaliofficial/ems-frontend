"use client";

import React, { useState, useEffect, useCallback } from "react";
import { LeaveBadge } from "@/components/leave/leave-badge";
import { ApprovalTimeline } from "@/components/leave/approval-timeline";
import { LeaveRequest } from "@/types/leave";
import { Inbox, CheckCircle, XCircle, FileText, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ApprovalsInboxPage() {
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeModalRequest, setActiveModalRequest] = useState<LeaveRequest | null>(null);
  const [modalActionType, setModalActionType] = useState<"APPROVE" | "REJECT">("APPROVE");
  const [remarks, setRemarks] = useState<string>("");
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchPendingApprovals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/leaves/pending-approvals");
      const data = await res.json();
      if (data.success) {
        setPendingRequests(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch pending approvals:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isSubscribed = true;
    fetch("/api/v1/leaves/pending-approvals")
      .then((res) => res.json())
      .then((data) => {
        if (isSubscribed) {
          if (data.success) setPendingRequests(data.data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isSubscribed) setLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  const openActionModal = (req: LeaveRequest, action: "APPROVE" | "REJECT") => {
    setActiveModalRequest(req);
    setModalActionType(action);
    setRemarks(action === "APPROVE" ? "Recommended and approved." : "");
  };

  const handleExecuteAction = async () => {
    if (!activeModalRequest) return;
    if (modalActionType === "REJECT" && !remarks.trim()) {
      alert("Please provide remarks explaining the reason for rejection.");
      return;
    }

    setActionLoading(true);
    setFeedbackMsg(null);

    const endpoint =
      modalActionType === "APPROVE"
        ? `/api/v1/leaves/${activeModalRequest.id}/approve`
        : `/api/v1/leaves/${activeModalRequest.id}/reject`;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remarks }),
      });

      const data = await res.json();

      if (data.success) {
        setFeedbackMsg({
          type: "success",
          text: `Leave request ${modalActionType === "APPROVE" ? "approved" : "rejected"} successfully!`,
        });
        setActiveModalRequest(null);
        fetchPendingApprovals();
      } else {
        setFeedbackMsg({ type: "error", text: data.message || "Action failed." });
      }
    } catch {
      setFeedbackMsg({ type: "error", text: "Network error occurred." });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Top Header Banner */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl shadow-xs border"
        style={{
          backgroundColor: "var(--color-surface-secondary)",
          borderColor: "var(--color-border-primary)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold shrink-0">
            <Inbox className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: "var(--color-text-primary)" }}>
              Officer Approvals Inbox
            </h1>
            <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
              Review and act on leave applications assigned to your approval stage (RO, SRO, or DH).
            </p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={fetchPendingApprovals}
          disabled={loading}
          className="gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Inbox</span>
        </Button>
      </div>

      {/* Feedback Message Banner */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
            feedbackMsg.type === "success"
              ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
              : "bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-300"
          }`}
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Pending Applications List */}
      <div className="space-y-4">
        {pendingRequests.map((req) => (
          <Card key={req.id} maxWidth="full" className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Left Column: Applicant & Request Info */}
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-black text-cyan-600 dark:text-cyan-400">
                    {req.requestNo}
                  </span>
                  <LeaveBadge status={req.currentStage} />
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    Applied: {new Date(req.appliedAt).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black" style={{ color: "var(--color-text-primary)" }}>
                    {req.applicantName}{" "}
                    <span className="text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>({req.applicantErpNo})</span>
                  </h3>
                  <p className="text-xs font-semibold" style={{ color: "var(--color-text-secondary)" }}>
                    {req.applicantDesignation} &bull; {req.applicantDepartment}
                  </p>
                </div>

                <div
                  className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs p-3 rounded-2xl border"
                  style={{
                    backgroundColor: "var(--color-surface-tertiary)",
                    borderColor: "var(--color-border-primary)",
                  }}
                >
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Leave Type</span>
                    <span className="font-black" style={{ color: "var(--color-text-primary)" }}>{req.leaveTypeName}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Dates</span>
                    <span className="font-black" style={{ color: "var(--color-text-primary)" }}>{req.startDate} to {req.endDate}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Total Days</span>
                    <span className="font-black text-cyan-600 dark:text-cyan-400">{req.totalDays} Day(s)</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Emergency Contact</span>
                    <span className="font-black" style={{ color: "var(--color-text-primary)" }}>{req.emergencyContact}</span>
                  </div>
                </div>

                <p className="text-xs italic" style={{ color: "var(--color-text-secondary)" }}>
                  &quot;{req.reason}&quot;
                </p>

                {req.attachmentFileName && (
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-600 dark:text-cyan-400">
                    <FileText className="w-4 h-4" />
                    <span>Attachment: {req.attachmentFileName}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Approver Actions */}
              <div
                className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 border-t lg:border-t-0 lg:border-l pt-4 lg:pt-0 lg:pl-6 justify-center"
                style={{ borderColor: "var(--color-border-primary)" }}
              >
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => openActionModal(req, "APPROVE")}
                  className="gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Approve Request</span>
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => openActionModal(req, "REJECT")}
                  className="gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject Request</span>
                </Button>
              </div>
            </div>

            {/* 3-Stage Timeline Preview */}
            <div className="mt-4 pt-4 border-t" style={{ borderColor: "var(--color-border-primary)" }}>
              <ApprovalTimeline
                currentStage={req.currentStage}
                finalStatus={req.finalStatus}
                approvalStages={req.approvalStages}
              />
            </div>
          </Card>
        ))}

        {pendingRequests.length === 0 && !loading && (
          <Card maxWidth="full" className="p-12 text-center">
            <Inbox className="w-12 h-12 mx-auto mb-3 text-slate-400" />
            <h3 className="text-base font-black mb-1" style={{ color: "var(--color-text-primary)" }}>
              Inbox Clear!
            </h3>
            <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>There are no pending leave requests awaiting your approval action.</p>
          </Card>
        )}
      </div>

      {/* Action Remarks Modal */}
      {activeModalRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--color-surface-overlay)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border animate-fade-in"
            style={{
              backgroundColor: "var(--color-surface-secondary)",
              borderColor: "var(--color-border-primary)",
              color: "var(--color-text-primary)",
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: "var(--color-border-primary)" }}>
              <h3 className="text-lg font-extrabold" style={{ color: "var(--color-text-primary)" }}>
                {modalActionType === "APPROVE" ? "Approve Leave Request" : "Reject Leave Request"}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModalRequest(null)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-xs space-y-1">
              <p style={{ color: "var(--color-text-secondary)" }}>
                Applicant: <span className="font-extrabold" style={{ color: "var(--color-text-primary)" }}>{activeModalRequest.applicantName}</span>
              </p>
              <p style={{ color: "var(--color-text-secondary)" }}>
                Duration: <span className="font-extrabold" style={{ color: "var(--color-text-primary)" }}>{activeModalRequest.totalDays} Days</span> ({activeModalRequest.startDate} to {activeModalRequest.endDate})
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold block" style={{ color: "var(--color-text-primary)" }}>
                Approver Remarks {modalActionType === "REJECT" && <span className="text-rose-500">*</span>}
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder={
                  modalActionType === "APPROVE"
                    ? "Optional remarks..."
                    : "Required: State reason for rejection..."
                }
                className="w-full p-3 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 border"
                style={{
                  backgroundColor: "var(--color-input-bg)",
                  borderColor: "var(--color-input-border)",
                  color: "var(--color-input-text)",
                }}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setActiveModalRequest(null)}>
                Cancel
              </Button>
              <Button
                variant={modalActionType === "APPROVE" ? "primary" : "destructive"}
                isLoading={actionLoading}
                disabled={actionLoading}
                onClick={handleExecuteAction}
              >
                Confirm {modalActionType === "APPROVE" ? "Approval" : "Rejection"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
