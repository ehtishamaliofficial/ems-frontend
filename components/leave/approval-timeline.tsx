import React from "react";
import { ApprovalStage, StageCode } from "@/types/leave";
import { Check, X, Clock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ApprovalTimelineProps {
  currentStage: StageCode;
  finalStatus: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  approvalStages: ApprovalStage[];
  className?: string;
}

export const ApprovalTimeline: React.FC<ApprovalTimelineProps> = ({
  currentStage,
  finalStatus,
  approvalStages,
  className,
}) => {
  return (
    <div
      className={cn("w-full p-5 rounded-2xl border border-divider bg-surface-secondary", className)}
    >
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-divider">
        <h4
          className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-content-primary"
        >
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>3-Stage Multi-Level Approval Progress</span>
        </h4>
        <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
          Current: {currentStage}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
        {approvalStages.map((stage, idx) => {
          const isDone = stage.action === "APPROVE";
          const isRejected = stage.action === "REJECT" || (finalStatus === "REJECTED" && stage.stageName === currentStage);
          const isCurrent = !isDone && !isRejected && finalStatus === "PENDING" && idx === approvalStages.findIndex(s => s.action === null);

          return (
            <div
              key={stage.id || idx}
              className={cn(
                "p-4 rounded-2xl border transition-all relative flex flex-col justify-between shadow-xs",
                isDone
                  ? "bg-accent-emerald/10 border-accent-emerald/40 text-emerald-950 dark:text-emerald-200"
                  : isRejected
                  ? "bg-accent-rose/10 border-accent-rose/40 text-rose-950 dark:text-rose-200"
                  : isCurrent
                  ? "bg-primary/10 border-primary/50 ring-2 ring-primary/30 text-cyan-950 dark:text-cyan-200"
                  : "bg-surface-inset border-divider-subtle"
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-surface-inset text-content-secondary"
                  >
                    Stage {stage.stageOrder}
                  </span>
                  <div className="flex items-center">
                    {isDone && (
                      <span className="w-6 h-6 rounded-full bg-accent-emerald text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {isRejected && (
                      <span className="w-6 h-6 rounded-full bg-accent-rose text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {isCurrent && (
                      <span className="w-6 h-6 rounded-full bg-accent-amber/20 border-2 border-accent-amber text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs animate-pulse">
                        <Clock className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs font-black leading-snug text-content-primary">
                  {stage.approverName}
                </p>
                <p className="text-[10px] font-semibold text-content-tertiary truncate mt-0.5">
                  {stage.approverDesignation}
                </p>
              </div>

              {stage.remarks && (
                <div
                  className="mt-3 pt-2 text-[11px] italic text-content-secondary border-t border-divider-subtle"
                >
                  &quot;{stage.remarks}&quot;
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ApprovalTimeline;
