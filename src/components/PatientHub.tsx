import React from 'react';
import { motion } from 'motion/react';
import { 
  Calendar, Clock, MapPin, Sparkles, Send, 
  Activity, Pill, Microscope, CheckCircle2,
  AlertCircle, ChevronRight, UserCheck
} from 'lucide-react';
import { Patient, TimelineEvent, Prescription, LabOrder, Hospital } from '../types';

interface PatientHubProps {
  patient: Patient;
  timeline: TimelineEvent[];
  prescriptions: Prescription[];
  labs: LabOrder[];
  doctorDelay: number;
  emergencyActive: boolean;
  onNavigateToView: (view: 'admin' | 'doctor' | 'patient' | 'discovery') => void;
  hospitals: Hospital[];
}

export default function PatientHub({
  patient,
  timeline,
  prescriptions,
  labs,
  doctorDelay,
  emergencyActive,
  onNavigateToView,
  hospitals,
}: PatientHubProps) {
  // Compute shifted slot window based on doctorDelay
  const originalStartStr = '10:08';
  const originalEndStr = '10:12';
  
  const originalStartMins = 10 * 60 + 8;
  const originalEndMins = 10 * 60 + 12;

  const currentStartMins = originalStartMins + doctorDelay;
  const currentEndMins = originalEndMins + doctorDelay;

  const formatMinsToTime = (mins: number) => {
    const hours = Math.floor(mins / 60);
    const m = mins % 60;
    return `${hours}:${m < 10 ? '0' + m : m}`;
  };

  const shiftedStartStr = formatMinsToTime(currentStartMins);
  const shiftedEndStr = formatMinsToTime(currentEndMins);

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-xl border border-outline-variant/35 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-primary flex items-center gap-2">
            Welcome Back, {patient.name}
            <span className="text-[10px] font-mono tracking-widest bg-emerald-100 text-emerald-850 px-2 py-0.5 rounded font-medium">PATIENT ID: #{patient.id.split('-')[0]}</span>
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            You have 1 diagnostic consultation scheduled today. Current ward crowding is <span className="text-secondary font-bold">LOW</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {emergencyActive && (
            <span className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full font-bold flex items-center gap-1 animate-pulse">
              <AlertCircle className="w-3.5 h-3.5" /> Emergency Protocols Active
            </span>
          )}
        </div>
      </div>

      {/* Main Patient Bento Layout */}
      <div className="grid grid-cols-12 gap-5">
        {/* Your Next Visit Hero Card (Col 8) */}
        <div className="col-span-12 lg:col-span-8 glass-card rounded-xl p-6 border-outline-variant/75 relative overflow-hidden flex flex-col justify-between min-h-[290px] shadow-sm">
          <div className="absolute right-3 top-3 text-[140px] opacity-[0.03] pointer-events-none text-secondary">
            <Calendar className="w-48 h-48" />
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 z-10 w-full">
            <div className="space-y-2">
              <span className="bg-primary text-white font-mono text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-widest">
                Upcoming Appointment
              </span>
              <h2 className="text-lg font-black text-on-surface mt-2.5">Dr. Ananya Sharma</h2>
              <p className="text-xs text-on-surface-variant flex items-center gap-1 bg-surface-container/50 px-2 py-1 rounded w-fit capitalize">
                <UserCheck className="w-3.5 h-3.5 text-secondary" /> Senior Endocrinologist • General Diagnostics
              </p>
            </div>

            <div className="text-right sm:border-l sm:border-outline-variant/30 sm:pl-4">
              <p className="text-[10px] font-bold tracking-wider text-secondary uppercase font-mono">Smart Slot Window</p>
              <p className="text-3xl font-black text-primary leading-none mt-1">
                {shiftedStartStr} – {shiftedEndStr}
              </p>
              <p className="text-[11px] text-on-surface-variant font-mono mt-1 font-semibold uppercase">
                {doctorDelay > 0 ? `Delayed (+${doctorDelay}m) • Today` : "Recommended • Today"}
              </p>
            </div>
          </div>

          {/* Doctor Delayed Alert Banner */}
          {doctorDelay > 0 && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-4 p-2.5 bg-amber-50 text-amber-900 rounded-lg text-xs leading-relaxed border border-amber-200/50 flex items-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
              <p>
                <strong>Clinician alert:</strong> Dr. Sharma's clinic is running <strong>{doctorDelay} mins</strong> behind schedule. Your recommended arrival slot has been automatically synchronized to <strong>{shiftedStartStr} AM</strong>.
              </p>
            </motion.div>
          )}

          {/* Progress Tracker Map Transit */}
          <div className="mt-6 z-10">
            <div className="flex justify-between items-center mb-2.5">
              <div className="flex items-center gap-1.5 text-secondary">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary inline-block animate-ping"></span>
                <span className="text-[10px] font-bold tracking-wider uppercase font-mono">Transit Track Estimation</span>
              </div>
              <span className="font-mono text-xs text-on-surface-variant font-semibold">
                Estimated arrival to reception in ~12 mins
              </span>
            </div>

            <div className="w-full bg-surface-container rounded-full h-2.5 relative shadow-inner overflow-hidden">
              <div className="absolute left-0 top-0 h-full bg-secondary-container w-[70%] rounded-full shadow-[0_0_12px_rgba(6,182,212,0.4)]"></div>
            </div>

            <div className="flex justify-between mt-2.5 text-[9px] font-bold text-outline uppercase tracking-wider">
              <span>Home</span>
              <span className="text-secondary">Main Transit</span>
              <span>Hospital Entrance</span>
              <span className="opacity-40">Ward Reception</span>
            </div>
          </div>
        </div>

        {/* AI Prediction Widget (Col 4) */}
        <div className="col-span-12 lg:col-span-4 glass-card rounded-xl p-5 flex flex-col justify-center items-center text-center space-y-4 bg-secondary/5 border-secondary/20 shadow-sm">
          <div className="p-3 bg-secondary/10 text-secondary rounded-full">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider">Estimated Wait Time</p>
            <p className="text-3xl font-black text-primary mt-1">
              {doctorDelay > 0 ? doctorDelay + 5 : 5} <span className="text-sm font-normal">mins</span>
            </p>
          </div>

          <div className={`px-3 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-bold ${doctorDelay > 0 ? 'bg-amber-100 text-amber-800' : 'bg-secondary-fixed text-on-secondary-fixed'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
            <span>{doctorDelay > 0 ? "SLIGHT CONGESTION" : "LOW CROWDING"}</span>
          </div>
          
          <p className="text-xs text-on-surface-variant leading-relaxed max-w-[200px]">
            {doctorDelay > 0 
              ? `Minor consultation backlogs. Live queuing recalculations dispatched successfully.` 
              : "Wait times are optimal. Dr. Sharma is currently ahead of clinical schedule index."}
          </p>
        </div>

        {/* Unified Health Timeline (Col 12) */}
        <div className="col-span-12 glass-card rounded-xl p-6 border-outline-variant shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-outline-variant/35 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 0" }}>timeline</span>
              <h3 className="text-base font-bold text-on-surface">Unified EHR Health Timeline</h3>
            </div>
            
            <button 
              onClick={() => onNavigateToView('discovery')}
              className="text-xs font-bold text-secondary hover:underline flex items-center gap-0.5"
            >
              DISCOVER OTHER HOSPITALS
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Timeline Nodes */}
          <div className="relative flex flex-col md:flex-row gap-5">
            {/* Horizontal Line for widescreen view */}
            <div className="hidden md:block absolute top-[43px] left-[15%] right-[15%] h-0.5 bg-outline-variant/30"></div>

            {timeline.map((node, idx) => (
              <div key={node.id} className="flex-1 space-y-2 relative pt-2">
                {/* Visual node alignment */}
                <div className="absolute top-1 md:top-[35px] left-0 md:left-1/2 md:-translate-x-1/2 w-4 h-4 rounded-full border-2 border-secondary bg-white z-10 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-secondary rounded-full"></div>
                </div>
                
                <div className="bg-white/80 p-4 rounded-xl border border-outline-variant/50 hover:border-secondary shadow-sm transition-all group pt-6 md:pt-14">
                  <span className="font-mono text-[9px] text-on-surface-variant font-bold">
                    {node.date}
                  </span>
                  <h4 className="font-bold text-sm text-primary mt-1 truncate">{node.title}</h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed mt-2 line-clamp-3">
                    {node.detail}
                  </p>
                  
                  {node.status && (
                    <div className="mt-3 flex gap-1 items-center">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${node.type === 'chronic' ? 'bg-error-container text-on-error-container' : 'bg-secondary-container text-on-secondary-container'}`}>
                        {node.status}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Health Assistant Box (Col 4) */}
        <div className="col-span-12 lg:col-span-4 space-y-5">
          <div className="glass-card rounded-xl p-5 border-secondary/20 bg-secondary/5 relative overflow-hidden shadow-sm flex flex-col justify-between min-h-[220px]">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
                <h4 className="font-bold text-sm text-on-surface">MedNexus AI Copilot</h4>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed bg-white/70 p-3 rounded border border-outline-variant/35 italic">
                "Your medication compliance values of 94% are superb. Since your HbA1c is showing consistent stabilization trends, let's consult Ananya about adjusting daily fasting goals."
              </p>
            </div>

            <button 
              onClick={() => onNavigateToView('discovery')}
              className="w-full bg-primary hover:bg-black text-white text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 mt-4 transition-all"
            >
              LAUNCH AI SYMPTOM CHECKER <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Vitals snapshot mini-bento */}
          <div className="glass-card rounded-xl p-4 border border-outline-variant/65 shadow-sm space-y-3">
            <h4 className="text-[10px] font-bold text-outline-variant uppercase tracking-wider font-mono">Real-time Wearable sync</h4>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-on-surface-variant">Active Pulse Rate</p>
                <p className="text-2xl font-black text-primary">
                  {patient.heartRate} <span className="text-xs font-normal text-on-surface-variant">BPM</span>
                </p>
              </div>
              <div className="w-20 h-8 flex items-end gap-1">
                <div className="bg-secondary/25 w-full h-[30%] rounded-t-xs"></div>
                <div className="bg-secondary/45 w-full h-[60%] rounded-t-xs"></div>
                <div className="bg-secondary/25 w-full h-[40%] rounded-t-xs"></div>
                <div className="bg-secondary/60 w-full h-[85%] rounded-t-xs animate-ping"></div>
                <div className="bg-secondary w-full h-[100%] rounded-t-xs"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom index checklists (Col 8) */}
        <div className="col-span-12 lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Prescriptions reminders */}
          <div className="glass-card rounded-xl p-5 border-outline-variant/75 flex flex-col justify-between shadow-sm min-h-[140px]">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-secondary/15 text-secondary rounded-lg shrink-0">
                <Pill className="w-5 h-5" />
              </div>
              <span className="text-[9px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded animate-pulse">
                Refill Alert
              </span>
            </div>

            <div className="mt-4">
              <p className="text-[10px] font-bold text-outline uppercase tracking-wider font-mono">Current Prescription</p>
              <p className="font-bold text-sm text-on-surface mt-1">{prescriptions[0]?.medicationName || "Metformin 500mg"}</p>
              <p className="text-xs text-secondary font-semibold mt-1">Refill authorized in {prescriptions[0]?.refillDaysLeft || 4} days</p>
            </div>
          </div>

          {/* Pending Labs */}
          <div className="glass-card rounded-xl p-5 border-outline-variant/75 flex flex-col justify-between shadow-sm min-h-[140px]">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-secondary/15 text-secondary rounded-lg shrink-0">
                <Microscope className="w-5 h-5" />
              </div>
              <span className="text-[9px] font-mono font-bold bg-slate-100 text-on-surface-variant px-2 py-0.5 rounded">
                Pending Orders
              </span>
            </div>

            <div className="mt-4">
              <p className="text-[10px] font-bold text-outline uppercase tracking-wider font-mono">Diagnostics Dispatch</p>
              <p className="font-bold text-sm text-on-surface mt-1">{labs[0]?.type || "Lipid Profile Diagnostic"}</p>
              <p className="text-xs text-on-surface-variant mt-1.5 font-mono">Order Index: #LX-209</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
