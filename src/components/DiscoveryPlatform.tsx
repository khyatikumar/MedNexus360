import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Star, Navigation, Check, Sparkles,
  ChevronRight, Compass, ShieldAlert, Cpu, Heart,
  X, Send, RefreshCw, Layers, Plus, Minus, MapPin
} from 'lucide-react';
import { Hospital, SymptomMessage } from '../types';

interface DiscoveryPlatformProps {
  hospitals: Hospital[];
  onBookHospitalSlot: (hospitalName: string, waitTime: number) => void;
}

export default function DiscoveryPlatform({
  hospitals,
  onBookHospitalSlot,
}: DiscoveryPlatformProps) {
  const [searchVal, setSearchVal] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All Specializations');
  const [maxWaitTime, setMaxWaitTime] = useState(25);
  const [satisfactionStars, setSatisfactionStars] = useState(4);
  const [compareList, setCompareList] = useState<string[]>([]);

  // Symptom checker chat states
  const [showSymptomChecker, setShowSymptomChecker] = useState(false);
  const [symptomMessage, setSymptomMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<SymptomMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: "Hello! I am your real-time clinical triage assistant. Please describe your symptoms or discomforts in detail (e.g. chest pressure, chronic body ache, dizziness) so I can map you to the correct facility, specialty, and urgency level."
    }
  ]);
  const [sendingChat, setSendingChat] = useState(false);

  // Filter hospitals based on user filters
  const filteredHospitals = hospitals.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchVal.toLowerCase()) || 
                          h.specialty.toLowerCase().includes(searchVal.toLowerCase()) ||
                          h.tags.some(tag => tag.toLowerCase().includes(searchVal.toLowerCase()));
    
    const matchesSpecialty = selectedSpecialty === 'All Specializations' || h.specialty === selectedSpecialty;
    const matchesWaitTime = h.waitTimeMinutes <= maxWaitTime;

    return matchesSearch && matchesSpecialty && matchesWaitTime;
  });

  const toggleCompare = (id: string) => {
    if (compareList.includes(id)) {
      setCompareList(compareList.filter(item => item !== id));
    } else {
      if (compareList.length < 3) {
        setCompareList([...compareList, id]);
      } else {
        alert("You can compare up to 3 hospitals simultaneously.");
      }
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomMessage.trim()) return;

    const userMsg: SymptomMessage = {
      id: `chat-${Math.random()}`,
      sender: 'user',
      text: symptomMessage,
    };

    setChatMessages(prev => [...prev, userMsg]);
    setSymptomMessage('');
    setSendingChat(true);

    try {
      const response = await fetch('/api/symptom-checker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: chatMessages,
          currentMessage: userMsg.text,
        }),
      });

      const parsedData = await response.json();
      const botMsg: SymptomMessage = {
        id: `chat-${Math.random()}`,
        sender: 'assistant',
        text: parsedData.reply || "Unable to parse triage advice.",
        priority: parsedData.priority || "NORMAL",
        specialists: parsedData.specialists || [],
        recommendedHospitalId: parsedData.recommendedHospitalId,
      };

      setChatMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Error connecting with triage endpoint:", error);
      const errBotMsg: SymptomMessage = {
        id: `chat-${Math.random()}`,
        sender: 'assistant',
        text: "I was unable to establish a secure connection with our clinical service engines. However, please evaluate immediate services if you are experiencing severe symptoms such as chest pain or rapid shortness of breath."
      };
      setChatMessages(prev => [...prev, errBotMsg]);
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Search Header Banner */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-outline-variant/35 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-secondary p-2.5 rounded-lg shrink-0 text-white">
            <Compass className="w-5 h-5 animate-spin-[animation-duration:30s]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-primary">Discover Optimal Hospital Node</h1>
            <p className="text-xs text-on-surface-variant font-mono">Real-time Crowding & Wait-time Diagnostics Indexes</p>
          </div>
        </div>

        <button 
          onClick={() => setShowSymptomChecker(true)}
          className="flex items-center gap-2 bg-primary hover:bg-black text-white text-xs font-bold py-2 px-4 rounded-full shadow transition-all"
        >
          <Sparkles className="w-4 h-4 text-secondary-container" />
          AI SYMPTOM CHECKER
        </button>
      </div>

      {/* Specialty, Wait time and Star Ratings Filters bar */}
      <section className="bg-white/90 p-4 rounded-xl border border-outline-variant/50 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex flex-col gap-1 min-w-[160px]">
            <label className="text-[10px] font-bold text-outline uppercase tracking-wider font-mono">Specialty Core</label>
            <select 
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="border-none bg-surface-container py-1 px-3 text-xs rounded-lg font-bold text-on-surface focus:ring-secondary focus:bg-white"
            >
              <option>All Specializations</option>
              <option>Cardiology</option>
              <option>Emergency Care</option>
              <option>Neurology</option>
              <option>Pediatrics</option>
              <option>Orthopedics</option>
            </select>
          </div>

          <div className="flex flex-col gap-1 min-w-[200px]">
            <label className="text-[10px] font-bold text-outline uppercase tracking-wider font-mono">Max Wait Time Goal</label>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-secondary">Under {maxWaitTime}m</span>
              <input 
                type="range" 
                min="5" 
                max="30" 
                value={maxWaitTime}
                onChange={(e) => setMaxWaitTime(parseInt(e.target.value))}
                className="w-24 accent-secondary bg-surface-container h-1 rounded"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-outline uppercase tracking-wider font-mono">Patient Satisfaction Index</label>
            <div className="flex gap-1 text-secondary mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setSatisfactionStars(star)}>
                  <Star className={`w-4 h-4 ${star <= satisfactionStars ? 'fill-current' : 'opacity-30'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative w-full sm:w-auto sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
          <input 
            type="text" 
            placeholder="Search specialties, or tags..." 
            className="w-full pl-9 pr-4 py-1.5 bg-surface-container-low border border-outline-variant rounded-lg text-xs font-medium focus:ring-2 focus:ring-secondary/50 text-on-background"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </div>
      </section>

      {/* Double Column content: list of clinics vs side minimap */}
      <div className="flex flex-1 overflow-hidden min-h-[350px] gap-4">
        {/* Comparison grid cards list */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredHospitals.map((h) => {
              const matchesCompare = compareList.includes(h.id);
              return (
                <div 
                  key={h.id}
                  className={`p-5 rounded-xl border flex flex-col justify-between h-full transition-all relative ${
                    h.bestMatch 
                      ? 'bg-secondary/5 border-secondary shadow-md' 
                      : 'bg-white border-outline-variant/60 hover:border-secondary shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-base font-bold text-on-surface">{h.name}</h3>
                        {h.bestMatch && (
                          <span className="bg-secondary text-white text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full">
                            BEST MATCH
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-on-surface-variant text-xs mt-1">
                        <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                        <span>{h.distance} away • {h.district}</span>
                      </div>
                    </div>

                    <div className="bg-primary px-3 py-1 rounded-full text-white text-[10px] font-mono shrink-0 font-bold flex items-center gap-1">
                      {h.mnxScore} <span className="opacity-50 text-[8px] font-sans">MNX</span>
                    </div>
                  </div>

                  {/* Operational parameters */}
                  <div className="grid grid-cols-3 gap-3 border-y border-outline-variant/35 py-3 mb-4 text-center">
                    <div>
                      <span className="text-[9px] font-bold text-outline-variant uppercase">Current wait</span>
                      <p className="text-lg font-bold text-secondary mt-0.5">{h.waitTimeMinutes}m</p>
                      <span className="text-[8px] text-outline font-mono">Real-time</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-outline-variant uppercase">Success Rate</span>
                      <p className="text-lg font-bold text-on-surface mt-0.5">{h.successRate}%</p>
                      <span className="text-[8px] text-outline font-mono">{h.specialty}</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-[outline] uppercase">Crowding</span>
                      <div className="flex justify-center items-center h-5 my-0.5">
                        <div className="w-12 h-1 bg-surface-container rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded ${h.crowdingLevel === 'HIGH' ? 'bg-error' : h.crowdingLevel === 'MODERATE' ? 'bg-amber-400' : 'bg-secondary'}`} 
                            style={{ width: `${h.crowdingPercentage}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className={`text-[9px] font-bold ${h.crowdingLevel === 'HIGH' ? 'text-error' : h.crowdingLevel === 'MODERATE' ? 'text-amber-600' : 'text-secondary'}`}>
                        {h.crowdingLevel}
                      </span>
                    </div>
                  </div>

                  {/* Highlights and facilities lists */}
                  <div className="flex flex-wrap gap-1 mb-5">
                    {h.tags.map(tag => (
                      <span key={tag} className="bg-surface-container-high px-2 py-0.5 text-[10px] rounded font-mono text-on-surface-variant font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Quick-action buttons */}
                  <div className="flex gap-2.5 mt-auto">
                    <button 
                      onClick={() => onBookHospitalSlot(h.name, h.waitTimeMinutes)}
                      className="flex-1 bg-secondary text-white py-2 rounded-lg font-bold text-xs hover:bg-secondary-dim hover:opacity-90 transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-secondary-container" /> Smart Book Slot
                    </button>
                    <button 
                      onClick={() => toggleCompare(h.id)}
                      className={`w-10 h-10 border rounded-lg hover:bg-surface-container-low transition-colors flex items-center justify-center shrink-0 ${matchesCompare ? 'border-primary bg-primary text-white hover:bg-black' : 'border-outline-variant text-outline'}`}
                      title={matchesCompare ? "Remove from comparison tracker" : "Compare hospital"}
                    >
                      <Layers className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredHospitals.length === 0 && (
              <div className="col-span-2 text-center p-8 bg-white border border-outline-variant/35 rounded-xl">
                <ShieldAlert className="w-6 h-6 text-outline mx-auto mb-2" />
                <p className="text-sm font-semibold text-on-surface">No Hospital Nodes Discovered</p>
                <p className="text-xs text-on-surface-variant mt-1">Please expand wait-time filter criteria or specialty ranges indexes.</p>
              </div>
            )}
          </div>
        </div>

        {/* Side mini-map tracker indexes */}
        <aside className="w-80 hidden xl:flex flex-col gap-4 bg-white border border-outline-variant/60 rounded-xl relative overflow-hidden p-4 shadow-sm shrink-0">
          <div className="absolute inset-0 bg-slate-100 opacity-60"></div>
          {/* Map Image Backdrop */}
          <div className="relative w-full h-40 rounded-lg overflow-hidden border border-outline-variant bg-slate-200">
            <img 
              alt="Medical Center Discovery command layout" 
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=300"
              className="w-full h-full object-cover grayscale opacity-35"
            />
            {/* Pulsing Indicators */}
            <div className="absolute top-1/4 left-1/3 group cursor-pointer">
              <div className="pulse-glow flex items-center justify-center">
                <div className="w-3.5 h-3.5 bg-secondary rounded-full border-2 border-white shadow shadow-secondary"></div>
              </div>
              <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-white border border-outline-variant shadow-lg px-2 py-0.5 rounded text-[8px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                St. Jude Research (Wait: 8m)
              </div>
            </div>

            <div className="absolute bottom-1/3 right-1/4 group cursor-pointer">
              <div className="pulse-glow flex items-center justify-center">
                <div className="w-3.5 h-3.5 bg-error rounded-full border-2 border-white shadow shadow-error animate-pulse"></div>
              </div>
              <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-white border border-outline-variant shadow-lg px-2 py-0.5 rounded text-[8px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                Central Metro (Wait: 12m)
              </div>
            </div>

            <div className="absolute top-4 right-4 bg-black/60 px-2 py-0.5 rounded text-[8px] text-white font-mono font-medium tracking-wider">
              CAD LIVE MAP TRACK
            </div>
          </div>

          {/* Regional Crowding Legend indexes */}
          <div className="relative z-10 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-outline-variant uppercase tracking-wider font-mono">Live Crowding Index</h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-on-surface-variant font-medium">Metro District Node</span>
                  <div className="flex items-center gap-1.5 font-mono">
                    <div className="w-12 h-1 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-secondary w-[40%] rounded-full"></div>
                    </div>
                    <span>40%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-on-surface-variant font-medium">North Highlands Node</span>
                  <div className="flex items-center gap-1.5 font-mono">
                    <div className="w-12 h-1 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-secondary w-[12%] rounded-full"></div>
                    </div>
                    <span>12%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-on-surface-variant font-medium">East Bay Node</span>
                  <div className="flex items-center gap-1.5 font-mono text-error font-bold animate-pulse">
                    <div className="w-12 h-1 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-error w-[88%] rounded-full"></div>
                    </div>
                    <span>88%</span>
                  </div>
                </div>
              </div>
            </div>

            {compareList.length > 0 && (
              <div className="mt-4 border-t border-outline-variant/45 pt-3 space-y-2">
                <p className="text-[10px] font-bold text-secondary uppercase font-mono">Comparison Index Active ({compareList.length}/3)</p>
                <div className="flex gap-1">
                  {compareList.map(id => {
                    const hospName = hospitals.find(h => h.id === id)?.name || id;
                    return (
                      <span key={id} className="text-[9px] font-bold bg-secondary-container/30 border border-secondary/20 text-on-secondary-container px-2 py-0.5 rounded truncate max-w-[80px]">
                        {hospName.split(' ')[0]}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Triage Assistant Chat Modal overlay */}
      <AnimatePresence>
        {showSymptomChecker && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[999] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-2xl border border-outline-variant mt-2 max-w-2xl w-full shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
            >
              {/* Header */}
              <div className="bg-primary/95 text-white p-5 flex items-center justify-between border-b border-outline-variant/35 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-secondary rounded-lg text-white">
                    <Sparkles className="w-5 h-5 fill-current text-secondary-container animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base leading-none">Diagnostic Triage Assistant</h3>
                    <p className="text-[10px] text-outline-variant font-mono mt-0.5">Powered by MedNexus Real-time Clinical Rules & Gemini</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowSymptomChecker(false)}
                  className="p-1 text-white/75 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[450px]">
                {chatMessages.map((msg) => {
                  const isBot = msg.sender === 'assistant';
                  return (
                    <div 
                      key={msg.id}
                      className={`flex gap-3.5 ${isBot ? 'justify-start' : 'justify-end'}`}
                    >
                      {isBot && (
                        <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 border border-secondary/20 shadow-inner">
                          <Cpu className="w-4 h-4" />
                        </div>
                      )}
                      
                      <div className={`p-3.5 rounded-xl border text-sm max-w-[80%] leading-relaxed ${
                        isBot 
                          ? msg.priority === 'URGENT'
                            ? 'bg-red-50 text-red-950 border-error/50 shadow-md decoration-wavy'
                            : 'bg-surface-container-low text-on-surface border-outline-variant/35'
                          : 'bg-secondary text-white border-secondary/25 shadow-md'
                      }`}>
                        {msg.priority === 'URGENT' && (
                          <div className="mb-2 flex items-center gap-1 text-[10px] font-mono font-extrabold text-error border-b border-error/20 pb-1 uppercase tracking-widest leading-none">
                            <ShieldAlert className="w-3.5 h-3.5 animate-bounce text-error fill-current" /> 
                            URGENT CARDIO-TRAUMA PRIORITY FLAG
                          </div>
                        )}
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        
                        {isBot && msg.specialists && msg.specialists.length > 0 && (
                          <div className="mt-3.5 pt-2 flex flex-wrap gap-1 border-t border-outline-variant/35 text-[9px] font-mono font-bold uppercase tracking-wider text-outline">
                            MAPPED CLINICIANS: 
                            {msg.specialists.map(spec => (
                              <span key={spec} className="bg-surface-container px-1.5 py-0.5 rounded text-on-surface-variant shrink-0">{spec}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {sendingChat && (
                  <div className="flex gap-3.5 justify-start">
                    <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 border border-secondary/20 shadow-inner">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="bg-surface-container-low text-on-surface border border-outline-variant/35 p-3 rounded-xl max-w-[80%]">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-secondary rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-secondary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-2 h-2 bg-secondary rounded-full animate-bounce [animation-delay:0.4s]"></span>
                        <span className="text-xs text-on-surface-variant font-mono">Gemini medical checks running...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChat} className="p-4 border-t border-outline-variant/75 bg-surface-container-lowest shrink-0">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Describe symptoms (e.g. chronic chest pressure, body stiffness, sudden high fatigue)..."
                    className="flex-1 border border-outline-variant/80 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/50 text-on-background"
                    value={symptomMessage}
                    onChange={(e) => setSymptomMessage(e.target.value)}
                    disabled={sendingChat}
                    required
                  />
                  <button 
                    type="submit" 
                    disabled={sendingChat || !symptomMessage.trim()}
                    className="bg-primary hover:bg-black disabled:bg-surface-container-dim text-white px-5 py-2.5 rounded-xl font-bold text-xs shrink-0 flex items-center gap-1.5 transition-all shadow-md"
                  >
                    SEND <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[10px] text-center text-outline-variant font-sans tracking-wide mt-3 uppercase font-medium leading-none">
                  clinical disclaimer: AI triage indices represent advice only. for medical emergencies call local services index immediately.
                </p>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
