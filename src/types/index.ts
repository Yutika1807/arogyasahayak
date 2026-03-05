export interface User {
  id: string;
  fullName: string;
  email: string;
  age: number;
  mobile: string;
  bloodGroup?: string;
  password: string;
  allergies?: string[];
  height?: number;
  weight?: number;
  medicalConditions?: string[];
  surgeries?: string[];
  createdAt: string;
}

export interface Medicine {
  id: string;
  name: string;
  dose: string;
  times: string[];
  startDate: string;
  endDate?: string;
  reminders: boolean;
  completed?: string[];
}

export interface PatientRecord {
  id: string;
  date: string;
  type: 'symptom' | 'diagnosis' | 'test' | 'surgery' | 'allergy';
  title: string;
  description: string;
  attachments?: string[];
  doctor?: string;
}

export interface DiseaseAlert {
  id: string;
  location: {
    lat: number;
    lng: number;
    area: string;
  };
  disease: string;
  cases: number;
  severity: 'low' | 'medium' | 'high';
  date: string;
  reportedBy?: string;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  phone: string;
  emergency: boolean;
  specialties: string[];
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface InsurancePolicy {
  id: string;
  provider: string;
  policyNumber: string;
  validTill: string;
  coverage: string[];
  premium: number;
}