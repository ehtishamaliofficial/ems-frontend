"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { LeaveType, LeaveBalance } from "@/types/leave";
import { FilePlus, AlertCircle, CheckCircle2, ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { SelectBox } from "@/components/ui/select";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { FileDragUploader } from "@/components/ui/file-drag-uploader";
import Link from "next/link";

export default function ApplyLeavePage() {
  const router = useRouter();

  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loadingTypes, setLoadingTypes] = useState<boolean>(true);

  // Form Fields
  const [selectedTypeId, setSelectedTypeId] = useState<number>(1);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [isHalfDay, setIsHalfDay] = useState<boolean>(false);
  const [halfDaySession, setHalfDaySession] = useState<"AM" | "PM">("AM");
  const [reason, setReason] = useState<string>("");
  const [emergencyContact, setEmergencyContact] = useState<string>("");
  const [contactDuringLeave, setContactDuringLeave] = useState<string>("");
  const [addressDuringLeave, setAddressDuringLeave] = useState<string>("");
  const [attachmentFileName, setAttachmentFileName] = useState<string>("");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [typesRes, balRes] = await Promise.all([
          fetch("/api/v1/leaves/types"),
          fetch("/api/v1/leaves/my-balances"),
        ]);
        const typesData = await typesRes.json();
        const balData = await balRes.json();

        if (typesData.success) {
          setLeaveTypes(typesData.data);
          if (typesData.data.length > 0) setSelectedTypeId(typesData.data[0].id);
        }
        if (balData.success) setBalances(balData.data);
      } catch (err) {
        console.error("Failed to load leave types:", err);
      } finally {
        setLoadingTypes(false);
      }
    }
    loadInitialData();
  }, []);

  const selectedType = useMemo(() => {
    return leaveTypes.find((t) => t.id === Number(selectedTypeId));
  }, [leaveTypes, selectedTypeId]);

  const selectedBalance = useMemo(() => {
    return balances.find((b) => b.leaveTypeId === Number(selectedTypeId));
  }, [balances, selectedTypeId]);

  // Calculate total days dynamically
  const calculatedDays = useMemo(() => {
    if (isHalfDay) return 0.5;
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) return 0;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }, [startDate, endDate, isHalfDay]);

  // Remaining days after deduction
  const remainingAfter = useMemo(() => {
    const currentRemaining = selectedBalance?.remaining ?? 0;
    return currentRemaining - calculatedDays;
  }, [selectedBalance, calculatedDays]);

  // Attachment rule evaluator
  const isAttachmentRequired = useMemo(() => {
    if (!selectedType) return false;
    if (selectedType.attachmentRequired) return true;
    if (selectedType.code === "SICK" && calculatedDays >= 3) return true;
    return false;
  }, [selectedType, calculatedDays]);

  const handleDateRangeChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
  };

  const handleFileSelected = (file: File | null) => {
    setAttachmentFileName(file ? file.name : "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!startDate || (!isHalfDay && !endDate)) {
      setErrorMsg("Please select valid start and end dates.");
      return;
    }

    if (calculatedDays <= 0) {
      setErrorMsg("End date cannot be earlier than start date.");
      return;
    }

    if (remainingAfter < 0) {
      setErrorMsg(
        `Requested days (${calculatedDays}) exceed your remaining balance (${selectedBalance?.remaining ?? 0} days).`
      );
      return;
    }

    if (isAttachmentRequired && !attachmentFileName) {
      setErrorMsg(
        `Attachment is required for ${selectedType?.name}${selectedType?.ruleLabel ? `: (${selectedType.ruleLabel})` : ""}`
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        leaveTypeId: Number(selectedTypeId),
        startDate,
        endDate: isHalfDay ? startDate : endDate,
        isHalfDay,
        halfDaySession: isHalfDay ? halfDaySession : null,
        reason,
        emergencyContact,
        contactDuringLeave,
        addressDuringLeave,
        attachmentUrl: attachmentFileName ? `/uploads/${attachmentFileName}` : null,
        attachmentFileName: attachmentFileName || null,
      };

      const res = await fetch("/api/v1/leaves/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const response = await res.json();

      if (response.success) {
        setSuccessMsg("Leave application submitted successfully! Redirecting to history...");
        setTimeout(() => {
          router.push("/dashboard/leaves");
        }, 1500);
      } else {
        setErrorMsg(response.message || "Failed to submit leave application.");
      }
    } catch {
      setErrorMsg("Network error occurred while submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Top Title Bar */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/leaves">
          <Button variant="secondary" size="sm" className="gap-1">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Leaves</span>
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight" style={{ color: "var(--color-text-primary)" }}>
            Apply for Leave
          </h1>
          <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
            Submit request for 3-stage hierarchical RO &gt; SRO &gt; DH approval flow.
          </p>
        </div>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form */}
        <div
          className="lg:col-span-8 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6 border"
          style={{
            backgroundColor: "var(--color-surface-secondary)",
            borderColor: "var(--color-border-primary)",
            color: "var(--color-text-primary)",
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Alert Feedback */}
            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* 1. Leave Type Selector */}
            <SelectBox
              label="Select Leave Type *"
              value={selectedTypeId}
              onChange={(val) => setSelectedTypeId(Number(val))}
              options={leaveTypes.map((t) => ({
                value: t.id,
                label: `${t.name} (Max ${t.maxDaysPerYear} Days/Year)`,
              }))}
              disabled={loadingTypes}
            />

            {/* 2. Interactive Date Range Picker */}
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onRangeChange={handleDateRangeChange}
              isHalfDay={isHalfDay}
            />

            {/* 3. Half-Day Toggle */}
            <div
              className="p-4 rounded-2xl space-y-3 border"
              style={{
                backgroundColor: "var(--color-surface-tertiary)",
                borderColor: "var(--color-border-primary)",
              }}
            >
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold cursor-pointer flex items-center gap-2" style={{ color: "var(--color-text-primary)" }}>
                  <input
                    type="checkbox"
                    checked={isHalfDay}
                    onChange={(e) => {
                      setIsHalfDay(e.target.checked);
                      if (e.target.checked && startDate) setEndDate(startDate);
                    }}
                    className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500"
                  />
                  <span>Is this a Half-Day Leave?</span>
                </label>
                <span className="text-xs font-black text-cyan-600 dark:text-cyan-400">
                  Total: {calculatedDays} Day(s)
                </span>
              </div>

              {isHalfDay && (
                <div className="flex gap-4 pt-2.5 border-t border-slate-200 dark:border-slate-800">
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer" style={{ color: "var(--color-text-primary)" }}>
                    <input
                      type="radio"
                      name="session"
                      value="AM"
                      checked={halfDaySession === "AM"}
                      onChange={() => setHalfDaySession("AM")}
                    />
                    <span>Morning Session (AM)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer" style={{ color: "var(--color-text-primary)" }}>
                    <input
                      type="radio"
                      name="session"
                      value="PM"
                      checked={halfDaySession === "PM"}
                      onChange={() => setHalfDaySession("PM")}
                    />
                    <span>Afternoon Session (PM)</span>
                  </label>
                </div>
              )}
            </div>

            {/* 4. Reason & Emergency Contact */}
            <div className="space-y-4">
              <div>
                <label htmlFor="reason" className="text-xs font-bold block mb-1" style={{ color: "var(--color-text-primary)" }}>
                  Reason for Leave <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  placeholder="Provide justification for leave request..."
                  className="w-full p-3.5 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 border"
                  style={{
                    backgroundColor: "var(--color-input-bg)",
                    borderColor: "var(--color-input-border)",
                    color: "var(--color-input-text)",
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="emergencyContact"
                  label="Emergency Contact Phone *"
                  placeholder="e.g. 03001234567"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  required
                />
                <Input
                  id="contactDuringLeave"
                  label="Contact During Leave"
                  placeholder="e.g. 03129876543"
                  value={contactDuringLeave}
                  onChange={(e) => setContactDuringLeave(e.target.value)}
                />
              </div>

              <Input
                id="addressDuringLeave"
                label="Address During Leave"
                placeholder="House 12, Street 5, G-9/1, Islamabad"
                value={addressDuringLeave}
                onChange={(e) => setAddressDuringLeave(e.target.value)}
              />
            </div>

            {/* 5. Drag & Drop File Attachment */}
            <FileDragUploader
              label="Upload Supporting Attachment"
              required={isAttachmentRequired}
              ruleLabel={selectedType?.ruleLabel}
              onFileSelect={handleFileSelected}
              fileName={attachmentFileName}
            />

            {/* Submit Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t" style={{ borderColor: "var(--color-border-primary)" }}>
              <Link href="/dashboard/leaves">
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" isLoading={submitting} disabled={submitting}>
                Submit Application
              </Button>
            </div>
          </form>
        </div>

        {/* Right Column: Live Leave Balances Impact Card */}
        <div className="lg:col-span-4 space-y-6">
          <Card maxWidth="full" className="p-6 border-blue-900/60 bg-gradient-to-br from-[#0A192F] via-[#112240] to-[#0A192F] shadow-2xl relative overflow-hidden text-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 bg-cyan-500/20 px-2.5 py-1 rounded-full border border-cyan-500/30">
                Selected Leave Impact
              </span>
              {selectedBalance && (
                <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {selectedBalance.remaining} Days Left
                </span>
              )}
            </div>

            <h3 className="text-xl font-black text-white tracking-tight">
              {selectedType?.name || "Leave Type"}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Max {selectedType?.maxDaysPerYear || 0} Days/Year &bull; Carry Forward: {selectedType?.carryForward ? "Yes" : "No"}
            </p>

            {/* Live Real-Time Calculation */}
            <div className="mt-5 pt-4 border-t border-slate-800 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Current Available Balance:</span>
                <span className="font-extrabold text-white">{selectedBalance?.remaining ?? 0} Days</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Days Requested:</span>
                <span className="font-extrabold text-amber-400">-{calculatedDays} Days</span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-800 text-sm font-black">
                <span>New Balance After:</span>
                <span className={remainingAfter < 0 ? "text-rose-400 font-extrabold" : "text-emerald-400"}>
                  {remainingAfter} Days
                </span>
              </div>
            </div>

            {/* Exceeded Balance Alert */}
            {remainingAfter < 0 && (
              <div className="mt-4 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span><strong>Insufficient Balance:</strong> Requested days exceed remaining entitlement.</span>
              </div>
            )}

            {/* Attachment Rule Hint */}
            {selectedType?.ruleLabel && (
              <div className="mt-4 p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span><strong>Rule Notice:</strong> {selectedType.ruleLabel}</span>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
