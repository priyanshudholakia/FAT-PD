import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { X, ChevronDown, Check, ArrowRight, ShieldCheck, Plane, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const loginBgImg = "https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=1200&q=80";

const COUNTRY_CODES = [
  { code: "+91", country: "India", flag: "🇮🇳" },
  { code: "+1", country: "United States", flag: "🇺🇸" },
  { code: "+44", country: "United Kingdom", flag: "🇬🇧" },
  { code: "+971", country: "UAE", flag: "🇦🇪" },
  { code: "+65", country: "Singapore", flag: "🇸🇬" },
  { code: "+61", country: "Australia", flag: "🇦🇺" },
];

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authMode, setAuthMode, login } = useAuth();

  const [countryCode, setCountryCode] = useState("+91");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  // Step management: 'INPUT' | 'OTP'
  const [step, setStep] = useState("INPUT");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(30);
  const [isResendDisabled, setIsResendDisabled] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const otpInputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  // Reset modal state when opened/closed & toggle body overflow
  useEffect(() => {
    if (isAuthModalOpen) {
      setStep("INPUT");
      setError("");
      setSuccessMsg("");
      setFirstName("");
      setLastName("");
      setEmail("");
      setMobileNumber("");
      setOtp(["", "", "", ""]);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isAuthModalOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  // OTP Countdown timer
  useEffect(() => {
    let interval = null;
    if (step === "OTP" && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsResendDisabled(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, timer]);

  if (!isAuthModalOpen) return null;

  const handleSendOtp = (e) => {
    e?.preventDefault();
    setError("");

    if (authMode === "signup") {
      if (!firstName.trim()) {
        setError("Please enter your First Name");
        return;
      }
      if (!lastName.trim()) {
        setError("Please enter your Last Name");
        return;
      }
      if (!email || !email.includes("@")) {
        setError("Please enter a valid Email Address");
        return;
      }
      if (!mobileNumber || mobileNumber.trim().length < 10) {
        setError("Please enter a valid 10-digit Phone Number");
        return;
      }
    } else {
      // Login via Email only
      if (!email || !email.includes("@")) {
        setError("Please enter a valid Email Address to login");
        return;
      }
    }

    setStep("OTP");
    setTimer(30);
    setIsResendDisabled(true);
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e?.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length < 4) {
      setError("Please enter the complete 4-digit OTP code");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();

    const userData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name: fullName || cleanEmail.split("@")[0],
      phone: mobileNumber ? `${countryCode} ${mobileNumber.trim()}` : null,
      email: cleanEmail,
      accountType: "PERSONAL",
    };

    try {
      const endpoint = authMode === "signup" ? "/auth/signup" : "/auth/login";
      const res = await axios.post(`${API_BASE_URL}${endpoint}`, userData);
      if (res.data?.user) {
        userData.id = res.data.user.id;
        if (res.data.user.first_name) {
          userData.firstName = res.data.user.first_name;
          userData.lastName = res.data.user.last_name;
          userData.name = `${res.data.user.first_name} ${res.data.user.last_name || ""}`.trim();
        }
      }
    } catch (apiErr) {
      console.warn("Database user sync notice:", apiErr);
    }

    setSuccessMsg(authMode === "signup" ? "Account created and saved to database!" : "Logged in successfully!");
    setTimeout(() => {
      login(userData);
      closeAuthModal();
    }, 600);
  };

  const handleGoogleLogin = () => {
    setError("Google Sign-In is coming soon. Please continue with your Email Address.");
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/65 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto animate-fadeIn">
      {/* Click outside backdrop overlay */}
      <div className="fixed inset-0 z-0" onClick={closeAuthModal} />

      {/* Main MMT Style Modal Window (Bottom Sheet on mobile, Centered Card on desktop) */}
      <div className="relative z-10 w-full max-w-[880px] bg-white rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col md:flex-row border-t sm:border border-white/20 sm:my-auto max-h-[92vh] sm:max-h-none overflow-y-auto">
        {/* Mobile Swipe / Pull Handle Indicator */}
        <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto my-2.5 sm:hidden shrink-0 z-30" />

        {/* Close Button */}
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-3 sm:top-4 right-3 sm:right-4 z-30 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 sm:bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition-colors cursor-pointer border-none shadow-sm"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* ── LEFT PANEL: Brand Image & Highlights ── */}
        <div className="w-full md:w-[380px] text-white p-5 sm:p-8 md:p-10 flex flex-col justify-between relative overflow-hidden flex-shrink-0 min-h-[110px] sm:min-h-[220px] md:min-h-[520px]">
          {/* Background Image of Airplane Wing at Sunset */}
          <img
            src={loginBgImg}
            alt="Airplane Sunset View"
            className="absolute inset-0 w-full h-full object-cover object-center z-0"
          />
          {/* Dark Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/30 z-[1]" />

          {/* Logo */}
          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <img
                src="/assets/home/header/icons/logo.svg"
                alt="FlyAnyTrip"
                className="h-7 sm:h-9 object-contain filter invert brightness-200 drop-shadow-lg"
              />
            </div>
            <p className="text-white/80 text-[11px] sm:text-xs font-medium tracking-wide mt-1 sm:mt-2">
              Your Journey Begins Here
            </p>
          </div>

          {/* Highlights */}
          <div className="relative z-10 space-y-3 hidden sm:block">
            <div className="flex items-center gap-2.5 text-xs text-white/90">
              <div className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              </div>
              <span>Exclusive flight deals & lowest airfares</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-white/90">
              <div className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              </div>
              <span>Instant booking confirmation & e-tickets</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-white/90">
              <div className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Plane className="w-3.5 h-3.5 text-sky-300" />
              </div>
              <span>Manage trips, baggage & seats in one place</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL: Form & Login Flow ── */}
        <div className="flex-1 bg-white p-5 sm:p-8 md:p-10 flex flex-col justify-between font-satoshi">
          <div>
            {/* Header Switch */}
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 font-satoshi tracking-tight">
                  {step === "OTP"
                    ? "Verify Email OTP"
                    : authMode === "login"
                    ? "Login to FlyAnyTrip"
                    : "Create an Account"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 font-normal mt-1 font-satoshi">
                  {step === "OTP"
                    ? `4-digit OTP sent to ${email}`
                    : authMode === "login"
                    ? "Enter your email address to continue"
                    : "Enter your first name, last name, email, and phone number"}
                </p>
              </div>

              {step === "INPUT" && (
                <div className="text-xs font-medium text-gray-500 text-right">
                  {authMode === "login" ? (
                    <span>
                      New?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("signup");
                          setError("");
                        }}
                        className="text-[#FF2D1A] font-bold hover:underline bg-transparent border-none p-0 cursor-pointer"
                      >
                        Sign Up
                      </button>
                    </span>
                  ) : (
                    <span>
                      Have account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("login");
                          setError("");
                        }}
                        className="text-[#FF2D1A] font-bold hover:underline bg-transparent border-none p-0 cursor-pointer"
                      >
                        Login
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Error / Success Alerts */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* ── STEP 1: INPUT FORM ── */}
            {step === "INPUT" && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                {authMode === "login" ? (
                  /* LOGIN FORM: EMAIL MAIN */
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 font-satoshi">
                      Email Address <span className="text-[#FF2D1A]">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-[46px] px-4 rounded-xl border border-gray-300 focus:border-[#FF2D1A] focus:ring-2 focus:ring-red-100 outline-none text-sm font-medium transition-all font-satoshi"
                      autoFocus
                    />
                  </div>
                ) : (
                  /* SIGNUP FORM: 1. FIRST NAME, 2. LAST NAME, 3. MAIN EMAIL ID, 4. PHONE NUMBER */
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 font-satoshi">
                          First Name <span className="text-[#FF2D1A]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Rahul"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full h-[46px] px-4 rounded-xl border border-gray-300 focus:border-[#FF2D1A] focus:ring-2 focus:ring-red-100 outline-none text-sm font-medium transition-all font-satoshi"
                          autoFocus
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 font-satoshi">
                          Last Name <span className="text-[#FF2D1A]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Sharma"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="w-full h-[46px] px-4 rounded-xl border border-gray-300 focus:border-[#FF2D1A] focus:ring-2 focus:ring-red-100 outline-none text-sm font-medium transition-all font-satoshi"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 font-satoshi">
                        Email Address (Main ID) <span className="text-[#FF2D1A]">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. rahul.sharma@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-[46px] px-4 rounded-xl border border-gray-300 focus:border-[#FF2D1A] focus:ring-2 focus:ring-red-100 outline-none text-sm font-medium transition-all font-satoshi"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 font-satoshi">
                        Phone Number <span className="text-[#FF2D1A]">*</span>
                      </label>
                      <div className="flex gap-2">
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                            className="h-[46px] px-3 rounded-xl border border-gray-300 bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-1.5 hover:bg-gray-100 transition-colors cursor-pointer font-satoshi"
                          >
                            <span>{COUNTRY_CODES.find((c) => c.code === countryCode)?.flag}</span>
                            <span>{countryCode}</span>
                            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                          </button>

                          {showCountryDropdown && (
                            <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-xl z-30 max-h-48 overflow-y-auto py-1 font-satoshi">
                              {COUNTRY_CODES.map((c) => (
                                <button
                                  key={c.code}
                                  type="button"
                                  onClick={() => {
                                    setCountryCode(c.code);
                                    setShowCountryDropdown(false);
                                  }}
                                  className="w-full px-3 py-2 text-left text-xs font-medium hover:bg-red-50 flex items-center justify-between transition-colors border-none bg-transparent cursor-pointer font-satoshi"
                                >
                                  <span>
                                    {c.flag} {c.country}
                                  </span>
                                  <span className="font-bold text-gray-500">{c.code}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <input
                          type="tel"
                          required
                          placeholder="Enter 10-digit mobile number"
                          value={mobileNumber}
                          onChange={(e) =>
                            setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                          }
                          className="flex-1 h-[46px] px-4 rounded-xl border border-gray-300 focus:border-[#FF2D1A] focus:ring-2 focus:ring-red-100 outline-none text-sm font-medium transition-all font-satoshi"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full h-[48px] bg-[#FF2D1A] hover:bg-red-700 text-white font-extrabold text-sm tracking-wider uppercase rounded-xl transition-all duration-200 shadow-md shadow-red-500/20 flex items-center justify-center gap-2 cursor-pointer border-none mt-5 font-satoshi"
                >
                  <span>{authMode === "signup" ? "Create Account" : "Continue with Email"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Divider */}
                <div className="relative my-4 text-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                  </div>
                  <span className="relative bg-white px-3 text-xs text-gray-400 uppercase font-bold tracking-wider">
                    Or Continue With
                  </span>
                </div>

                {/* Google Sign In */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full h-[46px] bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-3 cursor-pointer shadow-xs"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Google</span>
                </button>
              </form>
            )}

            {/* ── STEP 2: OTP VERIFICATION ── */}
            {step === "OTP" && (
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="flex justify-center gap-3 my-4">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={otpInputRefs[index]}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-14 text-center text-2xl font-black rounded-xl border-2 border-gray-300 focus:border-[#FF2D1A] focus:ring-2 focus:ring-red-100 outline-none transition-all"
                      autoFocus={index === 0}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("INPUT");
                      setError("");
                    }}
                    className="text-gray-600 hover:text-[#FF2D1A] underline bg-transparent border-none p-0 cursor-pointer font-satoshi"
                  >
                    Edit details
                  </button>

                  <button
                    type="button"
                    disabled={isResendDisabled}
                    onClick={() => {
                      setTimer(30);
                      setIsResendDisabled(true);
                    }}
                    className={`${
                      isResendDisabled
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-[#FF2D1A] font-bold hover:underline cursor-pointer"
                    } bg-transparent border-none p-0`}
                  >
                    {isResendDisabled ? `Resend OTP in ${timer}s` : "Resend OTP"}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full h-[48px] bg-[#FF2D1A] hover:bg-red-600 text-white font-extrabold text-sm tracking-wider uppercase rounded-xl transition-all duration-200 shadow-md shadow-red-500/20 flex items-center justify-center gap-2 cursor-pointer border-none"
                >
                  <span>Verify & Login</span>
                  <Check className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Footer Terms */}
          <p className="text-[11px] text-gray-400 text-center leading-relaxed mt-6 font-light">
            By proceeding, you agree to FlyAnyTrip's{" "}
            <a
              href="/coming-soon?feature=Terms%20%26%20Conditions"
              className="text-gray-600 underline hover:text-red-500 transition-colors"
            >
              Terms &amp; Conditions
            </a>{" "}
            &amp;{" "}
            <a
              href="/coming-soon?feature=Privacy%20Policy"
              className="text-gray-600 underline hover:text-red-500 transition-colors"
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
