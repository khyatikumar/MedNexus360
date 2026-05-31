import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, TrendingDown, Users, Clock, AlertTriangle, 
  Search, ShieldAlert, Heart, Eye, Microscope, Activity, 
  MoreVertical, RefreshCw, Calendar, Sparkles
} from 'lucide-react';
import { Doctor, Patient } from '../types';

interface AdminDashboardProps {
  doctors: Doctor[];
  patients: Patient[];
  onTriggerIntervention: () => void;
  interventionTriggered: boolean;
  onNavigateToView: (view: 'admin' | 'doctor' | 'patient' | 'discovery') => void;
  occupancy: number;
}

export default function AdminDashboard({
  doctors,
  patients,
  onTriggerIntervention,
  interventionTriggered,
  onNavigateToView,
  occupancy,
}: AdminDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDeptFilter, setActiveDeptFilter] = useState<string>('ALL DEPTS');

  // Filter doctors based on department
  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.department.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeDeptFilter === 'ALL DEPTS') return matchesSearch;
    if (activeDeptFilter === 'ON CALL') return matchesSearch && doc.liveStatus === 'ACTIVE';
    return matchesSearch && doc.department === activeDeptFilter;
  });

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-outline-variant/35">
        <h1 className="text-xl font-bold text-primary flex items-center gap-2">
          MedNexus 360 Operational Hub
          <span className="text-[10px] font-mono tracking-widest bg-primary-container text-on-primary-container px-2 py-0.5 rounded font-medium">ADMIN v2.1</span>
        </h1>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
          <input 
            type="text" 
            placeholder="Search operations or doctors..." 
            className="w-full pl-9 pr-4 py-1.5 bg-surface-container-low border border-outline-variant rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 text-on-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Operational Risk Banner */}
      {!interventionTriggered ? (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-error-container text-on-error-container p-4 rounded-xl border border-error/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="bg-error text-on-error p-2.5 rounded-full shrink-0 flex items-center justify-center animate-bounce">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base flex items-center gap-2">
                Operational Risk Detected
                <span className="text-xs font-mono px-2 py-0.5 bg-error text-white rounded">AI Warning</span>
              </h3>
              <p className="text-sm mt-0.5 max-w-2xl text-on-surface-variant">
                High Risk of Treatment Dropout in <strong className="text-error font-extrabold underline decoration-wavy">Cardiology</strong> — 5 Patients flagged by AI predictive compliance modeling.
              </p>
            </div>
          </div>
          <button 
            onClick={onTriggerIntervention}
            className="w-full md:w-auto bg-error text-on-error px-5 py-2 rounded-lg font-bold text-xs tracking-wider uppercase hover:opacity-95 transition-all shadow-md shrink-0 flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" /> INTERVENE NOW
          </button>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-secondary-container/30 text-on-secondary-container p-4 rounded-xl border border-secondary/30 flex items-center justify-between shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="bg-secondary text-white p-2 rounded-full">
              <RefreshCw className="w-4 h-4 animate-spin" />
            </div>
            <div>
              <p className="font-bold text-sm">Automated Outreach Triggered Successfuly</p>
              <p className="text-xs text-on-surface-variant">AI scheduled 5 telehealth checkups along with daily medication reminders. Cardiology retention risk mitigated.</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Real-time Flow Analytics Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Occupancy Card */}
        <div className="glass-card p-5 rounded-xl border border-outline-variant flex flex-col justify-between h-40 relative overflow-hidden group">
          <div>
            <span className="text-xs font-bold tracking-wider text-on-surface-variant uppercase flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-secondary" /> Current Occupancy
            </span>
            <div className="text-5xl font-black text-primary mt-2 flex items-baseline">
              {occupancy}
              <span className="text-xl text-on-surface-variant font-normal ml-0.5">%</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-error text-xs font-bold mt-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+4% from last hour</span>
          </div>
          <div className="absolute right-3 top-3 w-1.5 h-1.5 rounded-full bg-error animate-ping"></div>
        </div>

        {/* Avg Wait Time Card */}
        <div className="glass-card p-5 rounded-xl border border-outline-variant flex flex-col justify-between h-40 relative overflow-hidden">
          <div>
            <span className="text-xs font-bold tracking-wider text-on-surface-variant uppercase flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-secondary" /> Average Wait Time
            </span>
            <div className="text-5xl font-black text-primary mt-2 flex items-baseline">
              22
              <span className="text-xl text-on-surface-variant font-normal ml-0.5">m</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-secondary text-xs font-bold mt-2">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>-12m optimized by AI Flow Engine</span>
          </div>
        </div>

        {/* No-show Risk Card */}
        <div className="glass-card p-5 rounded-xl border border-outline-variant flex flex-col justify-between h-40 relative overflow-hidden">
          <div className="z-10">
            <span className="text-xs font-bold tracking-wider text-on-surface-variant uppercase flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-error" /> Today's No-Show Risk
            </span>
            <div className="text-5xl font-black text-error mt-2 flex items-baseline">
              {interventionTriggered ? '4' : '12'}
              <span className="text-xl text-on-surface-variant font-normal ml-0.5">%</span>
            </div>
          </div>
          <div className="z-10 flex items-center gap-2 text-on-surface-variant text-xs font-mono bg-surface-container-high/40 px-2 py-1 rounded w-fit">
            [ALGO-V4 ACTIVE]
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none text-outline">
            <Users className="w-28 h-28" />
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid Body */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Active Queue Map */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
              Active Queue Map
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
            </h2>
            <span className="font-mono text-[10px] text-secondary bg-secondary-container/20 px-2.5 py-1 rounded font-bold uppercase tracking-wider">
              Live Updates
            </span>
          </div>

          <div className="space-y-3">
            {/* Cardiology */}
            <div className="glass-card p-3 rounded-xl border-l-4 border-error flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-error-container/30 flex items-center justify-center text-error shrink-0">
                  <Heart className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <div className="font-bold text-sm text-on-background">Cardiology</div>
                  <div className="text-xs text-on-surface-variant">Wait Time: 45m (High)</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-xs text-error font-medium">CRITICAL</div>
                <div className="w-16 h-1.5 bg-surface-container rounded-full mt-1.5 overflow-hidden">
                  <div className="w-full h-full bg-error rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Radiology */}
            <div className="glass-card p-3 rounded-xl border-l-4 border-tertiary-fixed-dim flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-tertiary-fixed/30 flex items-center justify-center text-on-tertiary-fixed-variant shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-on-background">Radiology</div>
                  <div className="text-xs text-on-surface-variant">Wait Time: 18m</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-xs text-on-tertiary-fixed-variant font-medium">BUSY</div>
                <div className="w-16 h-1.5 bg-surface-container rounded-full mt-1.5 overflow-hidden">
                  <div className="w-[65%] h-full bg-tertiary-fixed-dim rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Labs */}
            <div className="glass-card p-3 rounded-xl border-l-4 border-secondary flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary-container/20 flex items-center justify-center text-secondary shrink-0">
                  <Microscope className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-on-background">Labs</div>
                  <div className="text-xs text-on-surface-variant">Wait Time: 4m (Best)</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-xs text-secondary font-medium">OPTIMAL</div>
                <div className="w-16 h-1.5 bg-surface-container rounded-full mt-1.5 overflow-hidden">
                  <div className="w-[15%] h-full bg-secondary rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Emergency */}
            <div className="glass-card p-3 rounded-xl border-l-4 border-error flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-error-container/30 flex items-center justify-center text-error' shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-on-background">Emergency Ward</div>
                  <div className="text-xs text-on-surface-variant">Capacity Load: 92%</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-xs text-error font-medium font-bold">WARNING</div>
                <div className="w-16 h-1.5 bg-surface-container rounded-full mt-1.5 overflow-hidden">
                  <div className="w-[92%] h-full bg-error rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Floorplan visual heat banner */}
          <div className="relative rounded-xl overflow-hidden border border-outline-variant shadow-inner aspect-video">
            <img 
              alt="Hospital Facility Command Blueprint MAP" 
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=85&w=400" 
              className="w-full h-full object-cover grayscale opacity-35" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="pulse-glow flex items-center justify-center">
                <div className="w-5 h-5 bg-secondary border-2 border-white rounded-full shadow-lg"></div>
              </div>
            </div>
            
            <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-lg border border-outline-variant text-[10px] font-mono shadow-sm">
              ZONE A: {occupancy}% OCCUPANCY
            </div>

            <div className="absolute bottom-3 left-3 text-white text-xs font-semibold flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-error inline-block animate-ping"></span>
              Cardiology Congestion Alert
            </div>
          </div>
        </div>

        {/* Doctor Availability */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-on-surface">Doctor Availability</h2>
            <div className="flex gap-1.5">
              <button 
                onClick={() => setActiveDeptFilter('ALL DEPTS')}
                className={`px-3 py-1 text-xs rounded-full border transition-all ${activeDeptFilter === 'ALL DEPTS' ? 'bg-primary text-white border-primary' : 'bg-white text-on-surface border-outline-variant hover:bg-surface-container'}`}
              >
                ALL DEPTS
              </button>
              <button 
                onClick={() => setActiveDeptFilter('CARDIOLOGY')}
                className={`px-3 py-1 text-xs rounded-full border transition-all ${activeDeptFilter === 'CARDIOLOGY' ? 'bg-primary text-white border-primary' : 'bg-white text-on-surface border-outline-variant hover:bg-surface-container'}`}
              >
                CARDIOLOGY
              </button>
              <button 
                onClick={() => setActiveDeptFilter('ON CALL')}
                className={`px-3 py-1 text-xs rounded-full border transition-all ${activeDeptFilter === 'ON CALL' ? 'bg-primary text-white border-primary' : 'bg-white text-on-surface border-outline-variant hover:bg-surface-container'}`}
              >
                ON CALL
              </button>
            </div>
          </div>

          <div className="bg-white border border-outline-variant/60 rounded-xl shadow-sm overflow-hidden flex-1">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/60 text-xs font-bold text-outline uppercase tracking-wider">
                    <th className="p-3">Name & ID</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Live Status</th>
                    <th className="p-3">Current Task</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40 text-sm">
                  {filteredDoctors.map((doc) => (
                    <tr key={doc.id} className="hover:bg-secondary-container/5 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2.5">
                          <img 
                            src={doc.avatar} 
                            alt={doc.name} 
                            className="w-9 h-9 rounded-full object-cover border border-outline-variant"
                          />
                          <div>
                            <div className="font-bold text-on-surface">{doc.name}</div>
                            <div className="text-[10px] font-mono text-outline">{doc.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-surface-container-highest text-on-surface-variant rounded text-[10px] font-bold">
                          {doc.department}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${
                            doc.liveStatus === 'ACTIVE' ? 'bg-secondary' : 
                            doc.liveStatus === 'IN SURGERY' ? 'bg-error' : 'bg-tertiary-fixed-dim'
                          }`}></span>
                          <span className={`text-[10px] font-bold ${
                            doc.liveStatus === 'ACTIVE' ? 'text-secondary' : 
                            doc.liveStatus === 'IN SURGERY' ? 'text-error' : 'text-on-tertiary-fixed-variant'
                          }`}>
                            {doc.liveStatus === 'IN SURGERY' ? 'IN SURGERY' : doc.liveStatus}
                          </span>
                        </span>
                      </td>
                      <td className="p-3 text-xs text-on-surface-variant truncate max-w-[150px]">
                        {doc.currentTask}
                      </td>
                      <td className="p-3 text-right">
                        <button 
                          onClick={() => onNavigateToView('doctor')}
                          className="text-secondary hover:text-secondary-fixed-dim p-1 transition-colors"
                          title="Open Doctor View"
                        >
                          <MoreVertical className="w-4 h-4 text-outline hover:text-black" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredDoctors.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-sm text-outline">
                        No doctors match current department selection index.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Operational Trend Widget */}
          <div className="glass-card p-4 rounded-xl border border-outline-variant flex flex-col gap-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-on-background flex items-center gap-1">
                Resource Utilization Trend (24h)
                <span className="text-[10px] bg-secondary-container/35 px-1.5 text-secondary font-mono rounded">SMART LOAD</span>
              </h3>
              <span className="font-mono text-[10px] text-outline">LAST SYNC INDEX: 14:02:45</span>
            </div>

            <div className="h-24 flex items-end gap-1.5 px-2 mt-2">
              {/* CSS Bars */}
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[40%] rounded-t-sm" title="08:00 - 40%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[55%] rounded-t-sm" title="10:00 - 55%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[75%] rounded-t-sm" title="12:00 - 75%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[85%] rounded-t-sm" title="14:00 - 85%"></div>
              <div className="flex-1 bg-error/30 hover:bg-error/45 transition-all h-[95%] rounded-t-sm" title="16:00 - 95% Peak Load"></div>
              <div className="flex-1 bg-error/30 hover:bg-error/45 transition-all h-[90%] rounded-t-sm animate-pulse" title="18:00 - 90%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[70%] rounded-t-sm" title="20:00 - 70%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[60%] rounded-t-sm" title="22:00 - 60%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[50%] rounded-t-sm" title="00:00 - 50%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[45%] rounded-t-sm" title="02:00 - 45%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[55%] rounded-t-sm" title="04:00 - 55%"></div>
              <div className="flex-1 bg-secondary/15 hover:bg-secondary/25 transition-all h-[65%] rounded-t-sm" title="06:00 - 65%"></div>
            </div>
            
            <div className="flex justify-between text-[9px] font-mono text-outline px-2 mt-1">
              <span>08:00</span>
              <span>12:00</span>
              <span>16:00 (Peak)</span>
              <span>20:00</span>
              <span>00:00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
