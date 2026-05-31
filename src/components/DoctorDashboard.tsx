import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Command, Heart, Pill, Microscope, 
  Clock, ShieldAlert, Plus, CheckCircle, Send,
  FileText, Mic, Paperclip, ChevronRight, Check, Sparkles, RefreshCw
} from 'lucide-react';
import { Doctor, Patient, Prescription, LabOrder, TimelineEvent } from '../types';

interface DoctorDashboardProps {
  doctors: Doctor[];
  patients: Patient[];
  prescriptions: Prescription[];
  labs: LabOrder[];
  onAddPrescription: (pres: Prescription) => void;
  onAddLabOrder: (lab: LabOrder) => void;
  onFinalizeSession: (notes: string) => void;
  onSetDoctorDelay: (minutes: number) => void;
  doctorDelay: number;
  emergencyActive: boolean;
  onToggleEmergency: (active: boolean) => void;
  aiPatientSummary: string;
  generatingSummary: boolean;
  onTriggerSummaryGeneration: () => void;
  activeDoctorId?: string;
}

export default function DoctorDashboard({
  doctors,
  patients,
  prescriptions,
  labs,
  onAddPrescription,
  onAddLabOrder,
  onFinalizeSession,
  onSetDoctorDelay,
  doctorDelay,
  emergencyActive,
  onToggleEmergency,
  aiPatientSummary,
  generatingSummary,
  onTriggerSummaryGeneration,
  activeDoctorId,
}: DoctorDashboardProps) {
  const activeDoc = doctors.find(d => d.id === activeDoctorId) || doctors.find(d => d.id === 'MD-3104') || doctors[4]; // Julian Vance
  const [selectedPatient, setSelectedPatient] = useState<Patient>(patients[0]); // Marcus Thorne
  const [showDelayPicker, setShowDelayPicker] = useState(false);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isNotesSaving, setIsNotesSaving] = useState(false);
  const [successAlert, setSuccessAlert] = useState<string | null>(null);

  // Modal stats for Prescription Form
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');

  const listUpcomingPatients = patients.filter(p => p.id !== selectedPatient.id);

  const handleRunningLateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDelayPicker(!showDelayPicker);
  };

  const selectDelay = (mins: number) => {
    onSetDoctorDelay(mins);
    setShowDelayPicker(false);
    triggerLocalSuccess(`Clinic delay alert dispatched: +${mins}m delay updated in Patient Hub.`);
  };

  const triggerLocalSuccess = (msg: string) => {
    setSuccessAlert(msg);
    setTimeout(() => setSuccessAlert(null), 4000);
  };

  const submitPrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName) return;
    const newPres: Prescription = {
      id: `rx-${Math.floor(Math.random() * 900) + 100}`,
      medicationName: newMedName,
      dosage: newMedDosage || 'Dosage outlined in prescription guidelines',
      status: 'ACTIVE REFILL',
      refillDaysLeft: 30,
    };
    onAddPrescription(newPres);
    setNewMedName('');
    setNewMedDosage('');
    setShowPrescriptionModal(false);
    triggerLocalSuccess(`Prescription for ${newPres.medicationName} signed and synchronized.`);
  };

  const triggerLabQuickOrder = (type: 'Full Panel' | 'X-Ray/MRI' | 'Lipid Profile' | 'ECG', urgency: 'URGENT' | 'ROUTINE') => {
    const newLab: LabOrder = {
      id: `lab-${Math.floor(Math.random() * 900) + 100}`,
      type,
      urgency,
      status: 'PENDING',
      dateOrdered: 'Today',
    };
    onAddLabOrder(newLab);
    triggerLocalSuccess(`Lab requested: ${type} (${urgency}) ordered for ${selectedPatient.name}.`);
  };

  const handleFinalize = () => {
    setIsNotesSaving(true);
    setTimeout(() => {
      onFinalizeSession(clinicalNotes);
      setClinicalNotes('');
      setIsNotesSaving(false);
      triggerLocalSuccess(`Session finalized. Notes appended to EHR chronological records.`);
    }, 1200);
  };

  return (
    <div className="grid grid-cols-12 gap-5">
      {/* Success Alert Banner overlay */}
      <AnimatePresence>
        {successAlert && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-[99] bg-secondary text-white p-4 rounded-xl shadow-2xl flex items-center gap-3 border border-outline-variant/30"
          >
            <CheckCircle className="w-5 h-5 text-secondary-container" />
            <div>
              <p className="font-bold text-xs uppercase tracking-wider">Security Synchronized</p>
              <p className="text-sm opacity-90">{successAlert}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner / Clinic Health Metrics */}
      <header className="col-span-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-xl border border-outline-variant/35 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-primary-container p-2.5 rounded-lg shrink-0">
            <Command className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-primary">Doctor Consultation Console</h1>
            <p className="text-xs text-on-surface-variant font-mono">MedNexus Clinical Module</p>
          </div>
        </div>

        <div className="flex items-center gap-3 border-l border-outline-variant pl-4 py-1">
          <img 
            src={activeDoc.avatar} 
            alt={activeDoc.name} 
            className="w-9 h-9 rounded-full border border-secondary object-cover"
          />
          <div className="text-right">
            <h2 className="text-xs font-bold text-on-surface">{activeDoc.name}</h2>
            <div className="text-[9px] text-secondary font-mono font-extrabold uppercase tracking-wider">
              {activeDoc.department} DEPT
            </div>
          </div>
        </div>
      </header>

      {/* Side patient index roster (Left Col) */}
      <aside className="col-span-12 lg:col-span-3 flex flex-col gap-4 h-full">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-on-surface">Queue Roster</h2>
          <span className="bg-secondary/15 text-secondary px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider">
            {patients.length} Registered
          </span>
        </div>

        <div className="flex-1 space-y-2 max-h-[360px] lg:max-h-[500px] overflow-y-auto pr-1">
          {patients.map((p) => {
            const isActive = selectedPatient.id === p.id;
            return (
              <div 
                key={p.id}
                onClick={() => setSelectedPatient(p)}
                className={`p-3 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                  isActive 
                    ? 'glass-card border-secondary bg-secondary-container/5 shadow-sm' 
                    : 'bg-white border-outline-variant/60 hover:border-secondary'
                }`}
              >
                {isActive && <div className="absolute top-0 left-0 w-1 h-full bg-secondary"></div>}
                
                <div className="flex justify-between items-start mb-1.5">
                  <span className={`text-[9px] font-mono font-bold py-0.5 px-1.5 rounded ${isActive ? 'bg-secondary text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>
                    {isActive ? "IN SESSION" : p.upcomingAppointmentTime || "PENDING"}
                  </span>
                  {isActive && <span className="w-2 h-2 rounded-full bg-secondary animate-pulse mt-1"></span>}
                </div>
                
                <h3 className="font-bold text-sm text-on-surface">{p.name}</h3>
                <p className="text-xs text-on-surface-variant truncate">{p.condition}</p>

                <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-outline border-t border-outline-variant/30 pt-2">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-secondary" />
                    Remaining: {p.remainingMinutes || p.predictedWaitTimeMinutes}m
                  </span>
                  <span className="bg-surface-container-low px-1.5 py-0.5 rounded text-secondary font-bold">
                    ID: #{p.id}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Delay flow control indicators */}
        <div className="bg-surface-container/60 p-3 rounded-xl border border-outline-variant/50 mt-auto shadow-inner space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-on-surface">Flow Signals</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={emergencyActive}
                onChange={(e) => onToggleEmergency(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-9 h-5 bg-outline-variant/60 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-error"></div>
              <span className="ml-2 text-[10px] font-mono font-bold text-error uppercase">EMER</span>
            </label>
          </div>

          <div className="relative">
            <button 
              onClick={handleRunningLateClick}
              className={`w-full text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all text-white ${doctorDelay > 0 ? 'bg-secondary' : 'bg-primary hover:bg-black'}`}
            >
              <Clock className="w-3.5 h-3.5" />
              {doctorDelay > 0 ? `Late Signal Active (+${doctorDelay}m)` : "Broadcast Late Alert"}
            </button>

            {showDelayPicker && (
              <div className="absolute bottom-full mb-1.5 left-0 w-full glass-card border border-outline-variant/80 rounded-xl p-3 shadow-2xl z-50 animate-bounce">
                <p className="text-[10px] font-bold text-outline uppercase tracking-wider text-center mb-2.5">
                  Trigger Delay Duration
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[15, 30, 45].map((time) => (
                    <button 
                      key={time}
                      onClick={() => selectDelay(time)}
                      className="px-1.5 py-2 text-xs font-mono font-bold text-secondary bg-secondary-container/10 border border-secondary/20 rounded hover:bg-secondary hover:text-white transition-all"
                    >
                      +{time}m
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Roster detail work (Center Col) */}
      <section className="col-span-12 lg:col-span-9 flex flex-col gap-5 h-full">
        {/* Active Patient detail snapshots */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* AI snapshot */}
          <div className="md:col-span-8 glass-card p-5 rounded-xl border border-secondary/20 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute right-3 top-3 text-[50px] opacity-10 pointer-events-none text-secondary">
              <Sparkles className="w-16 h-16" />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-secondary text-white rounded-lg">
                <Sparkles className="w-4 h-4 fill-current text-secondary-container" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-on-surface">MedNexus AI Insights</h3>
                <p className="text-[10px] text-outline font-mono">Durable Predictive Modeling</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[9px] font-bold tracking-wider text-outline uppercase mb-1">CLINICAL RETENTION METRICS</p>
                <p className="font-bold text-base text-on-surface">{selectedPatient.condition}</p>
                <p className="text-xs text-on-surface-variant flex items-center gap-1.5 mt-0.5">
                  Medication Adherence: <strong className="text-secondary">{selectedPatient.medicationAdherence}%</strong>
                  • 
                  No-Show Risk Factor: <strong className="text-error">{selectedPatient.noShowRiskPercentage}%</strong>
                </p>
              </div>

              <div className="border-t border-outline-variant/35 pt-3">
                <div className="flex justify-between items-center gap-2">
                  <p className="text-[9px] font-bold tracking-wider text-outline uppercase">AI CASE SUMMARY PROGRESSION</p>
                  <button 
                    onClick={onTriggerSummaryGeneration} 
                    disabled={generatingSummary}
                    className="text-[9px] font-bold text-secondary hover:underline flex items-center gap-0.5 shrink-0"
                  >
                    <RefreshCw className={`w-2.5 h-2.5 ${generatingSummary ? 'animate-spin' : ''}`} />
                    {generatingSummary ? "RE-GENERATING..." : "RUN LIVE GEMINI RE-ANALYSIS"}
                  </button>
                </div>
                {generatingSummary ? (
                  <div className="h-10 flex items-center gap-2 mt-1">
                    <span className="w-2.5 h-2.5 bg-secondary rounded-full animate-bounce"></span>
                    <span className="w-2.5 h-2.5 bg-secondary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2.5 h-2.5 bg-secondary rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    <p className="text-xs text-secondary italic font-mono">Gemini analyzing full timeline history...</p>
                  </div>
                ) : (
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed bg-surface-container-low/50 p-2 rounded border border-outline-variant/35">
                    {aiPatientSummary || "No predictive summary processed. Click standard diagnostic refresh to analyze patients records via Gemini."}
                  </p>
                )}
              </div>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-outline-variant/30 pt-3">
              <span className="px-2 py-0.5 bg-surface-container text-on-surface-variant rounded text-[9px] font-mono font-bold">Diagnosed: 3y ago</span>
              <span className="px-2 py-0.5 bg-surface-container text-on-surface-variant rounded text-[9px] font-mono font-bold">HbA1c Trend: Stable</span>
              <span className="px-2 py-0.5 bg-error-container text-on-error-container rounded text-[9px] font-mono font-extrabold flex items-center gap-0.5">
                Dropout Risk: {selectedPatient.dropoutRisk}
              </span>
            </div>
          </div>

          {/* Vitals snapshot */}
          <div className="md:col-span-4 bg-on-primary-fixed text-white p-5 rounded-xl flex flex-col justify-between shadow-md relative overflow-hidden">
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold tracking-widest text-on-primary-container uppercase">Emergency Telemetry</span>
                <span className="w-2.5 h-2.5 bg-secondary border border-white rounded-full animate-ping"></span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-white">{selectedPatient.heartRate}</span>
                <span className="text-[10px] text-outline-variant font-bold">BPM pulse</span>
              </div>

              {/* simulated cardiac rhythmic strip */}
              <div className="h-10 w-full mt-3 rounded overflow-hidden relative flex items-center justify-center bg-black/35 border border-outline-variant/35">
                <svg className="w-full h-8 stroke-secondary stroke-2 fill-none" viewBox="0 0 100 20">
                  <path d="M0,10 L30,10 L35,2 L40,18 L45,10 L70,10 L75,2 L80,18 L85,10 L100,10" />
                </svg>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#131b2e] to-transparent w-full opacity-60"></div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-outline-variant/30 pt-3">
              <div>
                <p className="text-[9px] text-on-primary-container uppercase font-bold">O2 SAT</p>
                <p className="font-mono text-sm font-bold text-secondary-container">{selectedPatient.oxygenSat}%</p>
              </div>
              <div>
                <p className="text-[9px] text-on-primary-container uppercase font-bold">BP</p>
                <p className="font-mono text-sm font-bold">{selectedPatient.systolicBP}/{selectedPatient.diastolicBP}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action centers (Lab and prescriptions) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Prescription Desk */}
          <div className="bg-white border border-outline-variant/50 p-5 rounded-xl relative overflow-hidden flex flex-col shadow-sm">
            <h3 className="text-sm font-bold text-on-surface flex items-center gap-2 mb-3.5">
              <Pill className="w-4 h-4 text-secondary" />
              Prescription Desk
            </h3>

            <div className="space-y-2 flex-1 max-h-[140px] overflow-y-auto mb-4">
              {prescriptions.map((p) => (
                <div key={p.id} className="flex justify-between items-center p-2 bg-surface-container-low rounded border border-outline-variant/30">
                  <div>
                    <h4 className="font-bold text-xs text-on-surface">{p.medicationName}</h4>
                    <p className="text-[10px] text-on-surface-variant truncate max-w-[200px]">{p.dosage}</p>
                  </div>
                  <span className="text-[9px] font-mono font-bold text-secondary px-1.5 py-0.5 rounded bg-secondary-container/20 shrink-0">
                    {p.status}
                  </span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setShowPrescriptionModal(true)}
              className="w-full py-2 bg-secondary text-white rounded-lg font-bold text-xs hover:opacity-90 transition-all flex items-center justify-center gap-1 mt-auto"
            >
              <Plus className="w-3.5 h-3.5" /> Sign New Prescription
            </button>
          </div>

          {/* Diagnostic Order desk */}
          <div className="bg-white border border-outline-variant/50 p-5 rounded-xl relative overflow-hidden flex flex-col shadow-sm">
            <h3 className="text-sm font-bold text-on-surface flex items-center gap-2 mb-3.5">
              <Microscope className="w-4 h-4 text-secondary" />
              Diagnostic Lab Center
            </h3>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <button 
                onClick={() => triggerLabQuickOrder('Full Panel', 'ROUTINE')}
                className="p-2.5 bg-surface-container hover:bg-surface-container-high text-on-background rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <div className="w-1.5 h-1.5 bg-secondary rounded-full"></div>
                Full Panel
              </button>
              <button 
                onClick={() => triggerLabQuickOrder('X-Ray/MRI', 'URGENT')}
                className="p-2.5 bg-surface-container hover:bg-surface-container-high text-on-background rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <div className="w-1.5 h-1.5 bg-error rounded-full animate-ping"></div>
                X-Ray/MRI
              </button>
              <button 
                onClick={() => triggerLabQuickOrder('ECG', 'URGENT')}
                className="p-2.5 bg-surface-container hover:bg-surface-container-high text-on-background rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <div className="w-1.5 h-1.5 bg-error rounded-full"></div>
                ECG Cardiology
              </button>
              <button 
                onClick={() => triggerLabQuickOrder('Lipid Profile', 'ROUTINE')}
                className="p-2.5 bg-surface-container hover:bg-surface-container-high text-on-background rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <div className="w-1.5 h-1.5 bg-outline rounded-full"></div>
                Lipid Status
              </button>
            </div>

            <button 
              onClick={() => triggerLabQuickOrder('Full Panel', 'URGENT')}
              className="w-full py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white rounded-lg font-bold text-xs transition-all mt-auto flex items-center justify-center gap-1"
            >
              <Send className="w-3.5 h-3.5" /> Submit Urgent Blood Order
            </button>
          </div>
        </div>

        {/* Clinical Notes editor */}
        <div className="bg-white border border-outline-variant rounded-xl p-5 shadow-sm flex-1 flex flex-col gap-3 min-h-[180px]">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
              <FileText className="w-4 h-4 text-secondary" />
              Clinical Consultation Notes (Visit #8821)
            </h3>
            <div className="flex gap-2">
              <button className="p-1.5 text-outline hover:text-secondary rounded hover:bg-surface-container transition-all">
                <Mic className="w-4 h-4" />
              </button>
              <button className="p-1.5 text-outline hover:text-secondary rounded hover:bg-surface-container transition-all">
                <Paperclip className="w-4 h-4" />
              </button>
            </div>
          </div>

          <textarea 
            value={clinicalNotes}
            onChange={(e) => setClinicalNotes(e.target.value)}
            className="flex-1 w-full p-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-sm opacity-90 focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:bg-white resize-none text-on-background" 
            placeholder="Document vital observations, patient symptoms checklist, and post-consult prescriptions timeline updates here..."
          />

          <div className="flex justify-between items-center border-t border-outline-variant/35 pt-3 mt-1 shrink-0">
            <p className="text-[10px] text-outline font-mono italic">
              Auto-saving observations securely to MedNexus EHR Database...
            </p>
            <button 
              onClick={handleFinalize}
              disabled={isNotesSaving || !clinicalNotes}
              className="bg-primary hover:bg-black disabled:bg-surface-container-dim text-white px-6 py-2 rounded-lg font-bold text-xs tracking-wider uppercase transition-all"
            >
              {isNotesSaving ? "SAVING CASE RECORDS..." : "Finalize Session"}
            </button>
          </div>
        </div>
      </section>

      {/* Prescription Form Dialog Modal */}
      {showPrescriptionModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden border border-outline-variant shadow-2xl"
          >
            <div className="bg-primary p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-secondary-container" />
                <h3 className="font-bold text-base">New Prescription Vault Authorization</h3>
              </div>
              <button 
                onClick={() => setShowPrescriptionModal(false)}
                className="text-white hover:opacity-80 font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={submitPrescription} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">
                  Medication Name & Strength
                </label>
                <input 
                  type="text" 
                  value={newMedName}
                  onChange={(e) => setNewMedName(e.target.value)}
                  placeholder="e.g. Metformin 500mg, Lisinopril 10mg"
                  className="w-full border border-outline-variant rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 bg-surface-container-low text-on-background"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase mb-1">
                  Dosage Schedule Instructions
                </label>
                <input 
                  type="text" 
                  value={newMedDosage}
                  onChange={(e) => setNewMedDosage(e.target.value)}
                  placeholder="e.g. Once daily in morning, twice with meals"
                  className="w-full border border-outline-variant rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 bg-surface-container-low text-on-background"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowPrescriptionModal(false)}
                  className="px-4 py-2 border border-outline-variant text-on-surface-variant rounded-lg text-xs font-bold hover:bg-surface-container transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-secondary text-white rounded-lg text-xs font-bold hover:opacity-90 transition-all flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Authorize & Sign
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
