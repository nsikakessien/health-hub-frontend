"use client";

import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  FlaskConical,
  Pill,
  PlusCircle,
  RefreshCw,
  Activity,
  CheckCircle2,
  Clock,
  User as UserIcon,
  ChevronRight,
  Sparkles,
  Stethoscope,
  LogOut,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  FolderOpen,
} from "lucide-react";
import {
  Appointment,
  LabOrder,
  Prescription,
  ApiResponse,
  ActiveTab,
  User,
  Role,
} from "./types";
import {
  LoadingButton,
  RecordSkeletonList,
  EmptyState,
} from "./components/UIState";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function HealthHub() {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthMode, setIsAuthMode] = useState<"login" | "register">("login");

  // Form Inputs & Loading States
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authRole, setAuthRole] = useState<Role>("PATIENT");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("appointments");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [labs, setLabs] = useState<LabOrder[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);

  // Specific Loading Trackers
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState<boolean>(false);
  const [isActionSubmitting, setIsActionSubmitting] = useState<boolean>(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // App Module Form Inputs
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [department, setDepartment] = useState("General Medicine");
  const [testType, setTestType] = useState("");
  const [targetPatientId, setTargetPatientId] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("healthhub_token");
    const savedUser = localStorage.getItem("healthhub_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    } else {
      setInitialLoading(false);
    }
  }, []);

  const fetchData = async () => {
    if (!token) return;
    setIsRefreshing(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [aptRes, labRes, rxRes] = await Promise.all([
        fetch(`${API_BASE}/health-schedule`, { headers }),
        fetch(`${API_BASE}/lab-connect`, { headers }),
        user?.role === "PHARMACIST" ||
        user?.role === "DOCTOR" ||
        user?.role === "ADMIN"
          ? fetch(`${API_BASE}/pharma-desk`, { headers })
          : Promise.resolve(null),
      ]);

      if (aptRes?.ok) {
        const apts: ApiResponse<Appointment[]> = await aptRes.json();
        if (apts.success) setAppointments(apts.data);
      }
      if (labRes?.ok) {
        const labData: ApiResponse<LabOrder[]> = await labRes.json();
        if (labData.success) setLabs(labData.data);
      }
      if (rxRes?.ok) {
        const rxData: ApiResponse<Prescription[]> = await rxRes.json();
        if (rxData.success) setPrescriptions(rxData.data);
      }
    } catch (err) {
      showToast("Error syncing ecosystem data");
    } finally {
      setIsRefreshing(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    if (isAuthMode === "register" && authPassword !== authConfirmPassword) {
      showToast("Passwords do not match");
      return;
    }

    setIsAuthSubmitting(true);
    const endpoint = isAuthMode === "login" ? "/auth/login" : "/auth/register";
    const payload =
      isAuthMode === "login"
        ? { email: authEmail, password: authPassword }
        : {
            email: authEmail,
            password: authPassword,
            name: authName,
            role: authRole,
          };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setToken(data.data.token);
        setUser(data.data.user);
        localStorage.setItem("healthhub_token", data.data.token);
        localStorage.setItem("healthhub_user", JSON.stringify(data.data.user));
        showToast(`Signed in as ${data.data.user.role}`);
      } else {
        showToast(data.message || "Authentication failed");
      }
    } catch (err) {
      showToast("Connection error");
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleCreateAppointment = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsActionSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/health-schedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date,
          time,
          department,
          patientId: targetPatientId,
        }),
      });
      const data: ApiResponse<Appointment> = await res.json();
      if (data.success) {
        setAppointments((prev) => [data.data, ...prev]);
        setDate("");
        setTime("");
        showToast("Appointment booked");
      } else {
        showToast(data.message || "Booking failed");
      }
    } catch (err) {
      showToast("Error creating appointment");
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleOrderLab = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !targetPatientId || !testType) return;
    setIsActionSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/lab-connect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ patientId: targetPatientId, testType }),
      });
      const data: ApiResponse<LabOrder> = await res.json();
      if (data.success) {
        setLabs((prev) => [data.data, ...prev]);
        setTestType("");
        setTargetPatientId("");
        showToast("Lab order dispatched");
      } else {
        showToast(data.message || "Action forbidden");
      }
    } catch (err) {
      showToast("Error dispatching lab test");
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("healthhub_token");
    localStorage.removeItem("healthhub_user");
  };

  // 1. Unauthenticated View with Loading Button
  if (!token || !user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/80 border border-slate-800 p-8 rounded-2xl w-full max-w-md shadow-2xl relative z-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Health Hub Portal
              </h1>
              <p className="text-xs text-slate-400">
                Secure Healthcare Authentication
              </p>
            </div>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {isAuthMode === "register" && (
              <>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    Ecosystem Role
                  </label>
                  <select
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value as Role)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="PATIENT">
                      PATIENT (HealthSchedule Access)
                    </option>
                    <option value="DOCTOR">
                      DOCTOR (LabConnect Order Authority)
                    </option>
                    <option value="PHARMACIST">
                      PHARMACIST (PharmaDesk Access)
                    </option>
                    <option value="ADMIN">ADMIN (Full Access)</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="text-xs text-slate-400 block mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-3 pr-10 text-slate-200 focus:outline-none focus:border-emerald-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {isAuthMode === "register" && (
              <div>
                <label className="text-xs text-slate-400 block mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={authConfirmPassword}
                    onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-3 pr-10 text-slate-200 focus:outline-none focus:border-emerald-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <LoadingButton
              type="submit"
              isLoading={isAuthSubmitting}
              loadingText={
                isAuthMode === "login" ? "Signing In..." : "Creating Account..."
              }
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-3 rounded-lg shadow-md"
            >
              {isAuthMode === "login" ? "Sign In" : "Create Account"}
            </LoadingButton>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() =>
                setIsAuthMode(isAuthMode === "login" ? "register" : "login")
              }
              className="text-xs text-emerald-400 hover:underline font-medium"
            >
              {isAuthMode === "login"
                ? "Need an account? Register"
                : "Already registered? Sign in"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. Authenticated Dashboard View
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden font-sans">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-5 right-5 z-50 bg-emerald-500 text-slate-950 font-semibold text-xs px-4 py-3 rounded-xl shadow-lg flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Health Hub
            </h1>
            <p className="text-[11px] text-slate-400">
              Role-Based Access Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-200">{user.name}</p>
            <span className="text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded">
              {user.role}
            </span>
          </div>

          <button
            onClick={fetchData}
            disabled={isRefreshing}
            className="p-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition disabled:opacity-50"
            title="Refresh Data"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 z-10">
        {/* Sidebar Navigation & Forms */}
        <div className="md:col-span-4 flex flex-col gap-5">
          <div className="bg-slate-900/60 border border-slate-800 p-2 rounded-2xl flex flex-col gap-1.5 shadow-xl">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 py-1">
              Services
            </p>

            <button
              onClick={() => setActiveTab("appointments")}
              className={`flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition-all ${
                activeTab === "appointments"
                  ? "bg-slate-800 text-white border border-slate-700"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-emerald-400" />
                HealthSchedule
              </span>
              <ChevronRight
                className={`w-3.5 h-3.5 ${activeTab === "appointments" ? "text-emerald-400" : "opacity-0"}`}
              />
            </button>

            <button
              onClick={() => setActiveTab("labs")}
              className={`flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition-all ${
                activeTab === "labs"
                  ? "bg-slate-800 text-white border border-slate-700"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FlaskConical className="w-4 h-4 text-amber-400" />
                LabConnect
              </span>
              <ChevronRight
                className={`w-3.5 h-3.5 ${activeTab === "labs" ? "text-amber-400" : "opacity-0"}`}
              />
            </button>

            <button
              onClick={() => setActiveTab("pharmacy")}
              className={`flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition-all ${
                activeTab === "pharmacy"
                  ? "bg-slate-800 text-white border border-slate-700"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Pill className="w-4 h-4 text-cyan-400" />
                PharmaDesk
              </span>
              <ChevronRight
                className={`w-3.5 h-3.5 ${activeTab === "pharmacy" ? "text-cyan-400" : "opacity-0"}`}
              />
            </button>
          </div>

          {/* Action Form */}
          <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 mb-4 flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              Service Action Panel
            </h3>

            {activeTab === "appointments" && (
              <form onSubmit={handleCreateAppointment} className="space-y-3">
                <p className="text-[11px] text-slate-400">
                  Available to PATIENT and DOCTOR roles.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 mb-1 block">
                      Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 mb-1 block">
                      Time
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 mb-1 block">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
                  >
                    <option>General Medicine</option>
                    <option>Dental (DentaFlow)</option>
                    <option>Radiology (ImagingHub)</option>
                  </select>
                </div>
                <LoadingButton
                  type="submit"
                  isLoading={isActionSubmitting}
                  loadingText="Booking..."
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2.5 rounded-lg shadow-md"
                >
                  Schedule Consultation
                </LoadingButton>
              </form>
            )}

            {activeTab === "labs" &&
              (user.role === "DOCTOR" || user.role === "ADMIN" ? (
                <form onSubmit={handleOrderLab} className="space-y-3">
                  <p className="text-[11px] text-amber-400 flex items-center gap-1 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" /> Doctor Authority
                    Authorized
                  </p>
                  <div>
                    <label className="text-[10px] text-slate-400 mb-1 block">
                      Patient ID (CUID)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. clx..."
                      value={targetPatientId}
                      onChange={(e) => setTargetPatientId(e.target.value)}
                      className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 mb-1 block">
                      Diagnostic Test
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Full Blood Count"
                      value={testType}
                      onChange={(e) => setTestType(e.target.value)}
                      className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200"
                      required
                    />
                  </div>
                  <LoadingButton
                    type="submit"
                    isLoading={isActionSubmitting}
                    loadingText="Dispatching..."
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-2.5 rounded-lg shadow-md"
                  >
                    Dispatch Diagnostic Test
                  </LoadingButton>
                </form>
              ) : (
                <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl text-center">
                  <Lock className="w-5 h-5 text-amber-500 mx-auto mb-2" />
                  <p className="text-xs text-slate-300 font-semibold">
                    Doctor Authorization Required
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Lab requests require explicit ordering authority from a
                    certified DOCTOR account.
                  </p>
                </div>
              ))}

            {activeTab === "pharmacy" && (
              <div className="p-3 bg-cyan-950/20 border border-cyan-800/40 rounded-xl">
                <p className="text-xs text-cyan-200/80 leading-relaxed flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  PharmaDesk provides execution feeds to verified PHARMACIST and
                  DOCTOR roles.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Display Area with Skeleton Loading & Empty States */}
        <div className="md:col-span-8 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800/60">
            <div>
              <h2 className="text-sm font-bold text-slate-200">
                {activeTab === "appointments" && "HealthSchedule Register"}
                {activeTab === "labs" && "LabConnect Diagnostics Queue"}
                {activeTab === "pharmacy" && "PharmaDesk Fulfillment Queue"}
              </h2>
              <p className="text-[11px] text-slate-500">
                Viewing records restricted by token role:{" "}
                <span className="text-slate-300 font-semibold">
                  {user.role}
                </span>
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[460px] space-y-3">
            {initialLoading ? (
              <RecordSkeletonList count={4} />
            ) : (
              <>
                {/* APPOINTMENTS TAB */}
                {activeTab === "appointments" &&
                  (appointments.length === 0 ? (
                    <EmptyState
                      title="No Appointments Found"
                      description="You don't have any scheduled appointments yet. Book your first consultation using the form."
                      icon={<Calendar className="w-6 h-6 text-emerald-400" />}
                    />
                  ) : (
                    appointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 flex justify-between items-center"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                            <UserIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-slate-200">
                              {apt.patient?.name || "Patient Record"}
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>{apt.department}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1 text-slate-500">
                                <Clock className="w-3 h-3" />
                                {apt.date} at {apt.time}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                          {apt.status}
                        </span>
                      </div>
                    ))
                  ))}

                {/* LABS TAB */}
                {activeTab === "labs" &&
                  (labs.length === 0 ? (
                    <EmptyState
                      title="No Diagnostic Orders"
                      description="There are currently no lab orders queued for processing in this system."
                      icon={<FlaskConical className="w-6 h-6 text-amber-400" />}
                    />
                  ) : (
                    labs.map((lab) => (
                      <div
                        key={lab.id}
                        className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 flex justify-between items-center"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                            <Activity className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-slate-200">
                              {lab.patient?.name || "Patient Record"}
                            </div>
                            <div className="text-[11px] text-amber-400/80 mt-0.5">
                              {lab.testType}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full">
                          {lab.status}
                        </span>
                      </div>
                    ))
                  ))}

                {/* PHARMACY TAB */}
                {activeTab === "pharmacy" &&
                  (user.role === "PHARMACIST" ||
                  user.role === "DOCTOR" ||
                  user.role === "ADMIN" ? (
                    prescriptions.length === 0 ? (
                      <EmptyState
                        title="No Prescriptions Waiting"
                        description="All medical prescriptions have been fulfilled and processed."
                        icon={<Pill className="w-6 h-6 text-cyan-400" />}
                      />
                    ) : (
                      prescriptions.map((rx) => (
                        <div
                          key={rx.id}
                          className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 flex justify-between items-center"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400">
                              <Pill className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-slate-200">
                                {rx.patient?.name}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {rx.medication} —{" "}
                                <span className="text-cyan-300">
                                  {rx.dosage}
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 rounded-full">
                            {rx.status}
                          </span>
                        </div>
                      ))
                    )
                  ) : (
                    <div className="p-8 text-center bg-slate-950/40 border border-slate-800 rounded-xl">
                      <Lock className="w-6 h-6 text-slate-500 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-slate-400">
                        Restricted Section
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        PharmaDesk records are restricted to PHARMACIST, DOCTOR,
                        and ADMIN roles.
                      </p>
                    </div>
                  ))}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
