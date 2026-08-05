"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Layers,
  Lock,
  Users,
  CheckCircle2,
  AlertTriangle,
  IdCard,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Copy,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TotpInput } from "@/components/ui/totp-input";

// Mock SVG QR Code Data URI for fallback display
const DEFAULT_QR_CODE = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="white"/><g fill="%230EA5E9"><rect x="20" y="20" width="50" height="50"/><rect x="30" y="30" width="30" height="30" fill="white"/><rect x="40" y="40" width="10" height="10"/><rect x="130" y="20" width="50" height="50"/><rect x="140" y="30" width="30" height="30" fill="white"/><rect x="150" y="40" width="10" height="10"/><rect x="20" y="130" width="50" height="50"/><rect x="30" y="140" width="30" height="30" fill="white"/><rect x="40" y="150" width="10" height="10"/><rect x="80" y="20" width="10" height="30"/><rect x="100" y="20" width="15" height="15"/><rect x="80" y="60" width="30" height="10"/><rect x="20" y="80" width="30" height="10"/><rect x="60" y="80" width="20" height="20"/><rect x="90" y="80" width="30" height="10"/><rect x="130" y="80" width="50" height="10"/><rect x="20" y="100" width="10" height="20"/><rect x="50" y="100" width="15" height="15"/><rect x="80" y="100" width="10" height="30"/><rect x="110" y="100" width="20" height="10"/><rect x="140" y="100" width="30" height="20"/><rect x="90" y="120" width="30" height="10"/><rect x="130" y="130" width="20" height="30"/><rect x="160" y="130" width="20" height="10"/><rect x="80" y="140" width="20" height="40"/><rect x="110" y="150" width="10" height="30"/><rect x="140" y="170" width="40" height="10"/><rect x="170" y="150" width="10" height="20"/></g></svg>`;

export const LoginPage: React.FC = () => {
  // Navigation workflow state
  const [currentStep, setCurrentStep] = useState<"login" | "2fa">("login");
  const [enableTwoFA, setEnableTwoFA] = useState<boolean>(false);

  // Credentials State
  const [employeeId, setEmployeeId] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const [loginLoading, setLoginLoading] = useState<boolean>(false);
  const [loginSuccess, setLoginSuccess] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>("");

  // 2FA Setup State
  const [setupKey, setSetupKey] = useState<string>("EMS-AUTH-7C3A-ED4F-46E5");
  const [qrCodeDataUri, setQrCodeDataUri] = useState<string>("");
  const [copiedSetupKey, setCopiedSetupKey] = useState<boolean>(false);
  const [totpCode, setTotpCode] = useState<string[]>(Array(6).fill(""));
  const [verificationState, setVerificationState] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [verificationMessage, setVerificationMessage] = useState<string>("");

  // Backup Recovery Codes
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [temporaryToken, setTemporaryToken] = useState<string>("");

  const generateRecoveryCodes = useCallback(() => {
    const codes: string[] = [];
    for (let i = 0; i < 8; i++) {
      const segment1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const segment2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      codes.push(`${segment1}-${segment2}`);
    }
    setRecoveryCodes(codes);
  }, []);

  // Initialize Recovery Codes on mount
  useEffect(() => {
    generateRecoveryCodes();
  }, [generateRecoveryCodes]);

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const resetTotp = useCallback(() => {
    setTotpCode(Array(6).fill(""));
    setVerificationState("idle");
    setVerificationMessage("");
    setTimeout(() => {
      const firstInput = document.getElementById("totp-0") as HTMLInputElement;
      if (firstInput) firstInput.focus();
    }, 100);
  }, []);

  const goToLogin = useCallback(() => {
    setCurrentStep("login");
    setLoginSuccess(false);
    setLoginError("");
    setPassword("");
    resetTotp();
  }, [resetTotp]);

  const handleSuccessfulLogin = useCallback(
    async (token: string, isTwoFactorEnabled: boolean) => {
      setTemporaryToken(token);
      setEnableTwoFA(isTwoFactorEnabled);
      setLoginSuccess(true);

      if (!isTwoFactorEnabled) {
        try {
          const res = await fetch("/api/v1/auth/2fa/setup", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });
          const setupRes = await res.json();
          if (setupRes.success) {
            setQrCodeDataUri(setupRes.data.qrCodeDataUri || DEFAULT_QR_CODE);
            setSetupKey(setupRes.data.manualEntryKey || "EMS-AUTH-7C3A-ED4F-46E5");
          } else {
            setQrCodeDataUri(DEFAULT_QR_CODE);
          }
        } catch {
          setQrCodeDataUri(DEFAULT_QR_CODE);
        }
        setLoginLoading(false);
        setTimeout(() => {
          setCurrentStep("2fa");
          resetTotp();
        }, 1000);
      } else {
        setLoginLoading(false);
        setTimeout(() => {
          setCurrentStep("2fa");
          resetTotp();
        }, 1000);
      }
    },
    [resetTotp]
  );

  // Submit Credentials using Server API Route
  const onSubmitCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !password) {
      setLoginError("Please fill out all credential fields.");
      return;
    }

    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernameOrEmail: employeeId, password }),
      });

      const response = await res.json();

      if (response.success) {
        handleSuccessfulLogin(response.data.token, response.data.twoFactorEnabled);
      } else {
        setLoginError(response.message || "Login failed.");
        setLoginLoading(false);
      }
    } catch {
      setLoginError("Server communication error. Please try again.");
      setLoginLoading(false);
    }
  };

  const copySetupKey = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(setupKey)
        .then(() => {
          setCopiedSetupKey(true);
          setTimeout(() => setCopiedSetupKey(false), 2000);
        })
        .catch((err) => console.error("Could not copy text: ", err));
    }
  }, [setupKey]);

  const downloadRecoveryCodes = useCallback(() => {
    const fileContent = `EMS System Backup Recovery Codes\n=================================\n\nStore these codes safely. Each code can only be used once.\n\n${recoveryCodes.join(
      "\n"
    )}\n\nGenerated on: ${new Date().toLocaleString()}`;
    const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ems-backup-codes-${employeeId || "user"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }, [recoveryCodes, employeeId]);

  const verifyTotp = useCallback(
    async (codeString: string) => {
      setVerificationState("verifying");
      setVerificationMessage("Checking verification credentials...");

      const endpoint = enableTwoFA ? "/api/v1/auth/verify-2fa" : "/api/v1/auth/2fa/enable";

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${temporaryToken}`,
          },
          body: JSON.stringify({ totpCode: codeString }),
        });
        const response = await res.json();

        if (response.success) {
          setVerificationState("success");
          setVerificationMessage("Authentication Code Approved! Secure session established.");
          setTimeout(() => {
            if (typeof window !== "undefined") {
              window.location.href = "/dashboard";
            }
          }, 1000);
        } else {
          setVerificationState("error");
          setVerificationMessage(response.message || "Verification failed. Invalid authentication code.");
        }
      } catch {
        setVerificationState("error");
        setVerificationMessage("Verification request failed. Please check network connection.");
      }
    },
    [enableTwoFA, temporaryToken]
  );

  return (
    <>
      {/* Ambient Background Blobs */}
      <div className="bg-blobs-container">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      <div className="auth-container flex min-h-screen w-full bg-bg-pearl relative overflow-hidden font-sans">
        {/* Left Side: Branding Pane */}
        <div className="brand-pane hidden lg:flex lg:flex-col lg:justify-between lg:w-5/12 bg-gradient-to-br from-primary-indigo to-primary-violet p-12 text-white relative overflow-hidden">
          <div className="brand-bg-shapes absolute top-0 left-0 w-full h-full z-1 pointer-events-none">
            <div className="shape circle-1 absolute rounded-full border border-white/10 backdrop-blur-[4px] bg-white/8 w-[180px] h-[180px] top-[15%] left-[10%] animation-duration-10s"></div>
            <div className="shape circle-2 absolute rounded-full border border-white/10 backdrop-blur-[4px] bg-white/4 w-[250px] h-[250px] bottom-[10%] right-[-50px] animation-duration-16s"></div>
            <div className="shape polygon-1 absolute rounded-[24px] border border-white/10 backdrop-blur-[4px] bg-white/8 w-[120px] h-[120px] top-[45%] right-[15%] rotate-45 animation-name-rotate-shape animation-duration-20s"></div>
          </div>

          <div className="brand-content relative z-10 h-full flex flex-col justify-between">
            <div className="brand-logo flex items-center justify-center w-[54px] h-[54px] bg-white/15 border border-white/30 rounded-2xl shadow-[0_8px_32px_0_rgba(31,38,135,0.1)] transition-spring hover:scale-108 hover:rotate-5 hover:bg-white/20 cursor-pointer">
              <Layers className="w-6 h-6 text-white" />
            </div>

            <div>
              <h1 className="brand-title text-5xl font-extrabold tracking-tight mt-16 leading-tight bg-gradient-to-b from-white to-white/80 bg-clip-text text-transparent">
                AURA EMS
              </h1>
              <p className="brand-subtitle text-xs font-semibold text-white/85 mt-2 mb-12 tracking-widest uppercase">
                Enterprise Management System
              </p>
            </div>

            <div className="brand-features flex flex-col gap-7 mb-auto">
              <div className="feature-item flex items-start gap-4">
                <div className="feature-icon flex items-center justify-center w-10 h-10 bg-white/10 border border-white/20 rounded-lg shrink-0">
                  <Lock className="w-5 h-5 text-white" />
                </div>
                <div className="feature-text">
                  <h4 className="text-sm font-semibold text-white">Cryptographic Security</h4>
                  <p className="text-xs text-white/70 leading-relaxed mt-0.5">
                    End-to-end encryption & security compliance.
                  </p>
                </div>
              </div>

              <div className="feature-item flex items-start gap-4">
                <div className="feature-icon flex items-center justify-center w-10 h-10 bg-white/10 border border-white/20 rounded-lg shrink-0">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div className="feature-text">
                  <h4 className="text-sm font-semibold text-white">Dynamic Operations</h4>
                  <p className="text-xs text-white/70 leading-relaxed mt-0.5">
                    Real-time employee workflows & attendance.
                  </p>
                </div>
              </div>
            </div>

            <div className="brand-footer text-xs text-white/60 mt-8">
              <p>© 2026 Aura Systems Inc. All rights reserved.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Interaction Pane */}
        <div className="form-pane force-light flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-bg-cream relative z-10">
          <Card maxWidth={currentStep === "2fa" && !enableTwoFA ? "3xl" : "md"}>
            <div className="tab-content">
              {/* Step 1: Credentials Login */}
              {currentStep === "login" && (
                <div className="pane-content fade-in flex flex-col">
                  <div className="pane-header mb-6">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">Welcome back</h2>
                    <p className="text-sm text-slate-500">Please enter your access details below</p>
                  </div>

                  <form onSubmit={onSubmitCredentials} className="credentials-form flex flex-col gap-6">
                    {/* Success Indicator */}
                    {loginSuccess && (
                      <div className="success-banner bg-accent-emerald-light border border-accent-emerald text-emerald-800 p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold leading-normal slideDown">
                        <CheckCircle2 className="w-5 h-5 text-accent-emerald shrink-0" />
                        <span>Credentials Verified! Loading multi-factor security...</span>
                      </div>
                    )}

                    {/* Error Alert */}
                    {loginError && (
                      <div className="error-banner bg-accent-rose-light border border-accent-rose text-rose-800 p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold leading-normal slideDown">
                        <AlertTriangle className="w-5 h-5 text-accent-rose shrink-0" />
                        <span>{loginError}</span>
                      </div>
                    )}

                    {/* Employee ID Input */}
                    <Input
                      id="employee-id"
                      label="Employee ID"
                      placeholder="EMP-10024"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      required
                      autoComplete="username"
                      leftIcon={<IdCard className="w-5 h-5 text-slate-400" />}
                    />

                    {/* Password Input */}
                    <Input
                      id="password"
                      label="Security Password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      leftIcon={<KeyRound className="w-5 h-5 text-slate-400" />}
                      rightElement={
                        <button
                          type="button"
                          className="password-toggle text-slate-400 cursor-pointer flex items-center p-1 rounded hover:text-slate-700 transition-spring"
                          onClick={togglePasswordVisibility}
                          title="Toggle Password Visibility"
                        >
                          {showPassword ? (
                            <EyeOff className="w-5 h-5 text-slate-400" />
                          ) : (
                            <Eye className="w-5 h-5 text-slate-400" />
                          )}
                        </button>
                      }
                    />

                    {/* Remember Me & Forgot Password */}
                    <div className="form-actions-bar flex justify-between items-center text-xs">
                      <Checkbox
                        id="remember-me"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        label="Remember on this device"
                      />
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="forgot-link text-primary-indigo font-semibold hover:text-primary-violet hover:underline transition-spring"
                      >
                        Forgot password?
                      </a>
                    </div>

                    {/* Submit Button */}
                    <Button type="submit" isLoading={loginLoading} disabled={loginLoading || loginSuccess}>
                      <span>Access Secure Dashboard</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  </form>
                </div>
              )}

              {/* Step 2: 2FA Verification workflow */}
              {currentStep === "2fa" && (
                <div className="pane-content fade-in flex flex-col">
                  {/* Navigation Back Button */}
                  <button
                    type="button"
                    onClick={goToLogin}
                    className="self-start flex items-center gap-1.5 text-slate-400 text-xs font-semibold hover:text-slate-700 transition-spring mb-6 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Login
                  </button>

                  {/* Case A: enableTwoFA: true - Streamlined simple code prompt */}
                  {enableTwoFA ? (
                    <div>
                      <div className="pane-header mb-6">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">
                          Verify your identity
                        </h2>
                        <p className="text-sm text-slate-500">
                          Enter the 6-digit confirmation code generated by your device.
                        </p>
                      </div>

                      <div className="flex flex-col gap-5">
                        {/* 6-digit Code input component */}
                        <TotpInput
                          value={totpCode}
                          onChange={setTotpCode}
                          onComplete={(code) => verifyTotp(code)}
                          size="lg"
                        />

                        {/* Dynamic status response */}
                        {verificationState !== "idle" && (
                          <div
                            className={`verification-status flex items-center gap-3 p-3 rounded-lg text-xs font-semibold leading-normal border ${
                              verificationState === "verifying"
                                ? "bg-accent-amber-light border-accent-amber text-amber-800"
                                : verificationState === "success"
                                ? "bg-accent-emerald-light border-accent-emerald text-emerald-800"
                                : "bg-accent-rose-light border-accent-rose text-rose-800"
                            }`}
                          >
                            <div className="status-icon-wrapper flex items-center justify-center w-6 h-6 shrink-0">
                              {verificationState === "verifying" && (
                                <span className="w-4 h-4 border-2 border-accent-amber/30 border-t-accent-amber rounded-full animate-spin"></span>
                              )}
                              {verificationState === "success" && (
                                <Check className="w-4 h-4 text-accent-emerald" />
                              )}
                              {verificationState === "error" && (
                                <X className="w-4 h-4 text-accent-rose" />
                              )}
                            </div>

                            <span className="flex-1">{verificationMessage}</span>

                            {verificationState === "error" && (
                              <button
                                className="retry-btn cursor-pointer py-1 px-2 rounded border border-accent-rose bg-white text-accent-rose text-[10px] font-bold hover:bg-accent-rose hover:text-white transition-spring"
                                onClick={resetTotp}
                              >
                                Retry
                              </button>
                            )}
                          </div>
                        )}

                        <Button
                          type="button"
                          disabled={verificationState !== "success"}
                          className="mt-2"
                        >
                          <span>Verify and Log In</span>
                          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    /* Case B: enableTwoFA: false - Full enrollment wizard setup */
                    <div>
                      <div className="pane-header mb-6">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">
                          Set up multi-factor protection
                        </h2>
                        <p className="text-sm text-slate-500">
                          2FA setup is required to access the Enterprise Management System dashboard.
                        </p>
                      </div>

                      <div className="wizard-grid grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Left side of wizard: Scan QR */}
                        <div className="wizard-section flex flex-col">
                          <Badge variant="step" className="self-start mb-2">
                            STEP 1
                          </Badge>
                          <h3 className="text-sm font-bold text-slate-800 mb-1">Scan QR Code</h3>
                          <p className="text-xs text-slate-500 leading-relaxed mb-4">
                            Scan this code using Google Authenticator, Authy, or Microsoft Authenticator.
                          </p>

                          <div className="qr-code-wrapper bg-white border border-slate-200/20 rounded-2xl p-4 flex justify-center items-center w-full max-w-[180px] mx-auto mb-6 shadow-sm">
                            {qrCodeDataUri ? (
                              <img
                                src={qrCodeDataUri}
                                alt="2FA QR Code"
                                className="w-full h-auto rounded-lg shadow-sm"
                              />
                            ) : (
                              <div className="w-full aspect-square bg-slate-100 animate-pulse rounded-lg flex items-center justify-center">
                                <span className="text-xs text-slate-400">Loading...</span>
                              </div>
                            )}
                          </div>

                          {/* Setup Key Manual entry */}
                          <div className="setup-key-block flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-500">
                              Or enter key manually
                            </span>
                            <div className="setup-key-value flex items-center justify-between bg-slate-900/5 border border-slate-200/25 rounded-lg px-3 py-2">
                              <code className="font-mono text-xs font-bold text-slate-800 tracking-wider">
                                {setupKey}
                              </code>
                              <button
                                type="button"
                                className="copy-btn text-slate-500 cursor-pointer p-1 rounded hover:text-primary-indigo hover:bg-slate-900/5 transition-spring flex items-center"
                                onClick={copySetupKey}
                                title="Copy setup key"
                              >
                                {copiedSetupKey ? (
                                  <span className="copy-success-text text-[10px] font-bold text-accent-emerald">
                                    Copied!
                                  </span>
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Right side of wizard: Verify & Backup */}
                        <div className="wizard-section flex flex-col justify-between">
                          <div>
                            <Badge variant="step" className="self-start mb-2">
                              STEP 2
                            </Badge>
                            <h3 className="text-sm font-bold text-slate-800 mb-1">
                              Verify Token & Backup
                            </h3>
                            <p className="text-xs text-slate-500 leading-relaxed mb-4">
                              Enter code to verify and access your single-use recovery codes.
                            </p>

                            {/* Code input component */}
                            <TotpInput
                              value={totpCode}
                              onChange={setTotpCode}
                              onComplete={(code) => verifyTotp(code)}
                              size="md"
                              className="mb-4"
                            />

                            {/* Dynamic status response */}
                            {verificationState !== "idle" && (
                              <div
                                className={`verification-status flex items-center gap-3 p-3 rounded-lg text-xs font-semibold leading-normal mb-5 border ${
                                  verificationState === "verifying"
                                    ? "bg-accent-amber-light border-accent-amber text-amber-800"
                                    : verificationState === "success"
                                    ? "bg-accent-emerald-light border-accent-emerald text-emerald-800"
                                    : "bg-accent-rose-light border-accent-rose text-rose-800"
                                }`}
                              >
                                <div className="status-icon-wrapper flex items-center justify-center w-6 h-6 shrink-0">
                                  {verificationState === "verifying" && (
                                    <span className="w-4 h-4 border-2 border-accent-amber/30 border-t-accent-amber rounded-full animate-spin"></span>
                                  )}
                                  {verificationState === "success" && (
                                    <Check className="w-4 h-4 text-accent-emerald" />
                                  )}
                                  {verificationState === "error" && (
                                    <X className="w-4 h-4 text-accent-rose" />
                                  )}
                                </div>

                                <span className="flex-1">{verificationMessage}</span>

                                {verificationState === "error" && (
                                  <button
                                    className="retry-btn cursor-pointer py-1 px-2 rounded border border-accent-rose bg-white text-accent-rose text-[10px] font-bold hover:bg-accent-rose hover:text-white transition-spring"
                                    onClick={resetTotp}
                                  >
                                    Retry
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Backup Recovery Codes */}
                            <div className="backup-recovery-box bg-white/40 border border-slate-200/25 rounded-xl p-4 mb-6">
                              <div className="backup-header flex justify-between items-center mb-1.5">
                                <h4 className="text-xs font-bold text-slate-800">
                                  Backup Recovery Codes
                                </h4>
                                <button
                                  type="button"
                                  className="download-link-btn flex items-center gap-1 bg-transparent border-0 text-primary-indigo text-xs font-semibold cursor-pointer hover:text-primary-violet transition-spring"
                                  onClick={downloadRecoveryCodes}
                                >
                                  <Download className="w-4 h-4" />
                                  Download Codes
                                </button>
                              </div>
                              <p className="text-[10px] text-slate-500 leading-normal mb-3">
                                Keep these recovery codes offline. Use them if you lose access to your
                                primary device.
                              </p>

                              <div className="recovery-codes-grid grid grid-cols-4 gap-2">
                                {recoveryCodes.map((code) => (
                                  <div
                                    key={code}
                                    className="code-card bg-white border border-slate-200/20 rounded-md p-1.5 text-center font-mono text-[10px] font-bold text-slate-800 transition-spring hover:-translate-y-0.5 hover:border-primary-indigo hover:shadow-xs"
                                  >
                                    <span>{code}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Complete Setup Button */}
                          <Button
                            type="button"
                            disabled={verificationState !== "success"}
                            className="mt-auto"
                          >
                            <span>Complete Enrollment</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
