'use client';

import React from "react"

import { useState, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface OTPVerificationProps {
  email: string;
  onVerify: (otp: string) => Promise<void>;
  onBack: () => void;
}

export function OTPVerification({
  email,
  onVerify,
  onBack,
}: OTPVerificationProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '');
    if (pastedData.length === 6) {
      setOtp(pastedData.split(''));
    }
  };

  const verifyOtpHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpLoading(true);
    try {
      const otpString = otp.join('');
      await onVerify(otpString);
    } finally {
      setOtpLoading(false);
    }
  };

  const resendOtpHandler = () => {
    setCanResend(false);
    setResendTimer(60);
    // TODO: Implement resend logic
  };

  // Resend timer countdown
  React.useEffect(() => {
    if (!canResend && resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (resendTimer === 0) {
      setCanResend(true);
    }
  }, [resendTimer, canResend]);

  const isOtpComplete = otp.every((digit) => digit !== '');

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-muted/30 to-background">
      <div className="w-full max-w-md">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2 text-foreground">Verify Your Email</h1>
          <p className="text-sm text-muted-foreground">
            We've sent a 6-digit code to{' '}
            <span className="font-semibold text-foreground">{email}</span>
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
          <form onSubmit={verifyOtpHandler} className="space-y-6">
            {/* OTP Input Section */}
            <div className="space-y-4">
              <Label className="text-sm font-semibold text-center block text-foreground">
                Enter Code
              </Label>
              <div className="flex justify-center gap-2">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={index === 0 ? handleOtpPaste : undefined}
                    className="w-12 h-14 text-center text-lg font-bold border-2 border-border rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    required
                  />
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={otpLoading || !isOtpComplete}
              className="w-full h-11 font-semibold flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {otpLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify Email
                  <ArrowRight size={18} />
                </>
              )}
            </Button>

            {/* Resend Section */}
            <div className="text-center space-y-3 py-2">
              <p className="text-sm text-muted-foreground">Didn't receive the code?</p>
              {canResend ? (
                <button
                  onClick={resendOtpHandler}
                  type="button"
                  className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  Resend Code
                </button>
              ) : (
                <p className="text-sm font-medium text-muted-foreground">
                  Resend in <span className="text-foreground font-semibold">{resendTimer}s</span>
                </p>
              )}
            </div>

            {/* Back Button */}
            <button
              type="button"
              onClick={onBack}
              className="w-full h-10 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <ArrowLeft size={16} />
              Back to Registration
            </button>
          </form>
        </div>

        {/* Help Text */}
        <p className="text-xs text-muted-foreground text-center mt-6">
          The code will expire in 10 minutes
        </p>
      </div>
    </div>
  );
}
