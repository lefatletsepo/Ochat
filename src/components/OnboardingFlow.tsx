import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  Check, 
  Mail, 
  Calendar, 
  ChevronDown, 
  Camera, 
  Smartphone, 
  Smile, 
  Sparkles, 
  Lock, 
  Eye, 
  EyeOff, 
  Key, 
  Delete,
  Fingerprint,
  CheckCircle,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { doc, setDoc } from "firebase/firestore";
import { db, auth, googleProvider, signInWithPopup, handleFirestoreError, OperationType } from "../lib/firebase";

const profileAvatar = "/src/assets/images/profile_avatar_1783800497504.jpg";

interface OnboardingFlowProps {
  isDarkMode: boolean;
  accentColor: string;
  currentScreen: string;
  setCurrentScreen: (screen: string) => void;
  profileName: string;
  setProfileName: (val: string) => void;
  profileHandle: string;
  setProfileHandle: (val: string) => void;
  profileStatus: string;
  setProfileStatus: (val: string) => void;
  onComplete: () => void;
  triggerToast: (msg: string) => void;
}

export default function OnboardingFlow({
  isDarkMode,
  accentColor,
  currentScreen,
  setCurrentScreen,
  profileName,
  setProfileName,
  profileHandle,
  setProfileHandle,
  profileStatus,
  setProfileStatus,
  onComplete,
  triggerToast
}: OnboardingFlowProps) {
  
  // State variables for onboarding input fields
  const [countryCode, setCountryCode] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loginPin, setLoginPin] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerCountryCode, setRegisterCountryCode] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [resendTimer, setResendTimer] = useState(55);
  const [rememberMe, setRememberMe] = useState(true);
  
  // Profile edit fields
  const [nickname, setNickname] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("Male");
  
  // Create PIN states
  const [newPin, setNewPin] = useState("");
  
  // Fingerprint Scanning Simulation State
  const [fingerprintScanning, setFingerprintScanning] = useState(false);
  const [fingerprintPercent, setFingerprintPercent] = useState(0);

  // Countdown timer for OTP
  useEffect(() => {
    if (currentScreen === "otp_verification" && resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentScreen, resendTimer]);

  // Fingerprint scanning mock animation
  useEffect(() => {
    let interval: any;
    if (fingerprintScanning) {
      interval = setInterval(() => {
        setFingerprintPercent(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setFingerprintScanning(false);
            triggerToast("Fingerprint scanner complete!");
            setCurrentScreen("success");
            return 100;
          }
          return prev + 10;
        });
      }, 150);
    } else {
      setFingerprintPercent(0);
    }
    return () => clearInterval(interval);
  }, [fingerprintScanning]);

  // Handle auto redirection on Success page
  useEffect(() => {
    if (currentScreen === "success") {
      const timer = setTimeout(() => {
        onComplete();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  // Handle auto redirection from Splash loader
  useEffect(() => {
    if (currentScreen === "splash") {
      const timer = setTimeout(() => {
        const isRegistered = localStorage.getItem("hichat_registered") === "true";
        if (isRegistered) {
          onComplete();
        } else {
          setCurrentScreen("welcome");
        }
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  // Dial pad digit click handler
  const handleDialClick = (digit: string) => {
    if (currentScreen === "login_phone") {
      setPhoneNumber(prev => prev + digit);
    } else if (currentScreen === "login_pin") {
      if (loginPin.length < 4) setLoginPin(prev => prev + digit);
    } else if (currentScreen === "register_phone") {
      setRegisterPhone(prev => prev + digit);
    } else if (currentScreen === "otp_verification") {
      if (otpCode.length < 4) setOtpCode(prev => prev + digit);
    } else if (currentScreen === "create_pin") {
      if (newPin.length < 4) setNewPin(prev => prev + digit);
    }
  };

  const handleDialDelete = () => {
    if (currentScreen === "login_phone") {
      setPhoneNumber(prev => prev.slice(0, -1));
    } else if (currentScreen === "login_pin") {
      setLoginPin(prev => prev.slice(0, -1));
    } else if (currentScreen === "register_phone") {
      setRegisterPhone(prev => prev.slice(0, -1));
    } else if (currentScreen === "otp_verification") {
      setOtpCode(prev => prev.slice(0, -1));
    } else if (currentScreen === "create_pin") {
      setNewPin(prev => prev.slice(0, -1));
    }
  };

  const textBg = isDarkMode ? "bg-[#1E1E22] border-white/5 text-white" : "bg-gray-100 border-gray-200 text-gray-900";
  const labelColor = isDarkMode ? "text-white/40" : "text-gray-500";
  const cardBg = isDarkMode ? "bg-[#141417] border-white/5" : "bg-white border-gray-100 shadow-md";

  // Simulated numeric keypad layout
  const renderNumericKeypad = () => {
    return (
      <div className="mt-auto py-2 grid grid-cols-3 gap-y-3 gap-x-6 text-center select-none shrink-0 border-t border-white/5 pt-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
          <button
            key={num}
            onClick={() => handleDialClick(num)}
            className={`py-2 text-lg font-bold rounded-xl transition-all cursor-pointer active:scale-90 ${
              isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"
            }`}
          >
            {num}
          </button>
        ))}
        <div className="py-2 text-gray-400 font-bold"></div>
        <button
          onClick={() => handleDialClick("0")}
          className={`py-2 text-lg font-bold rounded-xl transition-all cursor-pointer active:scale-90 ${
            isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"
          }`}
        >
          0
        </button>
        <button
          onClick={handleDialDelete}
          className={`py-2 flex items-center justify-center rounded-xl transition-all cursor-pointer active:scale-90 text-red-500`}
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>
    );
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (user) {
        setProfileName(user.displayName || "Google User");
        const formattedHandle = "@" + (user.displayName || "user").toLowerCase().replace(/\s+/g, "_");
        setProfileHandle(formattedHandle);
        
        if (user.photoURL) {
          localStorage.setItem("hichat_profileAvatar", user.photoURL);
        }
        localStorage.setItem("hichat_registered", "true");
        
        // Save profile in Firestore users collection
        const userRef = doc(db, "users", user.uid);
        try {
          await setDoc(userRef, {
            uid: user.uid,
            name: user.displayName || "Google User",
            handle: formattedHandle,
            status: "Always available, just contact me 💌",
            avatarUrl: user.photoURL || "",
            updatedAt: new Date().toISOString()
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
        }
        
        triggerToast(`Welcome, ${user.displayName || "User"}!`);
        setCurrentScreen("success");
      }
    } catch (err) {
      console.error("Google login failed:", err);
      triggerToast("Failed to login with Google.");
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative">
      
      {/* ONBOARDING SCREENS ROUTING */}
      <AnimatePresence mode="wait">
        
        {/* SCREEN 1: SPLASH SCREEN */}
        {currentScreen === "splash" && (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-[#0F0F12] to-[#1D4ED8] text-white p-6 h-full"
          >
            {/* Smile Chat Bubble Logo */}
            <div className="h-24 w-24 bg-white text-blue-600 rounded-full flex items-center justify-center shadow-2xl relative animate-pulse">
              <Smile className="h-14 w-14" />
              {/* Outer floating visual circles */}
              <div className="absolute top-[-10px] right-[-15px] h-4 w-4 bg-blue-400 rounded-full opacity-60" />
              <div className="absolute bottom-[-5px] left-[-20px] h-6 w-6 bg-blue-300 rounded-full opacity-40 animate-bounce" />
            </div>
            
            <h1 className="text-3xl font-black mt-6 tracking-tight">Hichat</h1>
            <p className="text-xs text-blue-200 font-semibold tracking-widest uppercase mt-1">LefatleStudios</p>
            
            {/* Loading Dots */}
            <div className="flex items-center gap-2 mt-20">
              <span className="h-2.5 w-2.5 bg-white rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="h-2.5 w-2.5 bg-white rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="h-2.5 w-2.5 bg-white rounded-full animate-bounce" />
            </div>

            <button
              onClick={() => setCurrentScreen("welcome")}
              className="absolute bottom-10 px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-xs font-bold transition-all"
            >
              Skip Intro
            </button>
          </motion.div>
        )}

        {/* SCREEN 2: WELCOME ONBOARDING */}
        {currentScreen === "welcome" && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={`flex-1 flex flex-col p-6 justify-between h-full ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Decorative Floating Avatar collage */}
            <div className="relative h-1/2 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-blue-500/5 rounded-full filter blur-3xl scale-90" />
              
              {/* Profile Avatar Center */}
              <div className="relative h-28 w-28 rounded-full border-[4px] border-blue-500 shadow-2xl overflow-hidden animate-pulse">
                <img src={profileAvatar} className="h-full w-full object-cover" alt="Collage" referrerPolicy="no-referrer" />
              </div>
              
              {/* Floating Avatar Circles representing collage */}
              <div className="absolute top-12 left-10 h-12 w-12 rounded-full border-2 border-white shadow-md bg-rose-400 flex items-center justify-center font-bold text-white text-xs">ZK</div>
              <div className="absolute top-6 right-12 h-14 w-14 rounded-full border-2 border-white shadow-md bg-[#10B981] flex items-center justify-center font-bold text-white text-sm">NM</div>
              <div className="absolute bottom-8 left-14 h-16 w-16 rounded-full border-2 border-white shadow-lg bg-[#F59E0B] flex items-center justify-center font-bold text-white text-base">TL</div>
              <div className="absolute bottom-16 right-10 h-12 w-12 rounded-full border-2 border-white shadow-md bg-purple-500 flex items-center justify-center font-bold text-white text-xs">AS</div>
            </div>

            <div className="text-center space-y-4">
              <h1 className={`text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                Welcome to <span className="text-blue-500">Hichat!</span>
              </h1>
              <p className={`text-xs ${isDarkMode ? "text-white/60" : "text-gray-500"} leading-relaxed max-w-[280px] mx-auto`}>
                The best messenger and chat app of the century to make your day great! Enjoy high fidelity calls, secure chats, and customizable themes.
              </p>
            </div>

            <div className="mt-8">
              <button
                onClick={() => setCurrentScreen("landing_options")}
                className="w-full py-4 rounded-full text-white font-bold text-xs tracking-wide shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
                style={{ backgroundColor: accentColor }}
              >
                Get Started
              </button>
            </div>
          </motion.div>
        )}

        {/* SCREEN 3: LANDING OPTIONS ("Let's you in") */}
        {currentScreen === "landing_options" && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 flex flex-col p-6 h-full justify-between ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Header Toolbar */}
            <div className="flex items-center">
              <button
                onClick={() => setCurrentScreen("welcome")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>

            {/* Content area */}
            <div className="my-auto space-y-6 flex flex-col items-center">
              <div className="h-20 w-20 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center shadow-inner animate-pulse">
                <Smile className="h-10 w-10" />
              </div>

              <h2 className={`text-3xl font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                Let's you in
              </h2>

              <div className="w-full space-y-3">
                {/* Continuing with options */}
                <button
                  onClick={() => triggerToast("Facebook login is mock only")}
                  className={`w-full py-3.5 px-4 rounded-xl border flex items-center justify-center gap-3 text-xs font-bold transition-all cursor-pointer active:scale-[0.98] ${
                    isDarkMode ? "bg-white/5 border-white/5 hover:bg-white/10 text-white" : "bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-800"
                  }`}
                >
                  <span className="text-blue-600 font-sans font-extrabold text-sm">f</span>
                  <span>Continue with Facebook</span>
                </button>

                <button
                  onClick={handleGoogleSignIn}
                  className={`w-full py-3.5 px-4 rounded-xl border flex items-center justify-center gap-3 text-xs font-bold transition-all cursor-pointer active:scale-[0.98] ${
                    isDarkMode ? "bg-white/5 border-white/5 hover:bg-white/10 text-white" : "bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-800"
                  }`}
                >
                  <span className="text-red-500 font-sans font-extrabold text-sm">G</span>
                  <span>Continue with Google</span>
                </button>

                <button
                  onClick={() => triggerToast("Apple login is mock only")}
                  className={`w-full py-3.5 px-4 rounded-xl border flex items-center justify-center gap-3 text-xs font-bold transition-all cursor-pointer active:scale-[0.98] ${
                    isDarkMode ? "bg-white/5 border-white/5 hover:bg-white/10 text-white" : "bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-800"
                  }`}
                >
                  <span className="font-sans font-extrabold text-sm"></span>
                  <span>Continue with Apple</span>
                </button>
              </div>

              <div className="w-full flex items-center gap-2 text-xs text-gray-400">
                <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
                <span>or</span>
                <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
              </div>

              <button
                onClick={() => setCurrentScreen("login_phone")}
                className="w-full py-4 rounded-full text-white font-bold text-xs tracking-wide shadow-md transition-transform hover:scale-[1.01]"
                style={{ backgroundColor: accentColor }}
              >
                Sign in with Phone Number
              </button>
            </div>

            {/* Footer */}
            <div className="text-center py-2 text-xs">
              <span className="text-gray-400">Don't have an account? </span>
              <button onClick={() => setCurrentScreen("register_phone")} className="text-blue-500 font-bold hover:underline">
                Sign up
              </button>
            </div>
          </motion.div>
        )}

        {/* SCREEN 4: LOGIN PHONE */}
        {currentScreen === "login_phone" && (
          <motion.div
            key="login_phone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 flex flex-col p-5 h-full justify-between ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => setCurrentScreen("landing_options")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>

            {/* Main Form Area */}
            <div className="my-auto space-y-5">
              <div className="flex flex-col items-center mb-2">
                <div className="h-14 w-14 bg-blue-500 text-white rounded-full flex items-center justify-center mb-3">
                  <Smile className="h-8 w-8" />
                </div>
                <h3 className={`text-2xl font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                  Login to Your Account
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                    Phone Number
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className={`w-20 h-11 px-3 rounded-xl border outline-none text-xs font-bold text-center ${textBg}`}
                      placeholder="+27"
                    />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className={`flex-1 h-11 px-3.5 rounded-xl border outline-none text-xs font-semibold ${textBg}`}
                      placeholder="Phone Number"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe(!rememberMe)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                    />
                    <span className={`text-[11px] font-semibold ${isDarkMode ? "text-white/60" : "text-gray-600"}`}>
                      Remember me
                    </span>
                  </label>
                  
                  <button onClick={() => triggerToast("Demo: Type code 1234 on OTP screen")} className="text-[11px] font-bold text-blue-500 hover:underline">
                    Password Code Guide?
                  </button>
                </div>

                <button
                  onClick={() => {
                    if (!phoneNumber.trim()) {
                      triggerToast("Please enter a valid phone number");
                      return;
                    }
                    setCurrentScreen("login_pin");
                  }}
                  className="w-full py-3.5 rounded-full text-white font-bold text-xs shadow-md transition-all hover:opacity-95"
                  style={{ backgroundColor: accentColor }}
                >
                  Sign In
                </button>
              </div>
            </div>

          </motion.div>
        )}

        {/* SCREEN 5: LOGIN PIN */}
        {currentScreen === "login_pin" && (
          <motion.div
            key="login_pin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 flex flex-col p-5 h-full justify-between ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => setCurrentScreen("login_phone")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <div className="my-auto space-y-6 flex flex-col items-center">
              <h3 className={`text-2xl font-black text-center ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                Login to Your Account
              </h3>
              <p className={`text-xs text-center text-gray-400`}>
                Type PIN for {phoneNumber || "+1 (415) 367-2781"}
              </p>

              {/* Enter PIN dots representation */}
              <div className="flex items-center gap-4 py-4 justify-center">
                {[0, 1, 2, 3].map((idx) => {
                  const filled = loginPin.length > idx;
                  return (
                    <div 
                      key={idx}
                      className={`h-4.5 w-4.5 rounded-full border-2 transition-all ${
                        filled 
                          ? "bg-blue-500 border-blue-500 scale-110 shadow-lg" 
                          : (isDarkMode ? "border-white/10 bg-white/5" : "border-gray-300 bg-gray-50")
                      }`}
                    />
                  );
                })}
              </div>

              <button
                onClick={() => {
                  if (loginPin.length < 4) {
                    triggerToast("Enter 4-digit PIN");
                    return;
                  }
                  triggerToast("Logging you in...");
                  onComplete();
                }}
                className={`w-full max-w-[240px] py-3.5 rounded-full text-white font-bold text-xs shadow-md transition-all ${
                  loginPin.length === 4 ? "hover:opacity-95 cursor-pointer" : "opacity-40 cursor-not-allowed"
                }`}
                style={{ backgroundColor: accentColor }}
              >
                Sign In
              </button>
            </div>

            {/* Keypad */}
            {renderNumericKeypad()}
          </motion.div>
        )}

        {/* SCREEN 6: CREATE ACCOUNT REGISTER */}
        {currentScreen === "register_phone" && (
          <motion.div
            key="register_phone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 flex flex-col p-5 h-full justify-between ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => setCurrentScreen("landing_options")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <div className="my-auto space-y-4">
              <div className="flex flex-col items-center mb-2">
                <div className="h-12 w-12 bg-blue-500 text-white rounded-full flex items-center justify-center mb-2">
                  <Smile className="h-7 w-7" />
                </div>
                <h3 className={`text-2xl font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                  Create New Account
                </h3>
              </div>

              <div className="space-y-3">
                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    className={`w-full h-11 px-3.5 rounded-xl border outline-none text-xs font-semibold ${textBg}`}
                    placeholder="Full Name"
                  />
                </div>

                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                    Phone Number
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={registerCountryCode}
                      onChange={(e) => setRegisterCountryCode(e.target.value)}
                      className={`w-20 h-11 px-3 rounded-xl border outline-none text-xs font-bold text-center ${textBg}`}
                      placeholder="+27"
                    />
                    <input
                      type="tel"
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      className={`flex-grow h-11 px-3.5 rounded-xl border outline-none text-xs font-semibold ${textBg}`}
                      placeholder="Phone Number"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe(!rememberMe)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                    />
                    <span className={`text-[11px] font-semibold ${isDarkMode ? "text-white/60" : "text-gray-600"}`}>
                      Remember me
                    </span>
                  </label>
                </div>

                <button
                  onClick={() => {
                    if (!registerName.trim()) {
                      triggerToast("Please enter your name");
                      return;
                    }
                    if (!registerPhone.trim()) {
                      triggerToast("Please enter your phone number");
                      return;
                    }
                    setProfileName(registerName.trim());
                    // Copy phone to state so login view is synchronized
                    setPhoneNumber(registerPhone);
                    setCountryCode(registerCountryCode);
                    setCurrentScreen("otp_verification");
                  }}
                  className="w-full py-3.5 rounded-full text-white font-bold text-xs shadow-md transition-all hover:opacity-95"
                  style={{ backgroundColor: accentColor }}
                >
                  Sign Up
                </button>
              </div>
            </div>

          </motion.div>
        )}

        {/* SCREEN 7: OTP CODE VERIFICATION */}
        {currentScreen === "otp_verification" && (
          <motion.div
            key="otp_verification"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 flex flex-col p-5 h-full justify-between ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => setCurrentScreen("register_phone")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <div className="my-auto space-y-6 flex flex-col items-center">
              <h3 className={`text-2xl font-black text-center ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                OTP Code Verification
              </h3>
              <p className={`text-xs text-center text-gray-400 max-w-[260px] leading-relaxed`}>
                Code has been sent to <span className="text-blue-500 font-bold">{phoneNumber || registerPhone}</span>
              </p>

              {/* 4 square OTP boxes */}
              <div className="flex items-center gap-3.5 justify-center py-2">
                {[0, 1, 2, 3].map((idx) => {
                  const digit = otpCode[idx] || "";
                  const active = otpCode.length === idx;
                  return (
                    <div
                      key={idx}
                      className={`h-12 w-12 rounded-xl border-2 flex items-center justify-center text-lg font-black font-mono transition-all ${
                        active 
                          ? "border-blue-500 bg-blue-500/5 shadow-md" 
                          : (digit ? (isDarkMode ? "border-white/25 bg-white/5" : "border-gray-400 bg-gray-50") : (isDarkMode ? "border-white/10 bg-white/2" : "border-gray-200 bg-gray-50/50"))
                      }`}
                    >
                      {digit}
                    </div>
                  );
                })}
              </div>

              {/* Resend timer */}
              <p className="text-[11px] font-semibold text-gray-400">
                {resendTimer > 0 ? (
                  <span>Resend code in <span className="text-blue-500">{resendTimer}s</span></span>
                ) : (
                  <button 
                    onClick={() => {
                      setResendTimer(55);
                      triggerToast("Verification code resent!");
                    }} 
                    className="text-blue-500 hover:underline cursor-pointer"
                  >
                    Resend code now
                  </button>
                )}
              </p>

              <button
                onClick={() => {
                  if (otpCode.length < 4) {
                    triggerToast("Please type 4 digit code");
                    return;
                  }
                  triggerToast("OTP verified successfully");
                  setCurrentScreen("fill_profile");
                }}
                className={`w-full py-3.5 rounded-full text-white font-bold text-xs shadow-md transition-all ${
                  otpCode.length === 4 ? "hover:opacity-95" : "opacity-45 cursor-not-allowed"
                }`}
                style={{ backgroundColor: accentColor }}
              >
                Verify
              </button>
            </div>

            {/* Keypad */}
            {renderNumericKeypad()}
          </motion.div>
        )}

        {/* SCREEN 8: FILL YOUR PROFILE */}
        {currentScreen === "fill_profile" && (
          <motion.div
            key="fill_profile"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={`flex-1 flex flex-col p-5 h-full justify-between overflow-y-auto scrollbar-none ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Top Header */}
            <div className="flex items-center shrink-0 mb-4">
              <button
                onClick={() => setCurrentScreen("otp_verification")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className={`text-base font-black ml-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                Fill Your Profile
              </h2>
            </div>

            {/* Form */}
            <div className="space-y-5 flex-1 pb-4">
              
              {/* Avatar Selector block */}
              <div className="flex flex-col items-center py-2">
                <div className="relative">
                  <div className={`h-24 w-24 rounded-full overflow-hidden border-[3px] shadow-lg ${isDarkMode ? "border-white/10" : "border-gray-200"}`}>
                    <img src={profileAvatar} className="h-full w-full object-cover" alt="Profile" referrerPolicy="no-referrer" />
                  </div>
                  <button 
                    onClick={() => triggerToast("Avatar updated with mockup face")}
                    className="absolute bottom-0 right-0 h-8 w-8 bg-blue-500 rounded-full border-2 border-white dark:border-[#0F0F12] flex items-center justify-center text-white shadow-md cursor-pointer active:scale-90"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider mt-3 ${labelColor}`}>
                  {profileName || "Your Name"}
                </span>
              </div>

              {/* Form Input fields */}
              <div className="space-y-3.5">
                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className={`w-full h-10 px-3.5 rounded-xl border outline-none text-xs font-semibold ${textBg}`}
                    placeholder="Name"
                  />
                </div>

                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                    Nickname
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className={`w-full h-10 px-3.5 rounded-xl border outline-none text-xs font-semibold ${textBg}`}
                    placeholder="Nickname"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                      Date of Birth
                    </label>
                    <div className={`flex items-center gap-2 h-10 px-3 rounded-xl border ${textBg}`}>
                      <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                      <input
                        type="text"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="bg-transparent w-full outline-none border-none text-[11px] font-semibold"
                        placeholder="YYYY-MM-DD"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                      Gender
                    </label>
                    <div className={`flex items-center justify-between h-10 px-3.5 rounded-xl border cursor-pointer ${textBg}`}
                      onClick={() => {
                        const next = gender === "Male" ? "Female" : "Male";
                        setGender(next);
                        triggerToast(`Gender updated to ${next}`);
                      }}
                    >
                      <span className="text-[11px] font-semibold">{gender}</span>
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${labelColor}`}>
                    Email Address
                  </label>
                  <div className={`flex items-center gap-2 h-10 px-3.5 rounded-xl border ${textBg}`}>
                    <Mail className="h-4 w-4 text-gray-400 shrink-0" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-transparent flex-grow outline-none border-none text-xs font-semibold"
                      placeholder="example@gmail.com"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Continue CTA button */}
            <div className="pt-2 shrink-0">
              <button
                onClick={() => {
                  if (!profileName.trim()) {
                    triggerToast("Name cannot be empty");
                    return;
                  }
                  setProfileHandle("@" + nickname.toLowerCase().trim());
                  setCurrentScreen("create_pin");
                }}
                className="w-full py-3.5 rounded-full text-white font-bold text-xs shadow-md transition-all hover:opacity-95"
                style={{ backgroundColor: accentColor }}
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {/* SCREEN 9: CREATE PIN */}
        {currentScreen === "create_pin" && (
          <motion.div
            key="create_pin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 flex flex-col p-5 h-full justify-between ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => setCurrentScreen("fill_profile")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <div className="my-auto space-y-5 flex flex-col items-center">
              <h3 className={`text-2xl font-black text-center ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                Create New PIN
              </h3>
              <p className={`text-xs text-center text-gray-400 max-w-[240px] leading-relaxed`}>
                Add a PIN number to make your account more secure.
              </p>

              {/* enter Pin boxes */}
              <div className="flex items-center gap-3.5 justify-center py-2">
                {[0, 1, 2, 3].map((idx) => {
                  const val = newPin[idx] || "";
                  const active = newPin.length === idx;
                  return (
                    <div
                      key={idx}
                      className={`h-11 w-11 rounded-xl border-2 flex items-center justify-center text-lg font-black font-mono transition-all ${
                        active 
                          ? "border-blue-500 bg-blue-500/5 shadow-md" 
                          : (val ? (isDarkMode ? "border-white/30 bg-white/5" : "border-gray-400 bg-gray-50") : (isDarkMode ? "border-white/10 bg-white/2" : "border-gray-200 bg-gray-50/50"))
                      }`}
                    >
                      {val ? "●" : ""}
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  if (newPin.length < 4) {
                    triggerToast("Please enter 4-digit PIN");
                    return;
                  }
                  triggerToast("PIN saved securely");
                  setCurrentScreen("set_fingerprint");
                }}
                className={`w-full py-3.5 rounded-full text-white font-bold text-xs shadow-md transition-all ${
                  newPin.length === 4 ? "hover:opacity-95" : "opacity-45 cursor-not-allowed"
                }`}
                style={{ backgroundColor: accentColor }}
              >
                Continue
              </button>
            </div>

            {/* Keypad */}
            {renderNumericKeypad()}
          </motion.div>
        )}

        {/* SCREEN 10: SET FINGERPRINT */}
        {currentScreen === "set_fingerprint" && (
          <motion.div
            key="set_fingerprint"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={`flex-1 flex flex-col p-6 h-full justify-between ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => setCurrentScreen("create_pin")}
                className={`p-2 rounded-full ${isDarkMode ? "hover:bg-white/5 text-white" : "hover:bg-gray-100 text-gray-800"}`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className={`text-base font-black ml-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                Set Your Fingerprint
              </h2>
            </div>

            {/* Scanner Area */}
            <div className="my-auto space-y-6 flex flex-col items-center justify-center">
              <p className={`text-xs text-center ${isDarkMode ? "text-white/60" : "text-gray-500"} max-w-[240px] leading-relaxed`}>
                Add a fingerprint to make your account more secure and enable quick unlock.
              </p>

              {/* Fingerprint Interactive Sensor Button */}
              <div className="relative py-8">
                {/* Glowing pulsing waves */}
                <div className={`absolute inset-0 rounded-full bg-blue-500/10 blur-xl scale-125 transition-all duration-1000 ${fingerprintScanning ? "animate-ping" : "animate-pulse"}`} />
                
                <button
                  onMouseDown={() => setFingerprintScanning(true)}
                  onMouseUp={() => setFingerprintScanning(false)}
                  onMouseLeave={() => setFingerprintScanning(false)}
                  onTouchStart={() => setFingerprintScanning(true)}
                  onTouchEnd={() => setFingerprintScanning(false)}
                  className={`h-36 w-36 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl relative transition-all duration-300 cursor-pointer ${
                    fingerprintScanning 
                      ? "bg-blue-500/15 border-blue-500 scale-95" 
                      : (isDarkMode ? "bg-white/5 border-white/10 text-blue-500 hover:bg-white/10" : "bg-gray-50 border-gray-200 text-blue-600 hover:bg-gray-100")
                  }`}
                  title="HOLD TO SCAN"
                >
                  <Fingerprint className={`h-20 w-20 ${fingerprintScanning ? "text-blue-400 scale-105 animate-pulse" : "text-blue-500"}`} />
                  
                  {/* Sliding scanning green line indicator */}
                  {fingerprintScanning && (
                    <motion.div 
                      initial={{ top: "10%" }}
                      animate={{ top: "85%" }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                      className="absolute left-[10%] right-[10%] h-0.5 bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)] z-20 pointer-events-none"
                    />
                  )}
                </button>
              </div>

              {/* Feedback */}
              <div className="text-center h-10">
                {fingerprintScanning ? (
                  <div className="space-y-1">
                    <p className="text-xs font-black text-emerald-500 animate-pulse">Scanning: {fingerprintPercent}%</p>
                    <p className="text-[10px] text-gray-400">Keep holding your finger on the sensor</p>
                  </div>
                ) : (
                  <p className="text-xs font-bold text-gray-400 animate-bounce">
                    👉 HOLD & PRESS the sensor above 👈
                  </p>
                )}
              </div>
            </div>

            {/* Skip & Continue buttons */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setCurrentScreen("success")}
                className={`flex-1 py-3.5 rounded-full text-xs font-bold transition-all border ${
                  isDarkMode ? "bg-white/5 border-white/5 text-white/80 hover:bg-white/10" : "bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Skip
              </button>
              <button
                onClick={() => {
                  triggerToast("Please hold the sensor to scan your fingerprint!");
                }}
                className="flex-1 py-3.5 rounded-full text-white font-bold text-xs shadow-md transition-all hover:opacity-95"
                style={{ backgroundColor: accentColor }}
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {/* SCREEN 11: CONGRATULATIONS SUCCESS MODAL */}
        {currentScreen === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`flex-1 flex flex-col items-center justify-center p-6 h-full text-center ${
              isDarkMode ? "bg-[#0F0F12]" : "bg-white"
            }`}
          >
            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-full bg-emerald-500/15 blur-2xl animate-pulse scale-125" />
              <div className="h-28 w-28 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-2xl relative">
                <Check className="h-16 w-16 stroke-[3]" />
              </div>
            </div>

            <h2 className={`text-2xl font-black mb-3 tracking-tight ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              Congratulations!
            </h2>
            <p className={`text-xs ${isDarkMode ? "text-white/60" : "text-gray-500"} max-w-[250px] leading-relaxed mx-auto mb-10`}>
              Your account is ready to use. You will be redirected to the home page in a few seconds.
            </p>

            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">
                Booting Hichat
              </span>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
