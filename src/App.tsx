import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, Command, User, Compass, 
  Sparkles, CheckCircle, Navigation, Shield, PlayCircle,
  Clock, AlertTriangle, RefreshCw, Layers, CheckCircle2,
  Calendar, Check, LogOut, Settings, HelpCircle, Activity
} from 'lucide-react';

// Import local types and initialized mock data
import { Doctor, Patient, Hospital, TimelineEvent, Prescription, LabOrder } from './types';
import { 
  INITIAL_DOCTORS, INITIAL_PATIENTS, INITIAL_HOSPITALS, 
  INITIAL_TIMELINE, INITIAL_PRESCRIPTIONS, INITIAL_LABS 
} from './data';

// Import modular dashboard screen views
import AdminDashboard from './components/AdminDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import PatientHub from './components/PatientHub';
import DiscoveryPlatform from './components/DiscoveryPlatform';
import LoginView from './components/LoginView';

type ViewMode = 'admin' | 'doctor' | 'patient' | 'discovery';

export default function App() {
  // User Authentication state
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
    role: 'doctor' | 'patient' | 'admin';
    email: string;
    avatar: string;
    department?: string;
    condition?: string;
  } | null>(() => {
    try {
      const saved = localStorage.getItem('mednexus_user');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed reading user session', e);
    }
    return null;
  });

  const [currentView, setCurrentView] = useState<ViewMode>(() => {
    try {
      const saved = localStorage.getItem('mednexus_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.role === 'doctor') return 'doctor';
        if (parsed.role === 'patient') return 'patient';
      }
    } catch (e) {}
    return 'admin';
  });

  const handleLogin = (user: {
    id: string;
    name: string;
    role: 'doctor' | 'patient' | 'admin';
    email: string;
    avatar: string;
    department?: string;
    condition?: string;
  }) => {
    setCurrentUser(user);
    localStorage.setItem('mednexus_user', JSON.stringify(user));
    if (user.role === 'doctor') {
      setCurrentView('doctor');
    } else if (user.role === 'patient') {
      setCurrentView('patient');
    } else {
      setCurrentView('admin');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mednexus_user');
  };

  // Unified global states
  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [timeline, setTimeline] = useState<TimelineEvent[]>(INITIAL_TIMELINE);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(INITIAL_PRESCRIPTIONS);
  const [labs, setLabs] = useState<LabOrder[]>(INITIAL_LABS);

  const [doctorDelay, setDoctorDelay] = useState<number>(0);
  const [emergencyActive, setEmergencyActive] = useState<boolean>(false);
  const [interventionTriggered, setInterventionTriggered] = useState<boolean>(false);
  const [occupancy, setOccupancy] = useState<number>(84);

  // AI Patient Summary state
  const [aiPatientSummary, setAiPatientSummary] = useState<string>(
    "Under Treatment for Type 2 Diabetes (Duration: 3 years). Recent clinical HbA1c screening showed positive progression from an elevated 8.1% down to 7.2% active compliance baseline."
  );
  const [generatingSummary, setGeneratingSummary] = useState<boolean>(false);

  // Booking details simulation
  const [bookedSlot, setBookedSlot] = useState<{ hospitalName: string; waitTime: number } | null>(null);

  // Automatically adjust occupancy values over time for live-feed look
  useEffect(() => {
    const interval = setInterval(() => {
      setOccupancy(prev => {
        const delta = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
        const newVal = prev + delta;
        return newVal > 95 ? 95 : newVal < 75 ? 75 : newVal;
      });
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // Sync delay to Dr. Sharma's status in Doctors list
  useEffect(() => {
    setDoctors(prev => prev.map(doc => {
      if (doc.id === 'MD-5521') { // Dr. Ananya Sharma
        return {
          ...doc,
          liveStatus: doctorDelay > 0 ? 'DELAYED' : 'ACTIVE',
          currentTask: doctorDelay > 0 ? `Consultation Delay Reported (+${doctorDelay}m)` : 'OPD Slot Diagnostics',
          estimatedDelayMinutes: doctorDelay > 0 ? doctorDelay : undefined
        };
      }
      return doc;
    }));
  }, [doctorDelay]);

  // Handle high-risk patient intervention click
  const handleTriggerIntervention = () => {
    setInterventionTriggered(true);
    // Lower the risk and no-show percentage of Cardiology patients
    setPatients(prev => prev.map(p => {
      if (p.type.includes('Cardiology')) {
        return {
          ...p,
          dropoutRisk: 'LOW',
          noShowRiskPercentage: Math.max(2, p.noShowRiskPercentage - 25),
        };
      }
      return p;
    }));
  };

  // Add prescription handler
  const handleAddPrescription = (newPres: Prescription) => {
    setPrescriptions(prev => [newPres, ...prev]);
  };

  // Add lab order handler
  const handleAddLabOrder = (newLab: LabOrder) => {
    setLabs(prev => [newLab, ...prev]);
  };

  // Finalize consultation session (adds a clinical note milestone on timeline)
  const handleFinalizeSession = (notes: string) => {
    const todayStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    }).toUpperCase();

    const newMilestone: TimelineEvent = {
      id: `milestone-${Date.now()}`,
      date: todayStr,
      title: 'Consultation Complete',
      type: 'milestone',
      detail: notes || 'Clinical consultation finalized successfully by Dr. Julian Vance. Diagnostic reports authorized.',
      status: 'FINALIZED',
    };

    setTimeline(prev => [newMilestone, ...prev]);
  };

  // Live fetch AI summary over Gemini API route
  const handleTriggerSummaryGeneration = async () => {
    setGeneratingSummary(true);
    try {
      const response = await fetch('/api/patient-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timeline,
          activePatient: patients[0], // Marcus Thorne focus
        }),
      });
      const parsed = await response.json();
      if (parsed.summary) {
        setAiPatientSummary(parsed.summary);
      }
    } catch (e) {
      console.error("Failed fetching live summary from backend:", e);
    } finally {
      setGeneratingSummary(false);
    }
  };

  // Booking slot event handler
  const handleBookHospitalSlot = (hospitalName: string, waitTime: number) => {
    setBookedSlot({ hospitalName, waitTime });
    // Simulate updating hospital wait times in client state
    setHospitals(prev => prev.map(h => {
      if (h.name === hospitalName) {
        return {
          ...h,
          waitTimeMinutes: h.waitTimeMinutes + 2,
          crowdingPercentage: Math.min(100, h.crowdingPercentage + 5),
        };
      }
      return h;
    }));
  };

  if (!currentUser) {
    return <LoginView onLogin={handleLogin} doctors={doctors} patients={patients} />;
  }

  return (
    <div className="min-h-screen bg-background text-on-background font-sans flex flex-col md:flex-row antialiased select-none">
      {/* Dynamic Booked Slot Modal */}
      <AnimatePresence>
        {bookedSlot && (
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full border border-secondary shadow-2xl relative"
            >
              <div className="flex items-center gap-3.5 mb-4">
                <div className="p-3 bg-secondary-container text-on-secondary-container rounded-full">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-primary">Smart Slot Allocated</h3>
                  <p className="text-xs text-outline font-mono">AUTHORIZED INDEX BY MEDNEX-v2</p>
                </div>
              </div>

              <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
                Diagnostic reservation successfully authorized at <strong>{bookedSlot.hospitalName}</strong>.<br />
                Your recommended smart transit window has been updated. Estimated wait queue time: <strong className="text-secondary">{bookedSlot.waitTime} mins</strong>.
              </p>

              <div className="bg-surface-container p-3 rounded-xl border border-outline-variant/40 mb-5 text-center text-xs">
                <div className="font-semibold text-on-surface">Calculated Slot Arrival</div>
                <div className="text-2xl font-black mt-1 text-primary">10:15 – 10:19 AM Today</div>
                <div className="text-[10px] text-outline font-mono mt-0.5">MAP ROUTINGS INJECTED INTO PATIENT HUB PORTAL</div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setBookedSlot(null);
                    setCurrentView('patient');
                  }}
                  className="flex-1 bg-secondary text-white font-bold text-xs py-2.5 rounded-lg hover:opacity-95 transition-all text-center"
                >
                  GO TO MY PATIENT HUB PORTAL
                </button>
                <button 
                  onClick={() => setBookedSlot(null)}
                  className="px-4 py-2.5 border border-outline-variant text-[on-surface-variant] rounded-lg text-xs font-bold hover:bg-surface-container transition-all"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main sidebar navigaton layout */}
      <nav className="w-full md:w-64 bg-on-primary-fixed text-white border-b md:border-b-0 md:border-r border-outline-variant/15 flex flex-col justify-between shrink-0">
        {/* Brand/Platform designation */}
        <div className="p-5 flex items-center justify-between md:border-b border-outline-variant/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-secondary text-white flex items-center justify-center font-extrabold shadow-md shadow-secondary/30">
              M
            </div>
            <div>
              <h2 className="text-sm font-black tracking-wider text-white">MedNexus 360</h2>
              <p className="text-[10px] text-[#bec6e0] font-mono tracking-widest leading-none font-bold">FLOW PLATFORM</p>
            </div>
          </div>
          
          <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse block md:hidden"></span>
        </div>

        {/* View Selection controls adapted to Authenticated Role */}
        <div className="p-4 space-y-1.5 flex-1">
          <div className="text-[10px] font-bold text-outline-variant uppercase tracking-widest px-3 mb-2 font-mono">
            {currentUser?.role === 'doctor' ? 'CLINICAL PERSPECTIVES' : 'PATIENT GATEWAY'}
          </div>

          {currentUser?.role === 'doctor' && (
            <>
              <button 
                onClick={() => setCurrentView('doctor')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  currentView === 'doctor' 
                    ? 'bg-secondary text-white shadow-lg shadow-secondary/20 font-black' 
                    : 'text-[#bec6e0] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Command className="w-4 h-4 shrink-0" />
                Clinician Console
              </button>

              <button 
                onClick={() => setCurrentView('admin')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  currentView === 'admin' 
                    ? 'bg-secondary text-white shadow-lg shadow-secondary/20 font-black' 
                    : 'text-[#bec6e0] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Activity className="w-4 h-4 shrink-0" />
                Operational Command
              </button>

              <button 
                onClick={() => setCurrentView('discovery')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  currentView === 'discovery' 
                    ? 'bg-secondary text-white shadow-lg shadow-secondary/20 font-black' 
                    : 'text-[#bec6e0] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                Facility Discovery
              </button>
            </>
          )}

          {currentUser?.role === 'patient' && (
            <>
              <button 
                onClick={() => setCurrentView('patient')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  currentView === 'patient' 
                    ? 'bg-secondary text-white shadow-lg shadow-secondary/20 font-black' 
                    : 'text-[#bec6e0] hover:bg-white/5 hover:text-white'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                Patient Health Companion
              </button>

              <button 
                onClick={() => setCurrentView('discovery')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  currentView === 'discovery' 
                    ? 'bg-secondary text-white shadow-lg shadow-secondary/20 font-black' 
                    : 'text-[#bec6e0] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                Facility Discovery
              </button>
            </>
          )}
        </div>

        {/* Info & Footer systems with explicit User Identification & Logout controls */}
        <div className="p-4 border-t border-outline-variant/10 space-y-3.5 mt-auto">
          {currentUser && (
            <div className="flex items-center gap-3 p-2 bg-white/5 rounded-xl border border-white/5 overflow-hidden">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-10 h-10 rounded-full border border-secondary object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate leading-tight">{currentUser.name}</div>
                <div className="text-[9px] text-[#bec6e0] font-mono uppercase tracking-wider mt-0.5 truncate leading-none">
                  {currentUser.role === 'doctor' ? `${currentUser.department || 'CLINICIAN'}` : 'PATIENT'} #{currentUser.id.split('-')[0]}
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-950/40 hover:bg-red-950/70 text-red-100 hover:text-white border border-red-900/30 hover:border-red-600/35 rounded-xl text-xs font-bold tracking-wide transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main Dynamic Viewport */}
      <main className="flex-1 p-5 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.22 }}
            className="h-full"
          >
            {currentView === 'admin' && (
              <AdminDashboard 
                doctors={doctors}
                patients={patients}
                onTriggerIntervention={handleTriggerIntervention}
                interventionTriggered={interventionTriggered}
                onNavigateToView={(view) => setCurrentView(view)}
                occupancy={occupancy}
              />
            )}

            {currentView === 'doctor' && (
              <DoctorDashboard 
                doctors={doctors}
                patients={patients}
                prescriptions={prescriptions}
                labs={labs}
                onAddPrescription={handleAddPrescription}
                onAddLabOrder={handleAddLabOrder}
                onFinalizeSession={handleFinalizeSession}
                onSetDoctorDelay={setDoctorDelay}
                doctorDelay={doctorDelay}
                emergencyActive={emergencyActive}
                onToggleEmergency={setEmergencyActive}
                aiPatientSummary={aiPatientSummary}
                generatingSummary={generatingSummary}
                onTriggerSummaryGeneration={handleTriggerSummaryGeneration}
                activeDoctorId={currentUser?.id}
              />
            )}

            {currentView === 'patient' && (
              <PatientHub 
                patient={patients.find(p => p.id === currentUser?.id) || patients.find(p => p.id === '8821-AR') || patients[3]}
                timeline={timeline}
                prescriptions={prescriptions}
                labs={labs}
                doctorDelay={doctorDelay}
                emergencyActive={emergencyActive}
                onNavigateToView={(view) => setCurrentView(view)}
                hospitals={hospitals}
              />
            )}

            {currentView === 'discovery' && (
              <DiscoveryPlatform 
                hospitals={hospitals}
                onBookHospitalSlot={handleBookHospitalSlot}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
