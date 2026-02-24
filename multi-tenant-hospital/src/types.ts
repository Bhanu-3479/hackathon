export interface Hospital {
  id: number;
  name: string;
  subdomain: string;
  logo_url?: string;
  admin_email?: string;
  created_at: string;
}

export interface Patient {
  id: number;
  hospital_id: number;
  uid: string;
  name: string;
  dob: string;
  gender: string;
  blood_group: string;
  phone: string;
  address: string;
}

export interface Appointment {
  id: number;
  hospital_id: number;
  patient_id: number;
  doctor_id: number;
  patient_name?: string;
  doctor_name?: string;
  appointment_date: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  reason: string;
}

export interface HospitalStats {
  patients: number;
  appointments: number;
  doctors: number;
}

export interface User {
  id: number;
  hospital_id: number | null;
  name: string;
  email: string;
  role: 'super_admin' | 'hospital_admin' | 'doctor' | 'patient';
  specialization?: string;
  phone?: string;
  experience?: string;
}

export interface Doctor {
  id: number;
  name: string;
  email: string;
  specialization: string;
  phone: string;
  experience: string;
}

export interface Supplier {
  id: number;
  hospital_id: number;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface Medicine {
  id: number;
  hospital_id: number;
  name: string;
  category?: string;
  manufacturer?: string;
  unit_price: number;
  stock_quantity: number;
  min_stock_level: number;
  expiry_date?: string;
  supplier_id?: number;
}

export interface OpIpRecord {
  id: number;
  hospital_id: number;
  patient_id: number;
  doctor_id: number;
  patient_name?: string;
  doctor_name?: string;
  record_type: 'OP' | 'IP';
  admission_date: string;
  discharge_date?: string;
  diagnosis?: string;
  notes?: string;
}

export interface Invoice {
  id: number;
  hospital_id: number;
  patient_id: number;
  patient_name?: string;
  amount: number;
  status: 'pending' | 'paid' | 'cancelled';
  date: string;
  description?: string;
}
