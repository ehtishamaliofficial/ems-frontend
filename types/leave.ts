/**
 * EMS Leave Module TypeScript Definitions & Specifications
 */

export type StageCode =
  | "DRAFT"
  | "PENDING_RO"
  | "APPROVED_BY_RO"
  | "FORWARDED_TO_SRO"
  | "APPROVED_BY_SRO"
  | "FORWARDED_TO_DH"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type LeaveTypeCode =
  | "CASUAL"
  | "SICK"
  | "EARNED"
  | "MATERNITY"
  | "PATERNITY"
  | "STUDY"
  | "HAJJ"
  | "SPECIAL"
  | "WITHOUT_PAY";

export interface LeaveType {
  id: number;
  code: LeaveTypeCode;
  name: string;
  maxDaysPerYear: number;
  carryForward: boolean;
  attachmentRequired: boolean; // Always required vs conditional
  ruleLabel?: string;
}

export interface LeaveBalance {
  id: number;
  leaveTypeId: number;
  leaveTypeCode: LeaveTypeCode;
  leaveTypeName: string;
  fiscalYear: number;
  totalEntitled: number;
  used: number;
  carriedForward: number;
  remaining: number;
}

export interface ApprovalStage {
  id: number;
  stageOrder: number;
  stageName: StageCode;
  approverId: number;
  approverName: string;
  approverDesignation: string;
  action: "APPROVE" | "REJECT" | null;
  remarks: string | null;
  actedAt: string | null;
}

export interface LeaveRequest {
  id: number;
  requestNo: string;
  userId: number;
  applicantName: string;
  applicantErpNo: string;
  applicantDepartment: string;
  applicantDesignation: string;
  leaveTypeId: number;
  leaveTypeCode: LeaveTypeCode;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  isHalfDay: boolean;
  halfDaySession: "AM" | "PM" | null;
  reason: string;
  emergencyContact: string;
  contactDuringLeave?: string;
  addressDuringLeave?: string;
  attachmentUrl?: string;
  attachmentFileName?: string;
  currentStage: StageCode;
  finalStatus: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  appliedAt: string;
  completedAt?: string | null;
  cancelledAt?: string | null;
  fiscalYear: number;
  approvalStages: ApprovalStage[];
}

export interface ApplyLeavePayload {
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  isHalfDay: boolean;
  halfDaySession?: "AM" | "PM" | null;
  reason: string;
  emergencyContact: string;
  contactDuringLeave?: string;
  addressDuringLeave?: string;
  attachmentUrl?: string;
  attachmentFileName?: string;
}

export interface OfficerMapping {
  id: number;
  employeeId: number;
  employeeName: string;
  reportingOfficerId: number;
  reportingOfficerName: string;
  seniorReportingOfficerId: number;
  seniorReportingOfficerName: string;
  departmentHeadId: number;
  departmentHeadName: string;
  effectiveFrom: string;
  isActive: boolean;
}

export interface AssignOfficerPayload {
  employeeId: number;
  reportingOfficerId: number;
  seniorReportingOfficerId: number;
  departmentHeadId: number;
}
