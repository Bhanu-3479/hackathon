import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Settings, 
  Hospital as HospitalIcon, 
  Plus, 
  Search,
  ChevronRight,
  UserPlus,
  Stethoscope,
  LogOut,
  Mail,
  Phone,
  Shield,
  Building,
  Trash2,
  Menu,
  X,
  Package,
  Receipt,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Hospital, Patient, HospitalStats, Appointment, Doctor, User, OpIpRecord } from './types';
import { PharmacyPage } from './PharmacyPage';
import { BillingPage } from './BillingPage';
import { RecordsPage } from './RecordsPage';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Delete", confirmColor = "bg-rose-600 hover:bg-rose-700" }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, title: string, message: string, confirmText?: string, confirmColor?: string }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden p-6"
          >
            <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-slate-500 mb-6">{message}</p>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={`flex-1 px-4 py-3 rounded-xl font-bold text-white transition-colors ${confirmColor}`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const Sidebar = ({ currentHospital, hospitals, setSelectedHospital, user, onLogout, isOpen, setIsOpen }: { currentHospital?: Hospital, hospitals: Hospital[], setSelectedHospital: (h: Hospital) => void, user: User | null, onLogout: () => void, isOpen: boolean, setIsOpen: (v: boolean) => void }) => {
  const isSuperAdmin = user?.role === 'super_admin';
  const location = useLocation();
  const navigate = useNavigate();
  const isPlatformAdminPage = location.pathname === '/';
  
  const navItems = isSuperAdmin ? [
    { icon: Shield, label: 'Platform Admin', path: '/' },
    ...(currentHospital && !isPlatformAdminPage ? [
      { icon: LayoutDashboard, label: 'Hospital Dashboard', path: '/dashboard' },
      { icon: Users, label: 'Patients', path: '/patients' },
      { icon: Calendar, label: 'Appointments', path: '/appointments' },
      { icon: UserPlus, label: 'Doctors', path: '/doctors' },
      { icon: Package, label: 'Pharmacy', path: '/pharmacy' },
      { icon: Receipt, label: 'Billing', path: '/billing' },
      { icon: FileText, label: 'Records', path: '/records' },
    ] : []),
  ] : [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Users, label: 'Patients', path: '/patients' },
    { icon: Calendar, label: 'Appointments', path: '/appointments' },
    { icon: UserPlus, label: 'Doctors', path: '/doctors' },
    { icon: Package, label: 'Pharmacy', path: '/pharmacy' },
    { icon: Receipt, label: 'Billing', path: '/billing' },
    { icon: FileText, label: 'Records', path: '/records' },
  ];

  const handleTenantSwitch = (h: Hospital) => {
    setSelectedHospital(h);
    if (isPlatformAdminPage) {
      navigate('/dashboard');
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      <div className={cn(
        "w-64 h-screen bg-slate-900 text-slate-300 flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
              <HospitalIcon size={24} />
            </div>
            <div>
              <h1 className="font-bold text-white leading-tight">Medisync</h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">HMS Platform</p>
            </div>
          </div>
          <button 
            className="text-slate-400 hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 py-6 px-4 space-y-6 overflow-y-auto">
          {isSuperAdmin && hospitals.length > 0 && (
            <div className="space-y-2">
              <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Active Tenant</p>
              <div className="space-y-1">
                {hospitals.map(h => (
                  <button
                    key={h.id}
                    onClick={() => handleTenantSwitch(h)}
                    className={cn(
                      "w-full text-left px-4 py-2 rounded-lg text-xs font-bold transition-colors",
                      currentHospital?.id === h.id 
                        ? "bg-emerald-600/20 text-emerald-400 border border-emerald-600/30" 
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    )}
                  >
                    {h.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Menu</p>
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  location.pathname === item.path 
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/20" 
                    : "hover:bg-slate-800 hover:text-white"
                )}
              >
                <item.icon size={20} />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
              {user?.name?.[0]}
            </div>
            <div className="text-xs overflow-hidden">
              <p className="font-medium text-white truncate">{user?.name}</p>
              <p className="text-slate-500 capitalize truncate">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-white transition-colors w-full"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>
    </>
  );
};

const StatCard = ({ label, value, icon: Icon, trend, onClick }: { label: string, value: string | number, icon: any, trend?: string, onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className={cn(
      "bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-left transition-all",
      onClick ? "hover:shadow-md hover:border-emerald-200 cursor-pointer active:scale-[0.98]" : ""
    )}
  >
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-slate-50 rounded-lg text-slate-600">
        <Icon size={20} />
      </div>
      {trend && (
        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
          {trend}
        </span>
      )}
    </div>
    <p className="text-sm text-slate-500 mb-1">{label}</p>
    <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
  </button>
);

// --- Pages ---

const Dashboard = ({ hospital }: { hospital: Hospital }) => {
  const [stats, setStats] = useState<HospitalStats | null>(null);
  const [recentPatients, setRecentPatients] = useState<Patient[]>([]);
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [recentRecords, setRecentRecords] = useState<OpIpRecord[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/hospitals/${hospital.id}/stats`)
      .then(res => res.json())
      .then(setStats);

    fetch(`/api/hospitals/${hospital.id}/patients`)
      .then(res => res.json())
      .then(data => setRecentPatients(data.slice(0, 5)));

    fetch(`/api/hospitals/${hospital.id}/appointments`)
      .then(res => res.json())
      .then(data => setRecentAppointments(data.slice(0, 5)));

    fetch(`/api/hospitals/${hospital.id}/records`)
      .then(res => res.json())
      .then(data => setRecentRecords(data.slice(0, 5)));
  }, [hospital.id]);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, {hospital.name}</h2>
        <p className="text-slate-500">Here's what's happening today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Total Patients" 
          value={stats?.patients || 0} 
          icon={Users} 
          onClick={() => navigate('/patients')}
        />
        <StatCard 
          label="Appointments" 
          value={stats?.appointments || 0} 
          icon={Calendar} 
          onClick={() => navigate('/appointments')}
        />
        <StatCard 
          label="Active Doctors" 
          value={stats?.doctors || 0} 
          icon={Stethoscope} 
          onClick={() => navigate('/doctors')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-900">Recent Patients</h3>
            <Link to="/patients" className="text-xs text-emerald-600 font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {recentPatients.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate('/patients')}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <Users size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">Patient ID: {p.uid}</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </div>
            ))}
            {recentPatients.length === 0 && (
              <p className="text-center py-8 text-slate-400 italic text-sm">No recent patients.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-900">Upcoming Appointments</h3>
            <Link to="/appointments" className="text-xs text-emerald-600 font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {recentAppointments.map(a => (
              <div key={a.id} className="flex items-center gap-4 p-3 border-l-4 border-emerald-500 bg-emerald-50/30 rounded-r-xl cursor-pointer" onClick={() => navigate('/appointments')}>
                <div className="text-center min-w-[40px]">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase">
                    {new Date(a.appointment_date).toLocaleString('default', { month: 'short' })}
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    {new Date(a.appointment_date).getDate()}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{a.reason}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(a.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {a.doctor_name}
                  </p>
                </div>
              </div>
            ))}
            {recentAppointments.length === 0 && (
              <p className="text-center py-8 text-slate-400 italic text-sm">No upcoming appointments.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-900">Activity Records</h3>
            <Link to="/records" className="text-xs text-emerald-600 font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {recentRecords.map(r => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate('/records')}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${r.record_type === 'IP' ? 'bg-indigo-500' : 'bg-emerald-500'}`}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{r.patient_name}</p>
                    <p className="text-xs text-slate-500">{r.diagnosis || 'No diagnosis'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${r.record_type === 'IP' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {r.record_type}
                  </span>
                </div>
              </div>
            ))}
            {recentRecords.length === 0 && (
              <p className="text-center py-8 text-slate-400 italic text-sm">No recent records.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const AddDoctorModal = ({ isOpen, onClose, onAdd, hospitalId, doctor }: { isOpen: boolean, onClose: () => void, onAdd: () => void, hospitalId: number, doctor?: Doctor | null }) => {
  const [formData, setFormData] = useState({
    name: 'Dr. ',
    email: '',
    specialization: '',
    phone: '',
    experience: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (doctor) {
      setFormData({
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
        phone: doctor.phone,
        experience: doctor.experience
      });
    } else {
      setFormData({ name: 'Dr. ', email: '', specialization: '', phone: '', experience: '' });
    }
  }, [doctor, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Ensure experience has " years" suffix if not present
    const processedFormData = {
      ...formData,
      experience: formData.experience.toLowerCase().includes('year') 
        ? formData.experience 
        : `${formData.experience} years`
    };

    try {
      const url = doctor ? `/api/doctors/${doctor.id}` : `/api/hospitals/${hospitalId}/doctors`;
      const method = doctor ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(processedFormData)
      });
      if (res.ok) {
        onAdd();
        onClose();
        setFormData({ name: 'Dr. ', email: '', specialization: '', phone: '', experience: '' });
      }
    } catch (error) {
      console.error("Error saving doctor:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">{doctor ? 'Edit Doctor' : 'Add New Doctor'}</h3>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <Plus className="rotate-45" size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Full Name</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Dr. John Doe"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Email Address</label>
                    <input
                      type="email"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john.doe@example.com"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Specialization</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.specialization}
                      onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                      placeholder="e.g. Cardiology"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Phone Number</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 234 567 890"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Experience (Years)</label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        min="0"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                        value={formData.experience.replace(/[^0-9]/g, '')}
                        onChange={e => setFormData({ ...formData, experience: e.target.value })}
                        placeholder="10"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">Years</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : doctor ? 'Save Changes' : 'Add Doctor'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const DoctorList = ({ hospital }: { hospital: Hospital }) => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null);
  const [doctorToEdit, setDoctorToEdit] = useState<Doctor | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'specialization'>('name');

  const fetchDoctors = () => {
    fetch(`/api/hospitals/${hospital.id}/doctors`)
      .then(res => res.json())
      .then(setDoctors);
  };

  const handleDelete = async () => {
    if (!doctorToDelete) return;
    
    try {
      const res = await fetch(`/api/doctors/${doctorToDelete.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchDoctors();
      } else {
        alert('Failed to delete doctor');
      }
    } catch (error) {
      console.error("Error deleting doctor:", error);
      alert('An error occurred while deleting the doctor');
    } finally {
      setDoctorToDelete(null);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [hospital.id]);

  const filteredAndSortedDoctors = useMemo(() => {
    let result = [...doctors];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(d => 
        (d.name?.toLowerCase() || '').includes(query) || 
        (d.specialization?.toLowerCase() || '').includes(query) ||
        (d.email?.toLowerCase() || '').includes(query)
      );
    }
    
    result.sort((a, b) => {
      const aVal = (a[sortBy] || '').toString().toLowerCase();
      const bVal = (b[sortBy] || '').toString().toLowerCase();
      return aVal.localeCompare(bVal);
    });
    
    return result;
  }, [doctors, searchQuery, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-end md:items-end gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search doctors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'specialization')}
            className="w-full sm:w-auto px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white"
          >
            <option value="name">Sort by Name</option>
            <option value="specialization">Sort by Specialization</option>
          </select>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <UserPlus size={20} />
            Add Doctor
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="data-grid-header">Name</th>
                <th className="data-grid-header">Specialization</th>
                <th className="data-grid-header">Experience</th>
                <th className="data-grid-header">Contact</th>
                <th className="data-grid-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedDoctors.map((doctor) => (
                <tr key={doctor.id} className="data-grid-row">
                  <td className="data-grid-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center font-bold text-sm">
                        {doctor.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="font-semibold text-slate-900">{doctor.name}</span>
                    </div>
                  </td>
                  <td className="data-grid-cell">
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-2 py-1 rounded-full">
                      {doctor.specialization}
                    </span>
                  </td>
                  <td className="data-grid-cell text-slate-500">
                    {doctor.experience}
                  </td>
                  <td className="data-grid-cell">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Mail size={12} />
                        {doctor.email}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Phone size={12} />
                        {doctor.phone}
                      </div>
                    </div>
                  </td>
                  <td className="data-grid-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => setDoctorToEdit(doctor)}
                        className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors inline-flex"
                        title="Edit Doctor"
                      >
                        <span className="text-xs font-bold px-1">Edit</span>
                      </button>
                      <button 
                        onClick={() => setDoctorToDelete(doctor)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors inline-flex"
                        title="Delete Doctor"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredAndSortedDoctors.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 italic">No doctors found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddDoctorModal 
        isOpen={isModalOpen || !!doctorToEdit} 
        onClose={() => {
          setIsModalOpen(false);
          setDoctorToEdit(null);
        }} 
        onAdd={fetchDoctors}
        hospitalId={hospital.id}
        doctor={doctorToEdit}
      />

      <ConfirmModal
        isOpen={!!doctorToDelete}
        onClose={() => setDoctorToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Doctor"
        message={`Are you sure you want to delete Dr. ${doctorToDelete?.name}? All their associated appointments will also be permanently removed.`}
      />
    </div>
  );
};

const EditPatientModal = ({ isOpen, onClose, onUpdate, patient }: { isOpen: boolean, onClose: () => void, onUpdate: () => void, patient: Patient | null }) => {
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    gender: 'male',
    blood_group: 'A+',
    phone: '',
    address: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name,
        dob: patient.dob || '',
        gender: patient.gender || 'male',
        blood_group: patient.blood_group || 'A+',
        phone: patient.phone || '',
        address: patient.address || ''
      });
    }
  }, [patient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/patients/${patient.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onUpdate();
        onClose();
      }
    } catch (error) {
      console.error("Error updating patient:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">Edit Patient</h3>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <Plus className="rotate-45" size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Full Name</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Date of Birth</label>
                    <input
                      type="date"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.dob}
                      onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Gender</label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                      value={formData.gender}
                      onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Blood Group</label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                      value={formData.blood_group}
                      onChange={e => setFormData({ ...formData, blood_group: e.target.value })}
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Phone Number</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Address</label>
                    <textarea
                      required
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const AddPatientModal = ({ isOpen, onClose, onAdd, hospitalId }: { isOpen: boolean, onClose: () => void, onAdd: () => void, hospitalId: number }) => {
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    gender: 'male',
    blood_group: 'A+',
    phone: '',
    address: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/hospitals/${hospitalId}/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onAdd();
        onClose();
        setFormData({ name: '', dob: '', gender: 'male', blood_group: 'A+', phone: '', address: '' });
      }
    } catch (error) {
      console.error("Error adding patient:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">Add New Patient</h3>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <Plus className="rotate-45" size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Full Name</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Date of Birth</label>
                    <input
                      type="date"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.dob}
                      onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Gender</label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.gender}
                      onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Blood Group</label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.blood_group}
                      onChange={e => setFormData({ ...formData, blood_group: e.target.value })}
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Phone Number</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Address</label>
                    <textarea
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Patient'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const AddAppointmentModal = ({ isOpen, onClose, onAdd, hospitalId, appointment }: { isOpen: boolean, onClose: () => void, onAdd: () => void, hospitalId: number, appointment?: Appointment | null }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    reason: '',
    status: 'scheduled'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch(`/api/hospitals/${hospitalId}/patients`).then(res => res.json()).then(setPatients);
      fetch(`/api/hospitals/${hospitalId}/doctors`).then(res => res.json()).then(setDoctors);
    }
  }, [isOpen, hospitalId]);

  useEffect(() => {
    if (appointment) {
      // Format datetime-local string (YYYY-MM-DDTHH:mm)
      const dateObj = new Date(appointment.appointment_date);
      const formattedDate = new Date(dateObj.getTime() - (dateObj.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
      
      setFormData({
        patient_id: appointment.patient_id.toString(),
        doctor_id: appointment.doctor_id.toString(),
        appointment_date: formattedDate,
        reason: appointment.reason,
        status: appointment.status
      });
    } else {
      setFormData({ patient_id: '', doctor_id: '', appointment_date: '', reason: '', status: 'scheduled' });
    }
  }, [appointment, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = appointment ? `/api/appointments/${appointment.id}` : `/api/hospitals/${hospitalId}/appointments`;
      const method = appointment ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onAdd();
        onClose();
        setFormData({ patient_id: '', doctor_id: '', appointment_date: '', reason: '', status: 'scheduled' });
      }
    } catch (error) {
      console.error("Error saving appointment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">{appointment ? 'Edit Appointment' : 'Schedule Appointment'}</h3>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <Plus className="rotate-45" size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Patient</label>
                  <select
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.patient_id}
                    onChange={e => setFormData({ ...formData, patient_id: e.target.value })}
                  >
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.uid})</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Doctor</label>
                  <select
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.doctor_id}
                    onChange={e => setFormData({ ...formData, doctor_id: e.target.value })}
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.appointment_date}
                    onChange={e => setFormData({ ...formData, appointment_date: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Reason for Visit</label>
                  <textarea
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
                    value={formData.reason}
                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : appointment ? 'Save Changes' : 'Schedule'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const AppointmentList = ({ hospital }: { hospital: Hospital }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null);
  const [appointmentToEdit, setAppointmentToEdit] = useState<Appointment | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'patient' | 'doctor'>('date');

  const fetchAppointments = () => {
    fetch(`/api/hospitals/${hospital.id}/appointments`)
      .then(res => res.json())
      .then(setAppointments);
  };

  const handleDelete = async () => {
    if (!appointmentToDelete) return;

    try {
      const res = await fetch(`/api/appointments/${appointmentToDelete.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchAppointments();
      } else {
        alert('Failed to delete appointment');
      }
    } catch (error) {
      console.error("Error deleting appointment:", error);
      alert('An error occurred while deleting the appointment');
    } finally {
      setAppointmentToDelete(null);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [hospital.id]);

  const filteredAndSortedAppointments = useMemo(() => {
    let result = [...appointments];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(a => 
        (a.patient_name?.toLowerCase() || '').includes(query) || 
        (a.doctor_name?.toLowerCase() || '').includes(query) ||
        (a.reason?.toLowerCase() || '').includes(query)
      );
    }
    
    result.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime();
      } else if (sortBy === 'patient') {
        return (a.patient_name || '').localeCompare(b.patient_name || '');
      } else {
        return (a.doctor_name || '').localeCompare(b.doctor_name || '');
      }
    });
    
    return result;
  }, [appointments, searchQuery, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-end md:items-end gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search appointments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'patient' | 'doctor')}
            className="w-full sm:w-auto px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white"
          >
            <option value="date">Sort by Date</option>
            <option value="patient">Sort by Patient</option>
            <option value="doctor">Sort by Doctor</option>
          </select>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Calendar size={20} />
            New Appointment
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="data-grid-header">Date & Time</th>
                <th className="data-grid-header">Patient</th>
                <th className="data-grid-header">Doctor</th>
                <th className="data-grid-header">Reason</th>
                <th className="data-grid-header">Status</th>
                <th className="data-grid-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedAppointments.map((a) => (
                <tr key={a.id} className="data-grid-row">
                  <td className="data-grid-cell font-semibold text-slate-900">
                    {new Date(a.appointment_date).toLocaleString()}
                  </td>
                  <td className="data-grid-cell">{a.patient_name}</td>
                  <td className="data-grid-cell">{a.doctor_name}</td>
                  <td className="data-grid-cell text-xs text-slate-500 max-w-xs truncate">{a.reason}</td>
                  <td className="data-grid-cell">
                    <span className={cn(
                      "px-2 py-1 text-[10px] font-bold rounded-full uppercase",
                      a.status === 'scheduled' ? "bg-blue-50 text-blue-700" :
                      a.status === 'completed' ? "bg-emerald-50 text-emerald-700" :
                      "bg-rose-50 text-rose-700"
                    )}>
                      {a.status}
                    </span>
                  </td>
                  <td className="data-grid-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => setAppointmentToEdit(a)}
                        className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors inline-flex"
                        title="Edit Appointment"
                      >
                        <span className="text-xs font-bold px-1">Edit</span>
                      </button>
                      <button 
                        onClick={() => setAppointmentToDelete(a)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors inline-flex"
                        title="Delete Appointment"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredAndSortedAppointments.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic">No appointments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddAppointmentModal 
        isOpen={isModalOpen || !!appointmentToEdit} 
        onClose={() => {
          setIsModalOpen(false);
          setAppointmentToEdit(null);
        }} 
        onAdd={fetchAppointments}
        hospitalId={hospital.id}
        appointment={appointmentToEdit}
      />

      <ConfirmModal
        isOpen={!!appointmentToDelete}
        onClose={() => setAppointmentToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Appointment"
        message={`Are you sure you want to delete the appointment for ${appointmentToDelete?.patient_name} with ${appointmentToDelete?.doctor_name}?`}
      />
    </div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data.user);
        navigate('/');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-slate-200 overflow-hidden"
      >
        <div className="p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
              <HospitalIcon size={24} />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">Medisync</h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">HMS Platform</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h2>
          <p className="text-slate-500 mb-8">Sign in to access your management dashboard.</p>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Email Address</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="admin@hms.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Password</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 mt-4"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

const SuperAdminPage = ({ hospitals, onAdd }: { hospitals: Hospital[], onAdd: () => void }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', subdomain: '', logo_url: '', admin_email: '', admin_password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hospitalToDelete, setHospitalToDelete] = useState<Hospital | null>(null);
  const [hospitalToEdit, setHospitalToEdit] = useState<Hospital | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'created_at'>('name');

  useEffect(() => {
    if (hospitalToEdit) {
      setFormData({
        name: hospitalToEdit.name,
        subdomain: hospitalToEdit.subdomain,
        logo_url: hospitalToEdit.logo_url || '',
        admin_email: hospitalToEdit.admin_email || '',
        admin_password: ''
      });
    } else {
      setFormData({ name: '', subdomain: '', logo_url: '', admin_email: '', admin_password: '' });
    }
  }, [hospitalToEdit, isModalOpen]);

  const handleDelete = async () => {
    if (!hospitalToDelete) return;

    try {
      const res = await fetch(`/api/hospitals/${hospitalToDelete.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        onAdd(); // Refresh the list
      } else {
        alert('Failed to delete hospital');
      }
    } catch (error) {
      console.error("Error deleting hospital:", error);
      alert('An error occurred while deleting the hospital');
    } finally {
      setHospitalToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = hospitalToEdit ? `/api/hospitals/${hospitalToEdit.id}` : '/api/hospitals';
      const method = hospitalToEdit ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onAdd();
        setIsModalOpen(false);
        setHospitalToEdit(null);
        setFormData({ name: '', subdomain: '', logo_url: '' });
      }
    } catch (error) {
      console.error("Error saving hospital:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAndSortedHospitals = useMemo(() => {
    let result = [...hospitals];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(h => 
        (h.name?.toLowerCase() || '').includes(query) || 
        (h.subdomain?.toLowerCase() || '').includes(query)
      );
    }
    
    result.sort((a, b) => {
      if (sortBy === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      } else {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });
    
    return result;
  }, [hospitals, searchQuery, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-end md:items-end gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search hospitals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'created_at')}
            className="w-full sm:w-auto px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white"
          >
            <option value="name">Sort by Name</option>
            <option value="created_at">Sort by Date Added</option>
          </select>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Plus size={20} />
            Add Hospital
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="data-grid-header">Hospital</th>
                <th className="data-grid-header">Domain</th>
                <th className="data-grid-header">Created At</th>
                <th className="data-grid-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedHospitals.map((h) => (
                <tr key={h.id} className="data-grid-row">
                  <td className="data-grid-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 overflow-hidden">
                        {h.logo_url ? <img src={h.logo_url} className="w-full h-full object-cover" /> : <Building size={20} />}
                      </div>
                      <span className="font-bold text-slate-900">{h.name}</span>
                    </div>
                  </td>
                  <td className="data-grid-cell font-mono text-xs text-slate-500">
                    {h.subdomain}.medisync.com
                  </td>
                  <td className="data-grid-cell text-slate-600">
                    {new Date(h.created_at).toLocaleDateString()}
                  </td>
                  <td className="data-grid-cell text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => setHospitalToEdit(h)}
                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                        title="Edit Hospital"
                      >
                        <span className="text-xs font-bold px-1">Edit</span>
                      </button>
                      <button 
                        onClick={() => setHospitalToDelete(h)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        title="Delete Hospital"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredAndSortedHospitals.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 italic">No hospitals found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {(isModalOpen || !!hospitalToEdit) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsModalOpen(false);
                setHospitalToEdit(null);
              }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">{hospitalToEdit ? 'Edit Hospital' : 'Register New Hospital'}</h3>
                  <button onClick={() => {
                    setIsModalOpen(false);
                    setHospitalToEdit(null);
                  }} className="text-slate-400 hover:text-slate-600 transition-colors">
                    <Plus className="rotate-45" size={24} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Hospital Name</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Mayo Clinic"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Subdomain</label>
                    <input
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.subdomain}
                      onChange={e => setFormData({ ...formData, subdomain: e.target.value })}
                      placeholder="e.g. mayo-clinic"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Logo URL (Optional)</label>
                    <input
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                      value={formData.logo_url}
                      onChange={e => setFormData({ ...formData, logo_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100 mt-4">
                    <h4 className="text-sm font-bold text-slate-900 mb-3">Admin Credentials</h4>
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Admin Email</label>
                        <input
                          type="email"
                          required={!hospitalToEdit}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                          value={formData.admin_email}
                          onChange={e => setFormData({ ...formData, admin_email: e.target.value })}
                          placeholder="admin@hospital.com"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">
                          {hospitalToEdit ? 'New Password (leave blank to keep current)' : 'Admin Password'}
                        </label>
                        <input
                          type="password"
                          required={!hospitalToEdit}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                          value={formData.admin_password}
                          onChange={e => setFormData({ ...formData, admin_password: e.target.value })}
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsModalOpen(false);
                        setHospitalToEdit(null);
                      }}
                      className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors disabled:opacity-50"
                    >
                      {isSubmitting ? 'Saving...' : hospitalToEdit ? 'Save Changes' : 'Register Hospital'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={!!hospitalToDelete}
        onClose={() => setHospitalToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Hospital"
        message={`Are you sure you want to delete ${hospitalToDelete?.name}? All related data (users, patients, appointments) will be permanently removed.`}
      />
    </div>
  );
};

const SettingsPage = ({ hospital, onUpdate }: { hospital: Hospital, onUpdate: (h: Hospital) => void }) => {
  const [formData, setFormData] = useState({
    name: hospital.name,
    subdomain: hospital.subdomain,
    logo_url: hospital.logo_url || '',
    admin_email: hospital.admin_email || '',
    admin_password: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFormData({
      name: hospital.name,
      subdomain: hospital.subdomain,
      logo_url: hospital.logo_url || '',
      admin_email: hospital.admin_email || '',
      admin_password: ''
    });
  }, [hospital]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch(`/api/hospitals/${hospital.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onUpdate({ ...hospital, ...formData });
        alert('Settings updated successfully!');
      }
    } catch (error) {
      console.error("Error updating settings:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Hospital Settings</h2>
        <p className="text-slate-500">Manage your hospital's profile and configuration.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase">Hospital Name</label>
            <input
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase">Subdomain</label>
            <input
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.subdomain}
              onChange={e => setFormData({ ...formData, subdomain: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase">Logo URL</label>
            <input
              className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.logo_url}
              onChange={e => setFormData({ ...formData, logo_url: e.target.value })}
              placeholder="https://example.com/logo.png"
            />
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Admin Credentials</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Admin Email</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.admin_email}
                  onChange={e => setFormData({ ...formData, admin_email: e.target.value })}
                  placeholder="admin@hospital.com"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.admin_password}
                  onChange={e => setFormData({ ...formData, admin_password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {isSaving ? 'Saving Changes...' : 'Save Configuration'}
          </button>
        </form>
      </div>
    </div>
  );
};

const PatientList = ({ hospital }: { hospital: Hospital }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Patient, direction: 'asc' | 'desc' } | null>({ key: 'name', direction: 'asc' });

  const fetchPatients = () => {
    fetch(`/api/hospitals/${hospital.id}/patients`)
      .then(res => res.json())
      .then(setPatients);
  };

  const handleDelete = async () => {
    if (!patientToDelete) return;

    try {
      const res = await fetch(`/api/patients/${patientToDelete.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchPatients();
      } else {
        alert('Failed to delete patient');
      }
    } catch (error) {
      console.error("Error deleting patient:", error);
      alert('An error occurred while deleting the patient');
    } finally {
      setPatientToDelete(null);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [hospital.id]);

  const sortedPatients = useMemo(() => {
    let sortablePatients = [...patients];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      sortablePatients = sortablePatients.filter(p => 
        (p.name?.toLowerCase() || '').includes(query) || 
        (p.uid?.toLowerCase() || '').includes(query) ||
        (p.phone?.toLowerCase() || '').includes(query)
      );
    }

    if (sortConfig !== null) {
      sortablePatients.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue === undefined || bValue === undefined) return 0;

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortablePatients;
  }, [patients, sortConfig]);

  const requestSort = (key: keyof Patient) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-end md:items-end gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <UserPlus size={20} />
            Add Patient
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="data-grid-header">Unique ID</th>
                <th 
                  className="data-grid-header cursor-pointer hover:text-emerald-600 transition-colors flex items-center gap-1"
                  onClick={() => requestSort('name')}
                >
                  Name
                  {sortConfig?.key === 'name' && (
                    <span className="text-[10px]">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th className="data-grid-header">Gender</th>
                <th className="data-grid-header">Blood Group</th>
                <th className="data-grid-header">Phone</th>
                <th className="data-grid-header">Status</th>
                <th className="data-grid-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedPatients.map((p) => (
                <tr key={p.id} className="data-grid-row">
                  <td className="data-grid-cell font-mono text-xs font-bold text-emerald-600">{p.uid}</td>
                  <td className="data-grid-cell font-semibold text-slate-900">{p.name}</td>
                  <td className="data-grid-cell capitalize">{p.gender}</td>
                  <td className="data-grid-cell">{p.blood_group}</td>
                  <td className="data-grid-cell">{p.phone}</td>
                  <td className="data-grid-cell">
                    <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full uppercase">Active</span>
                  </td>
                  <td className="data-grid-cell">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => {
                          setSelectedPatient(p);
                          setIsEditModalOpen(true);
                        }}
                        className="text-emerald-600 hover:text-emerald-700 font-bold text-xs"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => setPatientToDelete(p)}
                        className="text-slate-400 hover:text-rose-600 transition-colors"
                        title="Delete Patient"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic">No patients found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddPatientModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={fetchPatients}
        hospitalId={hospital.id}
      />

      <EditPatientModal 
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedPatient(null);
        }}
        onUpdate={fetchPatients}
        patient={selectedPatient}
      />

      <ConfirmModal
        isOpen={!!patientToDelete}
        onClose={() => setPatientToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Patient"
        message={`Are you sure you want to delete ${patientToDelete?.name}? All their associated appointments will also be permanently removed.`}
      />
    </div>
  );
};

// --- Main App ---

const PageHeader = ({ onMenuClick, userRole }: { onMenuClick: () => void, userRole?: string }) => {
  const location = useLocation();
  const getPageTitle = () => {
    if (location.pathname === '/') {
      return userRole === 'super_admin' ? 'Platform Administration' : 'Dashboard';
    }
    switch (location.pathname) {
      case '/dashboard': return 'Hospital Dashboard';
      case '/patients': return 'Patients';
      case '/appointments': return 'Appointments';
      case '/doctors': return 'Doctors';
      case '/pharmacy': return 'Pharmacy';
      case '/billing': return 'Billing';
      case '/records': return 'Records';
      case '/settings': return 'Settings';
      case '/admin': return 'Platform Administration';
      default: return '';
    }
  };

  const title = getPageTitle();
  if (!title) return null;

  return (
    <div className="mb-8 flex items-center gap-4">
      <button 
        onClick={onMenuClick}
        className="p-2 -ml-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
      >
        <Menu size={24} />
      </button>
      <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
    </div>
  );
};

export default function App() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const [hospitalsRes, meRes] = await Promise.all([
          fetch('/api/hospitals'),
          fetch('/api/auth/me')
        ]);
        
        const hospitalsData = await hospitalsRes.json();
        setHospitals(hospitalsData);

        if (meRes.ok) {
          const meData = await meRes.json();
          setUser(meData.user);
          if (meData.user.hospital_id) {
            const h = hospitalsData.find((h: Hospital) => h.id === meData.user.hospital_id);
            if (h) setSelectedHospital(h);
          } else if (hospitalsData.length > 0) {
            setSelectedHospital(hospitalsData[0]);
          }
        } else if (hospitalsData.length > 0) {
          setSelectedHospital(hospitalsData[0]);
        }
      } catch (error) {
        console.error("Initialization error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (isLoading) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
    </div>
  );

  if (!user) {
    const handleLogin = (u: User) => {
      setUser(u);
      if (u.hospital_id) {
        const h = hospitals.find(h => h.id === u.hospital_id);
        if (h) setSelectedHospital(h);
      } else {
        setSelectedHospital(null);
      }
    };

    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  if (!selectedHospital && user.role !== 'super_admin') return <div>No hospital assigned to your account.</div>;

  return (
    <div className="flex min-h-screen bg-slate-50">
        <Sidebar 
          currentHospital={selectedHospital || undefined} 
          hospitals={hospitals}
          setSelectedHospital={setSelectedHospital}
          user={user} 
          onLogout={handleLogout} 
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />
        
        <main className={cn(
          "flex-1 p-4 md:p-10 w-full overflow-x-hidden transition-all duration-300",
          isSidebarOpen ? "md:ml-64" : "ml-0"
        )}>
          <div className="max-w-6xl mx-auto">
            <PageHeader onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} userRole={user.role} />
            <Routes>
              <Route path="/" element={user.role === 'super_admin' ? (
                <SuperAdminPage 
                  hospitals={hospitals} 
                  onAdd={() => {
                    fetch('/api/hospitals')
                      .then(res => res.json())
                      .then(setHospitals);
                  }} 
                />
              ) : (
                <Dashboard hospital={selectedHospital || hospitals[0]} />
              )} />
              <Route path="/dashboard" element={<Dashboard hospital={selectedHospital || hospitals[0]} />} />
              <Route path="/patients" element={<PatientList hospital={selectedHospital || hospitals[0]} />} />
              <Route path="/appointments" element={<AppointmentList hospital={selectedHospital || hospitals[0]} />} />
              <Route path="/doctors" element={<DoctorList hospital={selectedHospital || hospitals[0]} />} />
              <Route path="/pharmacy" element={<PharmacyPage hospital={selectedHospital || hospitals[0]} />} />
              <Route path="/billing" element={<BillingPage hospital={selectedHospital || hospitals[0]} />} />
              <Route path="/records" element={<RecordsPage hospital={selectedHospital || hospitals[0]} />} />
              <Route path="*" element={<div className="p-12 text-center text-slate-400">Page coming soon...</div>} />
            </Routes>
          </div>
        </main>
      </div>
  );
}
