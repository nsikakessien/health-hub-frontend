export type Role = "PATIENT" | "DOCTOR" | "PHARMACIST" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}

export interface Appointment {
  id: string;
  patientId: string;
  patient: { name: string; email: string };
  date: string;
  time: string;
  department: string;
  status: string;
  createdAt?: string;
}

export interface LabOrder {
  id: string;
  patientId: string;
  patient: { name: string; email: string };
  testType: string;
  status: string;
  orderedAt: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  patient: { name: string; email: string };
  medication: string;
  dosage: string;
  status: string;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export type ActiveTab = "appointments" | "labs" | "pharmacy";
