"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileText, CheckCircle2, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FileDragUploaderProps {
  label?: string;
  required?: boolean;
  ruleLabel?: string;
  onFileSelect: (file: File | null) => void;
  fileName?: string;
  className?: string;
}

export const FileDragUploader: React.FC<FileDragUploaderProps> = ({
  label = "Upload Supporting Attachment",
  required = false,
  ruleLabel,
  onFileSelect,
  fileName,
  className,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    onFileSelect(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const activeName = selectedFile?.name || fileName;
  const fileSizeMb = selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : null;

  return (
    <div className={cn("space-y-2 w-full", className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-content-secondary">
          {label}{" "}
          {required ? (
            <span className="text-accent-rose font-bold">* (Required)</span>
          ) : (
            <span className="text-content-tertiary font-normal">(Optional)</span>
          )}
        </label>

        {ruleLabel && (
          <span className="text-[11px] font-semibold text-accent-amber bg-accent-amber-light px-2 py-0.5 rounded border border-accent-amber/20">
            Rule: {ruleLabel}
          </span>
        )}
      </div>

      {!activeName ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 group text-center",
            isDragging
              ? "border-primary bg-primary/10 scale-[1.01]"
              : "border-divider bg-surface-tertiary/50 hover:border-primary/50 hover:bg-surface-tertiary"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
          />

          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-6 h-6" />
          </div>

          <p className="text-xs font-bold text-content-primary">
            Drag & drop document here, or <span className="text-primary underline">browse</span>
          </p>
          <p className="text-[10px] text-content-tertiary mt-1">
            Supports PDF, DOCX, PNG, JPG (Max 10MB)
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-tertiary border border-divider shadow-md">
          <div className="flex items-center gap-3 truncate">
            <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center font-bold shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-content-primary truncate">{activeName}</p>
              <p className="text-[10px] text-content-tertiary">
                {fileSizeMb ? `${fileSizeMb} MB` : "File attached"} • Uploaded
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            className="p-1.5 rounded-lg text-content-tertiary hover:text-accent-rose hover:bg-surface-hover transition-colors"
            title="Remove File"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FileDragUploader;
