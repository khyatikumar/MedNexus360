export interface Doctor {
  id: string; // #MD-XXXX
  name: string;
  department: string;
  liveStatus: 'ACTIVE' | 'IN SURGERY' | 'DELAYED' | 'ON CALL';
  currentTask: string;
  avatar: string;
  estimatedDelayMinutes?: number;
}

export interface Patient {
  id: string;
  name: string;
  avatar: string;
  condition: string;
  type: string; // e.g. "Type 2 Diabetes", "Hypertension", "Post-op"
  upcomingAppointmentTime?: string;
  predictedWaitTimeMinutes?: number;
  remainingMinutes?: number;
  medicationAdherence: number; // percentage
  systolicBP: number;
  diastolicBP: number;
  heartRate: number;
  temperature: number;
  oxygenSat: number;
  hbA1c: number;
  dropoutRisk: 'HIGH' | 'MEDIUM' | 'LOW';
  noShowRiskPercentage: number;
  suggestedArrivalWindow?: string;
  status?: string; // e.g., "IN SESSION", "UPCOMING"
}

export interface Hospital {
  id: string;
  name: string;
  mnxScore: number;
  bestMatch?: boolean;
  distance: string;
  district: string;
  waitTimeMinutes: number;
  successRate: number;
  specialty: string;
  crowdingLevel: 'MINIMAL' | 'LOW' | 'MODERATE' | 'HIGH';
  crowdingPercentage: number;
  facilities: string[];
  tags: string[];
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  type: string; // e.g. "chronic", "lab", "milestone"
  detail: string;
  status?: string;
}

export interface Prescription {
  id: string;
  medicationName: string;
  dosage: string;
  status: 'ACTIVE REFILL' | 'COMPLETED' | 'NEW';
  refillDaysLeft: number;
}

export interface LabOrder {
  id: string;
  type: 'Full Panel' | 'X-Ray/MRI' | 'Lipid Profile' | 'ECG';
  urgency: 'URGENT' | 'ROUTINE';
  status: 'PENDING' | 'COMPLETED';
  dateOrdered: string;
}

export interface SymptomMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  priority?: 'URGENT' | 'NORMAL';
  specialists?: string[];
  recommendedHospitalId?: string;
}
