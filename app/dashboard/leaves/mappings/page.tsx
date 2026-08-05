"use client";

import React, { useState, useEffect, useMemo } from "react";
import { OfficerMapping } from "@/types/leave";
import {
  UserCheck,
  Shield,
  CheckCircle2,
  AlertCircle,
  Save,
  ArrowDown,
  Users,
  Search,
  Edit3,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectBox } from "@/components/ui/select";

interface MockEmployee {
  id: number;
  name: string;
  erp: string;
  dept: string;
  role: string;
  avatar: string;
}

interface MockOfficer {
  id: number;
  name: string;
  role: string;
  dept: string;
  avatar: string;
}

const MOCK_EMPLOYEES: MockEmployee[] = [
  { id: 42, name: "Ehtisham Ali", erp: "ERP-000456", dept: "Technology Directorate", role: "Senior Software Engineer", avatar: "EA" },
  { id: 99, name: "Sara Khan", erp: "ERP-000889", dept: "Software Directorate", role: "Frontend Lead", avatar: "SK" },
  { id: 104, name: "Hamza Ahmed", erp: "ERP-000104", dept: "Infrastructure Directorate", role: "DevOps Engineer", avatar: "HA" },
  { id: 112, name: "Ayesha Malik", erp: "ERP-000312", dept: "UI/UX Design Studio", role: "Senior Product Designer", avatar: "AM" },
];

const MOCK_OFFICERS: MockOfficer[] = [
  { id: 12, name: "Deputy Director (TnD)", role: "Reporting Officer (RO)", dept: "Technology", avatar: "DD" },
  { id: 8, name: "Director Software", role: "Senior Reporting Officer (SRO)", dept: "Software", avatar: "DS" },
  { id: 2, name: "Chief Technology Officer", role: "Department Head (DH)", dept: "Executive", avatar: "CT" },
  { id: 15, name: "Director Infrastructure", role: "Senior Reporting Officer (SRO)", dept: "Infrastructure", avatar: "DI" },
  { id: 22, name: "Head of Design", role: "Department Head (DH)", dept: "Creative Studio", avatar: "HD" },
];

// Directory records for the table at the bottom
const INITIAL_DIRECTORY = [
  { id: 1, employeeId: 42, employeeName: "Ehtisham Ali", erp: "ERP-000456", dept: "Technology Directorate", roName: "Deputy Director (TnD)", sroName: "Director Software", dhName: "Chief Technology Officer", status: "ACTIVE" },
  { id: 2, employeeId: 99, employeeName: "Sara Khan", erp: "ERP-000889", dept: "Software Directorate", roName: "Director Software", sroName: "Chief Technology Officer", dhName: "Chief Technology Officer", status: "ACTIVE" },
  { id: 3, employeeId: 104, employeeName: "Hamza Ahmed", erp: "ERP-000104", dept: "Infrastructure Directorate", roName: "Director Infrastructure", sroName: "Chief Technology Officer", dhName: "Chief Technology Officer", status: "ACTIVE" },
  { id: 4, employeeId: 112, employeeName: "Ayesha Malik", erp: "ERP-000312", dept: "UI/UX Design Studio", roName: "Head of Design", sroName: "Director Software", dhName: "Chief Technology Officer", status: "ACTIVE" },
];

export default function OfficerMappingsPage() {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number>(42);
  const [roId, setRoId] = useState<number>(12);
  const [sroId, setSroId] = useState<number>(8);
  const [dhId, setDhId] = useState<number>(2);

  const [currentMapping, setCurrentMapping] = useState<OfficerMapping | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [tableSearch, setTableSearch] = useState<string>("");

  const selectedEmployee = useMemo(() => {
    return MOCK_EMPLOYEES.find((e) => e.id === Number(selectedEmployeeId)) || MOCK_EMPLOYEES[0];
  }, [selectedEmployeeId]);

  const selectedRo = useMemo(() => {
    return MOCK_OFFICERS.find((o) => o.id === Number(roId)) || MOCK_OFFICERS[0];
  }, [roId]);

  const selectedSro = useMemo(() => {
    return MOCK_OFFICERS.find((o) => o.id === Number(sroId)) || MOCK_OFFICERS[1];
  }, [sroId]);

  const selectedDh = useMemo(() => {
    return MOCK_OFFICERS.find((o) => o.id === Number(dhId)) || MOCK_OFFICERS[2];
  }, [dhId]);

  useEffect(() => {
    async function fetchMapping() {
      try {
        const res = await fetch(`/api/v1/officer-mappings/employee/${selectedEmployeeId}`);
        const data = await res.json();
        if (data.success && data.data) {
          setCurrentMapping(data.data);
          setRoId(data.data.reportingOfficerId);
          setSroId(data.data.seniorReportingOfficerId);
          setDhId(data.data.departmentHeadId);
        }
      } catch (err) {
        console.error("Failed to fetch officer mapping:", err);
      }
    }
    fetchMapping();
  }, [selectedEmployeeId]);

  const handleSaveMapping = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const payload = {
        employeeId: Number(selectedEmployeeId),
        reportingOfficerId: Number(roId),
        seniorReportingOfficerId: Number(sroId),
        departmentHeadId: Number(dhId),
      };

      const res = await fetch("/api/v1/officer-mappings/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setCurrentMapping(data.data);
        setFeedback({
          type: "success",
          text: `Approval hierarchy updated successfully for ${selectedEmployee.name}!`,
        });
      } else {
        setFeedback({ type: "error", text: data.message || "Failed to save officer mapping." });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error occurred." });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredDirectory = INITIAL_DIRECTORY.filter(
    (item) =>
      item.employeeName.toLowerCase().includes(tableSearch.toLowerCase()) ||
      item.erp.toLowerCase().includes(tableSearch.toLowerCase()) ||
      item.dept.toLowerCase().includes(tableSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Top Header Banner */}
      <div
        className="p-6 sm:p-7 rounded-3xl shadow-xs border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: "var(--color-surface-secondary)",
          borderColor: "var(--color-border-primary)",
        }}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-black shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                Hierarchy Control
              </span>
              <span className="text-xs font-semibold" style={{ color: "var(--color-text-tertiary)" }}>
                3-Level Escalation Flow
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight mt-1" style={{ color: "var(--color-text-primary)" }}>
              Officer Approver Mappings
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-text-secondary)" }}>
              Configure and preview the 3-stage hierarchical approval chain (RO &gt; SRO &gt; DH) for employee leave requests.
            </p>
          </div>
        </div>
      </div>

      {/* Alert Notification */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
            feedback.type === "success"
              ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-950 dark:text-emerald-200"
              : "bg-rose-500/15 border border-rose-500/30 text-rose-950 dark:text-rose-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 2. Main Two-Column Layout: Form (Left) vs Interactive Tree Diagram (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form & Step Flow (7 Columns -> lg:col-span-7) */}
        <Card maxWidth="full" className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          <form onSubmit={handleSaveMapping} className="space-y-6">
            {/* Target Employee Selection Box */}
            <div
              className="p-5 rounded-2xl space-y-3 border"
              style={{
                backgroundColor: "var(--color-surface-tertiary)",
                borderColor: "var(--color-border-primary)",
              }}
            >
              <label className="text-xs font-black uppercase tracking-wider block text-cyan-700 dark:text-cyan-400">
                1. Select Target Employee *
              </label>
              <SelectBox
                value={selectedEmployeeId}
                onChange={(val) => setSelectedEmployeeId(Number(val))}
                options={MOCK_EMPLOYEES.map((emp) => ({
                  value: emp.id,
                  label: `${emp.name} (${emp.erp}) — ${emp.dept}`,
                }))}
              />
              <div className="flex items-center gap-3 pt-2 text-xs">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-600 text-white font-black flex items-center justify-center shrink-0 shadow-xs">
                  {selectedEmployee.avatar}
                </div>
                <div>
                  <span className="font-black block" style={{ color: "var(--color-text-primary)" }}>
                    {selectedEmployee.name} &bull; <span className="font-mono text-cyan-600 dark:text-cyan-400">{selectedEmployee.erp}</span>
                  </span>
                  <span className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    {selectedEmployee.role} &bull; {selectedEmployee.dept}
                  </span>
                </div>
              </div>
            </div>

            {/* 3-Stage Connected Workflow Form */}
            <div className="space-y-5 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider flex items-center gap-2" style={{ color: "var(--color-text-primary)" }}>
                  <Layers className="w-4 h-4 text-cyan-500" />
                  <span>2. Assign 3-Stage Hierarchy Officers</span>
                </h3>
                <span className="text-[10px] font-bold" style={{ color: "var(--color-text-tertiary)" }}>Sequential Workflow</span>
              </div>

              {/* Connected Visual Steps */}
              <div className="relative space-y-4">
                {/* Connecting Line */}
                <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gradient-to-b from-amber-500 via-cyan-500 to-teal-500 rounded-full z-0 hidden sm:block opacity-60" />

                {/* Stage 1: RO */}
                <div
                  className="relative z-10 p-5 rounded-2xl space-y-2.5 border"
                  style={{
                    backgroundColor: "var(--color-surface-tertiary)",
                    borderColor: "var(--color-border-primary)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/40">
                      Stage 1: Reporting Officer (RO)
                    </span>
                    <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Primary Reviewer</span>
                  </div>
                  <SelectBox
                    value={roId}
                    onChange={(val) => setRoId(Number(val))}
                    options={MOCK_OFFICERS.map((off) => ({
                      value: off.id,
                      label: `${off.name} (${off.role})`,
                    }))}
                  />
                  <p className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    Initial reviewer responsible for verifying attendance records and recommending leave.
                  </p>
                </div>

                {/* Stage 2: SRO */}
                <div
                  className="relative z-10 p-5 rounded-2xl space-y-2.5 border"
                  style={{
                    backgroundColor: "var(--color-surface-tertiary)",
                    borderColor: "var(--color-border-primary)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-cyan-500/20 text-cyan-900 dark:text-cyan-200 border border-cyan-500/40">
                      Stage 2: Senior Reporting Officer (SRO)
                    </span>
                    <span className="text-[10px] font-bold text-cyan-800 dark:text-cyan-300">Secondary Verification</span>
                  </div>
                  <SelectBox
                    value={sroId}
                    onChange={(val) => setSroId(Number(val))}
                    options={MOCK_OFFICERS.map((off) => ({
                      value: off.id,
                      label: `${off.name} (${off.role})`,
                    }))}
                  />
                  <p className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    Senior reviewer assessing department workload impact and project timelines.
                  </p>
                </div>

                {/* Stage 3: DH */}
                <div
                  className="relative z-10 p-5 rounded-2xl space-y-2.5 border"
                  style={{
                    backgroundColor: "var(--color-surface-tertiary)",
                    borderColor: "var(--color-border-primary)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-teal-500/20 text-teal-900 dark:text-teal-200 border border-teal-500/40">
                      Stage 3: Department Head (DH)
                    </span>
                    <span className="text-[10px] font-bold text-teal-800 dark:text-teal-300">Executive Sign-Off</span>
                  </div>
                  <SelectBox
                    value={dhId}
                    onChange={(val) => setDhId(Number(val))}
                    options={MOCK_OFFICERS.map((off) => ({
                      value: off.id,
                      label: `${off.name} (${off.role})`,
                    }))}
                  />
                  <p className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    Final executive approver granting formal authorization and updating HR leave records.
                  </p>
                </div>
              </div>
            </div>

            {/* Form Save Button */}
            <div className="flex justify-end pt-3 border-t" style={{ borderColor: "var(--color-border-primary)" }}>
              <Button type="submit" isLoading={submitting} disabled={submitting} className="gap-2 px-6 py-3">
                <Save className="w-4 h-4" />
                <span>Save Officer Assignment</span>
              </Button>
            </div>
          </form>
        </Card>

        {/* Right Column: Live Interactive Approval Diagram Tree (5 Columns -> lg:col-span-5) */}
        <Card maxWidth="full" className="lg:col-span-5 p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: "var(--color-border-primary)" }}>
            <h3 className="text-sm font-black flex items-center gap-2" style={{ color: "var(--color-text-primary)" }}>
              <Shield className="w-4.5 h-4.5 text-cyan-500" />
              <span>Live Approval Hierarchy Diagram</span>
            </h3>
            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
              Active Flow
            </span>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
            Visual breakdown of how leave requests for <strong className="text-cyan-600 dark:text-cyan-400">{selectedEmployee.name}</strong> will traverse through the multi-stage approval engine:
          </p>

          {/* Interactive Tree Flow Cards */}
          <div className="space-y-3 relative">
            {/* Step 0: Employee Origin */}
            <div
              className="p-4 rounded-2xl border flex items-center justify-between shadow-xs"
              style={{
                backgroundColor: "var(--color-surface-tertiary)",
                borderColor: "var(--color-border-primary)",
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-600 text-white font-black flex items-center justify-center text-xs shrink-0 shadow-xs">
                  {selectedEmployee.avatar}
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-cyan-700 dark:text-cyan-400 block">
                    Applicant Node
                  </span>
                  <h4 className="text-sm font-black" style={{ color: "var(--color-text-primary)" }}>
                    {selectedEmployee.name}
                  </h4>
                  <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                    {selectedEmployee.erp}
                  </span>
                </div>
              </div>
              <span
                className="text-[10px] font-extrabold px-2 py-1 rounded"
                style={{
                  backgroundColor: "var(--color-surface-secondary)",
                  color: "var(--color-text-secondary)",
                }}
              >
                Origin
              </span>
            </div>

            {/* Down Arrow 1 */}
            <div className="flex justify-center my-1">
              <div className="w-7 h-7 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <ArrowDown className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 1: Stage 1 RO */}
            <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white font-black flex items-center justify-center text-xs shrink-0 shadow-xs">
                  {selectedRo.avatar}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-amber-900 dark:text-amber-300 block">
                    Stage 1: Reporting Officer (RO)
                  </span>
                  <h4 className="text-sm font-black text-amber-950 dark:text-amber-100">{selectedRo.name}</h4>
                  <span className="text-[10px] font-extrabold text-amber-900/90 dark:text-amber-200">{selectedRo.role}</span>
                </div>
              </div>
            </div>

            {/* Down Arrow 2 */}
            <div className="flex justify-center my-1">
              <div className="w-7 h-7 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
                <ArrowDown className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 2: Stage 2 SRO */}
            <div className="p-4 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-cyan-600 text-white font-black flex items-center justify-center text-xs shrink-0 shadow-xs">
                  {selectedSro.avatar}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-cyan-900 dark:text-cyan-300 block">
                    Stage 2: Senior Reporting Officer (SRO)
                  </span>
                  <h4 className="text-sm font-black text-cyan-950 dark:text-cyan-100">{selectedSro.name}</h4>
                  <span className="text-[10px] font-extrabold text-cyan-900/90 dark:text-cyan-200">{selectedSro.role}</span>
                </div>
              </div>
            </div>

            {/* Down Arrow 3 */}
            <div className="flex justify-center my-1">
              <div className="w-7 h-7 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-400 border border-teal-500/30 flex items-center justify-center">
                <ArrowDown className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 3: Stage 3 DH */}
            <div className="p-4 rounded-2xl bg-teal-500/15 border border-teal-500/40 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white font-black flex items-center justify-center text-xs shrink-0 shadow-xs">
                  {selectedDh.avatar}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-teal-900 dark:text-teal-300 block">
                    Stage 3: Department Head (DH)
                  </span>
                  <h4 className="text-sm font-black text-teal-950 dark:text-teal-100">{selectedDh.name}</h4>
                  <span className="text-[10px] font-extrabold text-teal-900/90 dark:text-teal-200">{selectedDh.role}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Policy Info */}
          <div
            className="p-3.5 rounded-2xl border text-[11px] space-y-1"
            style={{
              backgroundColor: "var(--color-surface-tertiary)",
              borderColor: "var(--color-border-primary)",
            }}
          >
            <div className="flex justify-between font-bold" style={{ color: "var(--color-text-secondary)" }}>
              <span>Policy Compliance:</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">Standard 3-Stage Hierarchy</span>
            </div>
            <div className="flex justify-between font-medium" style={{ color: "var(--color-text-tertiary)" }}>
              <span>Effective Date:</span>
              <span className="font-extrabold" style={{ color: "var(--color-text-primary)" }}>Immediate / FY 2026</span>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. Company-Wide Mappings Directory Table (Bottom Section) */}
      <Card maxWidth="full" className="p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black tracking-tight flex items-center gap-2" style={{ color: "var(--color-text-primary)" }}>
              <Users className="w-5 h-5 text-cyan-500" />
              <span>Company Approver Mappings Directory</span>
            </h3>
            <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
              Overview of all active officer hierarchy mappings across departments.
            </p>
          </div>

          <div className="relative flex items-center max-w-xs w-full">
            <Search className="w-4 h-4 absolute left-3 text-cyan-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter employee or officer..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 border"
              style={{
                backgroundColor: "var(--color-surface-tertiary)",
                borderColor: "var(--color-border-primary)",
                color: "var(--color-text-primary)",
              }}
            />
          </div>
        </div>

        {/* Directory Table */}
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
                <th className="py-3.5 px-4 rounded-l-xl">Employee</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Stage 1 (RO)</th>
                <th className="py-3.5 px-4">Stage 2 (SRO)</th>
                <th className="py-3.5 px-4">Stage 3 (DH)</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--color-border-secondary)" }}>
              {filteredDirectory.map((item) => (
                <tr
                  key={item.id}
                  className={`hover:bg-cyan-500/10 transition-colors ${
                    item.employeeId === Number(selectedEmployeeId) ? "bg-cyan-500/10 font-bold" : ""
                  }`}
                >
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold block" style={{ color: "var(--color-text-primary)" }}>{item.employeeName}</span>
                    <span className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400 font-bold">{item.erp}</span>
                  </td>
                  <td className="py-3.5 px-4 font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    {item.dept}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-amber-800 dark:text-amber-300">
                    {item.roName}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-cyan-800 dark:text-cyan-300">
                    {item.sroName}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-teal-800 dark:text-teal-300">
                    {item.dhName}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedEmployeeId(item.employeeId);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="h-8 px-2.5 text-xs gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Mapping</span>
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredDirectory.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No officer mapping records matched your search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
