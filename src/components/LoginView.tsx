import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, Sparkles, Activity, ShieldCheck, Heart, ArrowRight } from 'lucide-react';
import { Doctor, Patient } from '../types';

interface LoginViewProps {
  onLogin: (user: {
    id: string;
    name: string;
    role: 'doctor' | 'patient' | 'admin';
    email: string;
    avatar: string;
    department?: string;
    condition?: string;
  }) => void;
  doctors: Doctor[];
  patients: Patient[];
}

export default function LoginView({ onLogin, doctors, patients }: LoginViewProps) {
  const [activeTab, setActiveTab] = useState<'doctor' | 'patient'>('doctor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  // Google Selector Modal state
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  // Derive a quick email based on name for existing doctors & patients to pre-populate demo info
  const getDoctorEmail = (name: string) => {
    return `${name.toLowerCase().replace(/dr\.\s+/, '').replace(/\s+/, '.')}@mednexus360.com`;
  };

  const getPatientEmail = (name: string) => {
    return `${name.toLowerCase().replace(/\s+/, '.')}@gmail.com`;
  };

  // Standard Login submit handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!password) {
      setError('Password cannot be left blank.');
      return;
    }

    if (activeTab === 'doctor') {
      // Look for a doctor match
      const doc = doctors.find(
        d => getDoctorEmail(d.name).toLowerCase() === email.toLowerCase() || email.toLowerCase() === d.id.toLowerCase()
      );

      if (doc) {
        onLogin({
          id: doc.id,
          name: doc.name,
          role: 'doctor',
          email: getDoctorEmail(doc.name),
          avatar: doc.avatar,
          department: doc.department
        });
      } else {
        // Fallback fallback doctor for testing
        onLogin({
          id: 'MD-9999',
          name: email.split('@')[0].split('.').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
          role: 'doctor',
          email: email.toLowerCase(),
          avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200',
          department: 'GENERAL MEDICINE'
        });
      }
    } else {
      // Look for patient match
      const pat = patients.find(
        p => getPatientEmail(p.name).toLowerCase() === email.toLowerCase() || email.toLowerCase() === p.id.toLowerCase()
      );

      if (pat) {
        onLogin({
          id: pat.id,
          name: pat.name,
          role: 'patient',
          email: getPatientEmail(pat.name),
          avatar: pat.avatar,
          condition: pat.condition
        });
      } else {
        // Fallback fallback patient
        onLogin({
          id: 'PAT-9999',
          name: email.split('@')[0].split('.').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
          role: 'patient',
          email: email.toLowerCase(),
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
          condition: 'General Wellness Checkup'
        });
      }
    }
  };

  // Demo account quick login click
  const handleQuickLogin = (emailStr: string) => {
    setEmail(emailStr);
    setPassword('demo-credentials-authorized');
    setError(null);
    
    // Auto-submit after state is applied or log in directly
    if (activeTab === 'doctor') {
      const doc = doctors.find(d => getDoctorEmail(d.name).toLowerCase() === emailStr.toLowerCase());
      if (doc) {
        onLogin({
          id: doc.id,
          name: doc.name,
          role: 'doctor',
          email: emailStr,
          avatar: doc.avatar,
          department: doc.department
        });
      }
    } else {
      const pat = patients.find(p => getPatientEmail(p.name).toLowerCase() === emailStr.toLowerCase());
      if (pat) {
        onLogin({
          id: pat.id,
          name: pat.name,
          role: 'patient',
          email: emailStr,
          avatar: pat.avatar,
          condition: pat.condition
        });
      }
    }
  };

  // Google Login account select
  const handleGoogleAccountSelect = (selected: {
    id: string;
    name: string;
    role: 'doctor' | 'patient';
    email: string;
    avatar: string;
    extra?: string;
  }) => {
    setShowGoogleModal(false);
    onLogin({
      id: selected.id,
      name: selected.name,
      role: selected.role,
      email: selected.email,
      avatar: selected.avatar,
      department: selected.role === 'doctor' ? selected.extra : undefined,
      condition: selected.role === 'patient' ? selected.extra : undefined
    });
  };

  return (
    <div className="relative min-h-screen bg-background text-on-background flex flex-col md:flex-row antialiased select-none font-sans overflow-hidden">
      {/* Decorative background ambient blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00687a]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary-fixed-dim/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Left side: Premium Branding & Platform Pitch */}
      <div className="flex-1 bg-on-primary-fixed text-white p-8 md:p-16 flex flex-col justify-between relative overflow-hidden shrink-0 md:max-w-md lg:max-w-lg">
        {/* Brand/Platform designation */}
        <div className="flex items-center gap-3 z-10">
          <div className="w-10 h-10 rounded-xl bg-secondary text-white flex items-center justify-center font-black text-lg shadow-lg shadow-secondary/25">
            M
          </div>
          <div>
            <h2 className="text-base font-black tracking-wide text-white">MedNexus 360</h2>
            <p className="text-[10px] text-primary-fixed-dim font-mono tracking-widest leading-none font-bold">FLOW ENVIRONMENT</p>
          </div>
        </div>

        {/* Dynamic Pitch / Clinical overview copy */}
        <div className="my-12 md:my-0 space-y-6 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-secondary animate-pulse" />
            <span className="text-[10px] font-bold text-primary-fixed-dim uppercase tracking-wider font-mono">Enterprise Healthcare Stack</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight leading-tight md:text-4xl text-white">
            Comprehensive EHR Operational Intelligence.
          </h1>

          <p className="text-sm text-[#bec6e0] leading-relaxed">
            Unifying multi-facility pathways, diagnostic routing, clinician workloads, and patient progress metrics into a single real-time stream.
          </p>

          <div className="space-y-4 pt-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5 text-secondary">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Secure Identity Matching</h4>
                <p className="text-[11px] text-[#bec6e0]">Biostatical role mapping prevents unauthorized cross-view access.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5 text-secondary">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Clinical Synchronization</h4>
                <p className="text-[11px] text-[#bec6e0]">Live timelines, active pharmacies, and diagnostic systems sync on credential check-in.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info line */}
        <div className="text-[10px] text-primary-fixed-dim/70 font-mono flex items-center gap-1.5 pt-6 border-t border-white/10 z-10">
          <span>Active Nodes: mednexus360.secured-ssl.api</span>
        </div>
      </div>

      {/* Right side: Interactive Role Logins */}
      <div className="flex-[5/4] flex items-center justify-center p-6 md:p-12 relative z-10">
        <div className="w-full max-w-md">
          {/* Main Login Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-outline-variant/40 shadow-xl shadow-surface-variant/20">
            <div className="mb-6">
              <h2 className="text-xl font-bold tracking-tight text-on-background">Sign In to Dashboard</h2>
              <p className="text-xs text-outline mt-1 font-sans">
                Please select your platform view and authenticate.
              </p>
            </div>

            {/* Split Portal tabs */}
            <div className="flex gap-1.5 p-1 bg-surface-container rounded-xl border border-outline-variant/30 mb-6">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('doctor');
                  setEmail('');
                  setError(null);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  activeTab === 'doctor'
                    ? 'bg-white text-secondary shadow-sm font-extrabold border border-outline-variant/20'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Clinician Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('patient');
                  setEmail('');
                  setError(null);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  activeTab === 'patient'
                    ? 'bg-white text-secondary shadow-sm font-extrabold border border-outline-variant/20'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Patient Portal
              </button>
            </div>

            {error && (
              <div className="p-3.5 mb-5 bg-error-container text-on-error-container rounded-xl border border-error/20 flex gap-2.5 items-start text-xs leading-relaxed animate-shake">
                <span className="material-symbols-outlined text-[16px] text-error shrink-0 mt-0.5">warning</span>
                <div>{error}</div>
              </div>
            )}

            {/* Standard Login Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-on-surface-variant mb-1 font-mono uppercase tracking-wider">
                  {activeTab === 'doctor' ? 'Clinician Email / Medical ID' : 'Registered Patient Email'}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      activeTab === 'doctor'
                        ? 'e.g. julian.vance@mednexus360.com'
                        : 'e.g. marcus.thorne@gmail.com'
                    }
                    className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/50 rounded-xl text-xs placeholder:text-outline focus:outline-hidden focus:border-secondary transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-on-surface-variant mb-1 font-mono uppercase tracking-wider">
                  Access Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/50 rounded-xl text-xs placeholder:text-outline focus:outline-hidden focus:border-secondary transition-all"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-secondary text-white font-bold text-xs py-3 rounded-xl hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 shadow-md shadow-secondary/15 mt-2"
              >
                Proceed as {activeTab === 'doctor' ? 'Clinical Staff' : 'Patient Check-In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Separator */}
            <div className="relative flex py-5 items-center">
              <div className="flex-grow border-t border-outline-variant/20"></div>
              <span className="flex-shrink mx-3 text-[10px] text-outline font-mono uppercase tracking-widest font-bold">OR</span>
              <div className="flex-grow border-t border-outline-variant/20"></div>
            </div>

            {/* Google Login Trigger */}
            <button
              type="button"
              onClick={() => setShowGoogleModal(true)}
              className="w-full border border-outline-variant hover:bg-surface-container-low text-on-surface font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-xs"
            >
              {/* Google Colored Logo vector */}
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.66-.65-1.18-1.45-1.18-2.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Sign In with Google
            </button>

            {/* Quick Demo Selector helper section */}
            <div className="mt-6 pt-5 border-t border-outline-variant/20">
              <div className="text-[10px] text-outline font-bold uppercase tracking-wider mb-2.5 font-mono">
                {activeTab === 'doctor' ? 'AUTHORIZED DOCTOR ROLES (QUICK TEST)' : 'AUTHORIZED PATIENT ROLES (QUICK TEST)'}
              </div>

              {activeTab === 'doctor' ? (
                <div className="grid grid-cols-2 gap-2">
                  {doctors.slice(0, 4).map((doc) => {
                    const docEmail = getDoctorEmail(doc.name);
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => handleQuickLogin(docEmail)}
                        className="text-left p-2 rounded-lg border border-outline-variant/30 hover:border-secondary hover:bg-secondary/5 transition-all outline-hidden shrink-0"
                      >
                        <div className="flex items-center gap-1.5">
                          <img src={doc.avatar} alt={doc.name} className="w-5 h-5 rounded-full object-cover" />
                          <div className="truncate">
                            <div className="text-[10px] font-bold text-on-surface leading-tight truncate">{doc.name}</div>
                            <div className="text-[8px] text-outline truncate">{doc.department}</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {patients.slice(0, 4).map((pat) => {
                    const patEmail = getPatientEmail(pat.name);
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => handleQuickLogin(patEmail)}
                        className="text-left p-2 rounded-lg border border-outline-variant/30 hover:border-secondary hover:bg-secondary/5 transition-all outline-hidden shrink-0"
                      >
                        <div className="flex items-center gap-1.5">
                          <img src={pat.avatar} alt={pat.name} className="w-5 h-5 rounded-full object-cover" />
                          <div className="truncate">
                            <div className="text-[10px] font-bold text-on-surface leading-tight truncate">{pat.name}</div>
                            <div className="text-[8px] text-outline truncate">{pat.condition}</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actual interactive Google Auth Selector Dialog inside the page (perfect compatibility, zero CORS issues!) */}
      <AnimatePresence>
        {showGoogleModal && (
          <div className="fixed inset-0 bg-[#3c4043]/60 backdrop-blur-xs z-[99999] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl max-w-sm w-full border border-neutral-300 font-sans text-neutral-800"
            >
              {/* Google Brand Header */}
              <div className="p-6 pb-4 border-b border-neutral-100 flex flex-col items-center">
                {/* Standard Google Multi-colored Logo header */}
                <svg className="w-8 h-8 mb-3" viewBox="0 0 24 24">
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
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.66-.65-1.18-1.45-1.18-2.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <h3 className="text-base font-semibold text-neutral-800">Choose an account</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">to continue to <strong className="text-secondary font-bold">MedNexus 360</strong></p>
              </div>

              {/* Accounts Listing */}
              <div className="max-h-64 overflow-y-auto divide-y divide-neutral-100">
                {/* Doctors Section */}
                <div className="px-4 py-1 bg-neutral-50 text-[9px] font-bold text-neutral-500 tracking-wider font-mono">CLINICIANS</div>
                {doctors.slice(0, 3).map((doc) => {
                  const docEmail = getDoctorEmail(doc.name);
                  return (
                    <button
                      key={`google-doc-${doc.id}`}
                      type="button"
                      onClick={() => handleGoogleAccountSelect({
                        id: doc.id,
                        name: doc.name,
                        role: 'doctor',
                        email: docEmail,
                        avatar: doc.avatar,
                        extra: doc.department
                      })}
                      className="w-full text-left px-5 py-3 hover:bg-neutral-50 transition-colors flex items-center justify-between outline-hidden group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={doc.avatar} alt={doc.name} className="w-7 h-7 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-neutral-700 leading-none group-hover:text-secondary transition-colors">{doc.name}</div>
                          <div className="text-[10px] text-neutral-400 mt-1 truncate">{docEmail}</div>
                        </div>
                      </div>
                      <span className="text-[8px] bg-sky-50 text-sky-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider font-mono shrink-0">Doctor</span>
                    </button>
                  );
                })}

                {/* Patients Section */}
                <div className="px-4 py-1 bg-neutral-50 text-[9px] font-bold text-neutral-500 tracking-wider font-mono">PATIENTS</div>
                {patients.slice(0, 3).map((pat) => {
                  const patEmail = getPatientEmail(pat.name);
                  return (
                    <button
                      key={`google-pat-${pat.id}`}
                      type="button"
                      onClick={() => handleGoogleAccountSelect({
                        id: pat.id,
                        name: pat.name,
                        role: 'patient',
                        email: patEmail,
                        avatar: pat.avatar,
                        extra: pat.condition
                      })}
                      className="w-full text-left px-5 py-3 hover:bg-neutral-50 transition-colors flex items-center justify-between outline-hidden group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={pat.avatar} alt={pat.name} className="w-7 h-7 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-neutral-700 leading-none group-hover:text-secondary transition-colors">{pat.name}</div>
                          <div className="text-[10px] text-neutral-400 mt-1 truncate">{patEmail}</div>
                        </div>
                      </div>
                      <span className="text-[8px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider font-mono shrink-0">Patient</span>
                    </button>
                  );
                })}
              </div>

              {/* Extra Account option / Dismiss */}
              <div className="p-4 border-t border-neutral-100 flex justify-between items-center bg-neutral-50 rounded-b-xl">
                <button
                  type="button"
                  onClick={() => {
                    // Quick add custom simulation
                    handleGoogleAccountSelect({
                      id: `MD-${Math.floor(Math.random() * 8000 + 1000)}`,
                      name: 'Google Dr. Guest',
                      role: 'doctor',
                      email: 'dr.guest.user@gmail.com',
                      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
                      extra: 'EMERGENCY'
                    });
                  }}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-800 transition-colors"
                >
                  Use mock guest google account
                </button>
                <button
                  type="button"
                  onClick={() => setShowGoogleModal(false)}
                  className="text-xs hover:bg-neutral-200 text-neutral-500 px-3 py-1.5 rounded-lg transition-colors font-bold"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
