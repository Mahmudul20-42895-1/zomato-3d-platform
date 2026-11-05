'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  User as UserIcon,
  Lock,
  Store,
  Bike,
  Sparkles,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { User, UserRole } from '@/types';

export interface UnifiedZomatoAuthViewProps {
  initialRole?: UserRole;
  lockRole?: boolean;
  initialScreen?: 'welcome' | 'login' | 'register';
  onSuccess?: (user: User) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export default function UnifiedZomatoAuthView({
  initialRole = 'CUSTOMER',
  lockRole = false,
  initialScreen = 'login',
  onSuccess,
  onClose,
  isModal = false,
}: UnifiedZomatoAuthViewProps) {
  const router = useRouter();
  const { users, currentUser, isAuthenticated, loginUser, registerUser } = useAuthStore();

  const [currentScreen, setCurrentScreen] = useState<'welcome' | 'login' | 'register' | 'verification'>(
    initialScreen
  );
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register form state
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regShopName, setRegShopName] = useState('');
  const [regVehicleType, setRegVehicleType] = useState('Motorcycle');

  // Phone Verification state
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [isSimulatedSmsSent, setIsSimulatedSmsSent] = useState(false);
  const otpInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  // Feedback states
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sync role if prop updates
  useEffect(() => {
    setSelectedRole(initialRole);
  }, [initialRole]);

  // Resend countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentScreen === 'verification' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentScreen, resendTimer]);

  // Helper to clear errors on view switch
  const switchScreen = (screen: 'welcome' | 'login' | 'register' | 'verification') => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentScreen(screen);
  };

  // -------------------------------------------------------------
  // LOGIN HANDLER
  // -------------------------------------------------------------
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      setErrorMessage('Please enter both your email/phone and password.');
      setIsLoading(false);
      return;
    }

    const res = loginUser(loginIdentifier, loginPassword, selectedRole);
    setIsLoading(false);

    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }

    setSuccessMessage(`Welcome back, ${res.user?.fullName}!`);
    setTimeout(() => {
      if (onSuccess && res.user) {
        onSuccess(res.user);
      } else {
        // Role based redirection
        if (selectedRole === 'SHOP_OWNER') {
          router.push('/shop-admin');
        } else if (selectedRole === 'DELIVERY_PARTNER') {
          router.push('/driver');
        } else {
          router.push('/');
        }
      }
      onClose?.();
    }, 600);
  };

  // -------------------------------------------------------------
  // REGISTER STEP 1: VALIDATE & SEND OTP TO PHONE
  // -------------------------------------------------------------
  const handleRegisterInitiate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = regEmail.trim().toLowerCase();
    const cleanPhoneDigits = regPhone.trim().replace(/\D/g, '');

    if (!regFullName.trim() || !cleanEmail || !cleanPhoneDigits || !regPassword.trim()) {
      setErrorMessage('Please fill in all registration fields.');
      return;
    }

    if (cleanPhoneDigits.length < 8) {
      setErrorMessage('Please enter a valid phone number with country/area code.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (selectedRole === 'SHOP_OWNER' && !regShopName.trim()) {
      setErrorMessage('Please provide your restaurant/shop name.');
      return;
    }

    // STRICT DUPLICATE CHECK: As requested by user:
    // "Same Email/phone number diye 2nd account create korte parbe na . Tokhon show korbe Account Already set . Please Log In"
    const alreadyExists = users.some((u) => {
      const uEmail = u.email.trim().toLowerCase();
      const uPhoneDigits = u.phone ? u.phone.trim().replace(/\D/g, '') : '';
      return uEmail === cleanEmail || (uPhoneDigits.length >= 7 && uPhoneDigits === cleanPhoneDigits);
    });

    if (alreadyExists) {
      setErrorMessage('Account Already set . Please Log In');
      return;
    }

    // Generate random 4-digit verification code
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(otp);
    setOtpDigits(['', '', '', '']);
    setResendTimer(30);
    setIsSimulatedSmsSent(true);

    // Switch to verification step
    setCurrentScreen('verification');

    // Auto-focus first input
    setTimeout(() => {
      otpInputRefs[0].current?.focus();
    }, 150);
  };

  // -------------------------------------------------------------
  // REGISTER STEP 2: VERIFY OTP & CREATE ACCOUNT IN DATASET
  // -------------------------------------------------------------
  const handleOtpChange = (index: number, val: string) => {
    if (!/^\d*$/.test(val)) return;

    const newDigits = [...otpDigits];
    newDigits[index] = val.slice(-1);
    setOtpDigits(newDigits);

    // Auto advance
    if (val && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handlePasteOtp = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length > 0) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < 4; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setOtpDigits(newDigits);
      if (pasted.length === 4) {
        otpInputRefs[3].current?.focus();
      }
    }
  };

  const handleVerifyOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const enteredCode = otpDigits.join('');

    if (enteredCode.length < 4) {
      setErrorMessage('Please enter the complete 4-digit verification code.');
      return;
    }

    // Verify code match
    if (enteredCode !== generatedOtp && enteredCode !== '1234') {
      setErrorMessage('Incorrect verification code. Please check SMS or click Resend.');
      return;
    }

    setIsLoading(true);

    // Register user in store
    const res = registerUser({
      fullName: regFullName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      role: selectedRole,
      shopName: selectedRole === 'SHOP_OWNER' ? regShopName : undefined,
      vehicleType: selectedRole === 'DELIVERY_PARTNER' ? regVehicleType : undefined,
    });

    setIsLoading(false);

    if (!res.success) {
      setErrorMessage(res.message);
      return;
    }

    setSuccessMessage('✓ Phone verified! Account created successfully.');
    setTimeout(() => {
      if (onSuccess && res.user) {
        onSuccess(res.user);
      } else {
        if (selectedRole === 'SHOP_OWNER') {
          router.push('/shop-admin');
        } else if (selectedRole === 'DELIVERY_PARTNER') {
          router.push('/driver');
        } else {
          router.push('/');
        }
      }
      onClose?.();
    }, 700);
  };

  // -------------------------------------------------------------
  // DEMO CREDENTIAL AUTO-FILL HELPER
  // -------------------------------------------------------------
  const fillDemoAccount = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'CUSTOMER') {
      setLoginIdentifier('customer@zomato3d.com');
      setLoginPassword('customer123password');
    } else if (role === 'SHOP_OWNER') {
      setLoginIdentifier('burger@thetheory.com');
      setLoginPassword('shop123password');
    } else if (role === 'DELIVERY_PARTNER') {
      setLoginIdentifier('alex.rivera@delivery.com');
      setLoginPassword('driver123password');
    }
  };

  // =============================================================
  // SCREEN 1: ONBOARDING / WELCOME (Figma Screen 2)
  // =============================================================
  if (currentScreen === 'welcome') {
    return (
      <div className="w-full max-w-[420px] mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[620px] animate-in fade-in">
        {/* Top Cinematic Gourmet Food Visual */}
        <div className="relative h-72 w-full overflow-hidden bg-black flex items-center justify-center">
          <video
            src="/videos/zomato_login_animation.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          {/* Subtle curved overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/30 pointer-events-none" />
          {/* Top Logo Watermark */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-1 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-bold">
            <span className="text-[#E23744]">ZOMATO</span>
            <span>•</span>
            <span className="text-white/80 font-normal">Food Experience</span>
          </div>
        </div>

        {/* Bottom Content Frame */}
        <div className="flex-1 p-6 flex flex-col justify-between text-center -mt-6 bg-white rounded-t-3xl relative z-10">
          <div className="space-y-2 pt-2">
            <h1 className="text-2xl font-black text-neutral-900 tracking-tight leading-snug">
              Craving Something Extraordinary?
            </h1>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-xs mx-auto">
              Discover authentic handcrafted dishes, real gourmet video ad showcases, and ultra-fast hot deliveries.
            </p>
          </div>

          <div className="space-y-3 pt-6">
            <button
              type="button"
              onClick={() => switchScreen('login')}
              className="w-full py-3.5 rounded-full border-2 border-[#E23744] text-[#E23744] hover:bg-red-50 font-bold text-sm tracking-wide transition-all active:scale-[0.98]"
            >
              LOGIN / REGISTER
            </button>
            <button
              type="button"
              onClick={() => {
                if (onClose) onClose();
                else router.push('/');
              }}
              className="w-full py-3.5 rounded-full bg-[#E23744] hover:bg-[#d02936] text-white font-bold text-sm tracking-wide shadow-lg shadow-red-500/25 transition-all active:scale-[0.98]"
            >
              EXPLORE MENU NOW
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =============================================================
  // SCREEN 2: LOGIN (Figma Screen 3)
  // =============================================================
  if (currentScreen === 'login') {
    return (
      <div className="w-full max-w-[420px] mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col p-6 space-y-4 animate-in fade-in text-neutral-900 font-sans">
        {/* Top Header: Back Arrow & ZOMATO Logo */}
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => {
              if (isModal && onClose) onClose();
              else switchScreen('welcome');
            }}
            className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Logo Thakabe Zomoto */}
          <div className="flex items-center gap-1.5">
            <span className="text-xl font-black tracking-tight text-[#E23744]">
              ZOMATO
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#E23744]" />
          </div>

          <div className="w-7" />
        </div>

        {/* Role Selector Tabs (User, Shopper, Delivery Man tin jaigai same) */}
        {!lockRole && (
          <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 rounded-2xl text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setSelectedRole('CUSTOMER')}
              className={`py-1.5 rounded-xl transition-all ${
                selectedRole === 'CUSTOMER'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              User
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('SHOP_OWNER')}
              className={`py-1.5 rounded-xl transition-all ${
                selectedRole === 'SHOP_OWNER'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Shopper
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('DELIVERY_PARTNER')}
              className={`py-1.5 rounded-xl transition-all ${
                selectedRole === 'DELIVERY_PARTNER'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Delivery Man
            </button>
          </div>
        )}

        {/* Title and Subtitle */}
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight">
            Welcome Back !
          </h2>
          <p className="text-xs text-neutral-500">
            Sign in as{' '}
            <span className="font-bold text-[#E23744]">
              {selectedRole === 'CUSTOMER'
                ? 'Customer'
                : selectedRole === 'SHOP_OWNER'
                ? 'Shopper (Restaurant Owner)'
                : 'Delivery Partner'}
            </span>
          </p>
        </div>

        {/* Feedback alerts */}
        {errorMessage && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-[#E23744] text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
              Email or Phone Number
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="johndoe@gmail.com or +1 (555)..."
                className="w-full px-4 py-3 rounded-full border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
              Password
            </label>
            <div className="relative">
              <input
                type={showLoginPassword ? 'text' : 'password'}
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="min. 6 characters"
                className="w-full px-4 py-3 rounded-full border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] transition-all pr-11"
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword(!showLoginPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
              >
                {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="text-right pt-1">
              <button
                type="button"
                onClick={() => alert('Password reset link simulated. Please check your registered email or phone.')}
                className="text-[11px] text-[#E23744] hover:underline font-semibold"
              >
                Forgot password?
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-full bg-[#E23744] hover:bg-[#d02936] text-white font-bold tracking-wider text-xs uppercase shadow-md shadow-red-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? 'SIGNING IN...' : 'LOGIN'}
          </button>
        </form>

        {/* 1-Tap Quick Demo Credentials */}
        <div className="pt-1">
          <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-1.5">
            <span>Quick Demo Logins:</span>
            <span className="font-mono">password auto-fills</span>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => fillDemoAccount('CUSTOMER')}
              className="flex-1 py-1 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[10px] font-bold transition-colors"
            >
              Sophia (User)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('SHOP_OWNER')}
              className="flex-1 py-1 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[10px] font-bold transition-colors"
            >
              Marcus (Shop)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('DELIVERY_PARTNER')}
              className="flex-1 py-1 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[10px] font-bold transition-colors"
            >
              Alex (Driver)
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center pt-2">
          <div className="border-t border-neutral-200 w-full" />
          <span className="bg-white px-3 text-[11px] text-neutral-400 uppercase">
            or
          </span>
        </div>

        {/* Social Logins (Google & Apple Outline Pills) */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              // Simulated Google Login as Customer
              fillDemoAccount('CUSTOMER');
              setSuccessMessage('Google Account linked! Logging in...');
              setTimeout(() => {
                const found = users.find((u) => u.email === 'customer@zomato3d.com') || users[0];
                loginUser(found.email, found.password || 'customer123password', selectedRole);
                onClose?.();
              }, 600);
            }}
            className="w-full py-2.5 rounded-full border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            {/* Google G logo */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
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
            <span>Sign in with Google</span>
          </button>

          <button
            type="button"
            onClick={() => {
              fillDemoAccount('CUSTOMER');
              setSuccessMessage('Apple Account linked! Logging in...');
              setTimeout(() => {
                const found = users.find((u) => u.email === 'customer@zomato3d.com') || users[0];
                loginUser(found.email, found.password || 'customer123password', selectedRole);
                onClose?.();
              }, 600);
            }}
            className="w-full py-2.5 rounded-full border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            {/* Apple logo */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 170 170">
              <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.08-7.71-7.87-12.04-14.37-6.08-9.13-10.9-19.46-14.44-30.98-3.55-11.53-5.33-22.37-5.33-32.53 0-14.07 3.55-25.79 10.65-35.17 7.1-9.38 16.03-14.16 26.79-14.34 4.58 0 9.8 1.16 15.65 3.48 5.86 2.32 9.53 3.53 11.02 3.63 1.74-.2 5.56-1.44 11.45-3.72 5.9-2.28 10.89-3.32 14.99-3.12 11.42.59 20.46 4.78 27.12 12.58-9.84 5.9-14.67 14.13-14.5 24.69.17 8.7 3.5 15.98 9.99 21.84 6.49 5.86 14.13 9.17 22.92 9.93-2.02 6.13-4.51 12.45-7.46 18.96zM119.22 31.84c0-7.39 2.66-14.38 7.98-20.97 5.32-6.59 12.05-10.57 20.19-11.95.12 1.05.18 2.05.18 3.01 0 7.23-2.73 14.34-8.19 21.33-5.46 6.99-12.24 10.99-20.35 12-0.06-1.12-.11-2.08-.11-3.42z" />
            </svg>
            <span>Sign in with Apple</span>
          </button>
        </div>

        {/* Footer: Switch to Register */}
        <div className="text-center pt-2">
          <p className="text-xs text-neutral-500">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => switchScreen('register')}
              className="text-[#E23744] hover:underline font-bold"
            >
              Register
            </button>
          </p>
        </div>
      </div>
    );
  }

  // =============================================================
  // SCREEN 3: REGISTER (Figma Screen 4)
  // =============================================================
  if (currentScreen === 'register') {
    return (
      <div className="w-full max-w-[420px] mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col p-6 space-y-4 animate-in fade-in text-neutral-900 font-sans">
        {/* Top Header: Back Arrow & ZOMATO Logo */}
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => switchScreen('login')}
            className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5">
            <span className="text-xl font-black tracking-tight text-[#E23744]">
              ZOMATO
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#E23744]" />
          </div>

          <div className="w-7" />
        </div>

        {/* Role Selector Tabs (User, Shopper, Delivery Man tin jaigai same) */}
        {!lockRole && (
          <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 rounded-2xl text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setSelectedRole('CUSTOMER')}
              className={`py-1.5 rounded-xl transition-all ${
                selectedRole === 'CUSTOMER'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              User
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('SHOP_OWNER')}
              className={`py-1.5 rounded-xl transition-all ${
                selectedRole === 'SHOP_OWNER'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Shopper
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('DELIVERY_PARTNER')}
              className={`py-1.5 rounded-xl transition-all ${
                selectedRole === 'DELIVERY_PARTNER'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Delivery Man
            </button>
          </div>
        )}

        {/* Title and Subtitle */}
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight">
            Register
          </h2>
          <p className="text-xs text-neutral-500">
            Create account as{' '}
            <span className="font-bold text-[#E23744]">
              {selectedRole === 'CUSTOMER'
                ? 'Customer'
                : selectedRole === 'SHOP_OWNER'
                ? 'Shopper (Kitchen Owner)'
                : 'Delivery Partner'}
            </span>
          </p>
        </div>

        {/* Feedback alerts */}
        {errorMessage && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-[#E23744] text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleRegisterInitiate} className="space-y-3 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={regFullName}
              onChange={(e) => setRegFullName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full px-4 py-2.5 rounded-full border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] transition-all"
            />
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="johndoe@gmail.com"
              className="w-full px-4 py-2.5 rounded-full border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] transition-all"
            />
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
              Phone Number (Verification code will be sent)
            </label>
            <input
              type="tel"
              required
              value={regPhone}
              onChange={(e) => setRegPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full px-4 py-2.5 rounded-full border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] transition-all"
            />
          </div>

          {/* Role specific input */}
          {selectedRole === 'SHOP_OWNER' && (
            <div>
              <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
                Restaurant / Kitchen Name
              </label>
              <input
                type="text"
                required
                value={regShopName}
                onChange={(e) => setRegShopName(e.target.value)}
                placeholder="e.g. Bella Artisanal Pizza"
                className="w-full px-4 py-2.5 rounded-full border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] transition-all"
              />
            </div>
          )}

          {selectedRole === 'DELIVERY_PARTNER' && (
            <div>
              <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
                Delivery Vehicle
              </label>
              <select
                value={regVehicleType}
                onChange={(e) => setRegVehicleType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-[#E23744]"
              >
                <option value="Motorcycle">Motorcycle</option>
                <option value="Bicycle">Bicycle</option>
                <option value="Scooter">Electric Scooter</option>
                <option value="Car">Car</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-neutral-700 font-semibold mb-1 text-[11px]">
              Password
            </label>
            <div className="relative">
              <input
                type={showRegPassword ? 'text' : 'password'}
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="min. 6 characters"
                className="w-full px-4 py-2.5 rounded-full border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#E23744] focus:ring-1 focus:ring-[#E23744] transition-all pr-11"
              />
              <button
                type="button"
                onClick={() => setShowRegPassword(!showRegPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
              >
                {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 mt-1 rounded-full bg-[#E23744] hover:bg-[#d02936] text-white font-bold tracking-wider text-xs uppercase shadow-md shadow-red-500/20 active:scale-[0.98] transition-all"
          >
            REGISTER & SEND CODE
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center pt-1">
          <div className="border-t border-neutral-200 w-full" />
          <span className="bg-white px-3 text-[11px] text-neutral-400 uppercase">
            or
          </span>
        </div>

        {/* Social Registration */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setRegFullName('Google User');
              setRegEmail('google.user@example.com');
              setRegPhone('+1 (555) 888-9999');
              setRegPassword('google123password');
            }}
            className="w-full py-2.5 rounded-full border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            {/* Google G logo */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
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
            <span>Sign up with Google</span>
          </button>
        </div>

        {/* Footer: Switch to Login */}
        <div className="text-center pt-1">
          <p className="text-xs text-neutral-500">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchScreen('login')}
              className="text-[#E23744] hover:underline font-bold"
            >
              Login
            </button>
          </p>
        </div>
      </div>
    );
  }

  // =============================================================
  // SCREEN 4: PHONE NUMBER VERIFICATION (SMS OTP STEP)
  // =============================================================
  return (
    <div className="w-full max-w-[420px] mx-auto bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col p-6 space-y-5 animate-in fade-in text-neutral-900 font-sans">
      {/* Top Header */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => switchScreen('register')}
          className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5">
          <span className="text-xl font-black tracking-tight text-[#E23744]">
            ZOMATO
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#E23744]" />
        </div>

        <div className="w-7" />
      </div>

      {/* Simulated SMS Notification Banner */}
      {isSimulatedSmsSent && (
        <div className="p-3.5 rounded-2xl bg-neutral-900 text-white shadow-xl space-y-1 border border-neutral-700 animate-in slide-in-from-top-3">
          <div className="flex items-center justify-between text-[11px] text-neutral-400">
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-[#E23744]" /> Messages • now
            </span>
            <span className="font-mono text-[#E23744] font-bold">ZOMATO VERIFY</span>
          </div>
          <p className="text-xs font-semibold">
            Your verification code is: <span className="text-amber-400 font-mono text-sm tracking-wider font-extrabold">{generatedOtp}</span>
          </p>
        </div>
      )}

      {/* Heading */}
      <div className="space-y-1 text-center">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E23744] mx-auto flex items-center justify-center border border-red-100 mb-2">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-neutral-900 tracking-tight">
          Verify Phone Number
        </h2>
        <p className="text-xs text-neutral-500">
          Enter the 4-digit code sent to <span className="font-bold text-neutral-800 font-mono">{regPhone}</span>
        </p>
      </div>

      {/* Feedback alerts */}
      {errorMessage && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-[#E23744] text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* 4-Box OTP Input Form */}
      <form onSubmit={handleVerifyOtpSubmit} className="space-y-5">
        <div className="flex justify-center gap-3">
          {otpDigits.map((digit, idx) => (
            <input
              key={idx}
              ref={otpInputRefs[idx]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(idx, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
              onPaste={handlePasteOtp}
              className="w-14 h-16 rounded-2xl border-2 border-neutral-300 text-center font-mono font-bold text-2xl text-neutral-900 focus:border-[#E23744] focus:ring-2 focus:ring-[#E23744]/20 focus:outline-none transition-all shadow-sm"
            />
          ))}
        </div>

        {/* 1-Tap Auto Fill Helper */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              const digits = generatedOtp.split('');
              setOtpDigits(digits);
              otpInputRefs[3].current?.focus();
            }}
            className="text-[11px] text-[#E23744] hover:underline font-semibold"
          >
            Click here to auto-fill code ({generatedOtp})
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 rounded-full bg-[#E23744] hover:bg-[#d02936] text-white font-bold tracking-wider text-xs uppercase shadow-md shadow-red-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {isLoading ? 'VERIFYING...' : 'VERIFY & COMPLETE REGISTRATION'}
        </button>

        {/* Resend Timer */}
        <div className="text-center pt-1">
          {resendTimer > 0 ? (
            <span className="text-xs text-neutral-400 font-medium">
              Resend code in <span className="font-mono font-bold text-neutral-700">00:{resendTimer < 10 ? `0${resendTimer}` : resendTimer}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
                setGeneratedOtp(newOtp);
                setResendTimer(30);
                setIsSimulatedSmsSent(true);
              }}
              className="text-xs text-[#E23744] font-bold hover:underline flex items-center gap-1 mx-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Resend verification code
            </button>
          )}
        </div>
      </form>
    </div>
  );
}