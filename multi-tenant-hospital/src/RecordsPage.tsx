import React, { useState, useEffect } from 'react';
import { Hospital, OpIpRecord, Patient, Doctor } from './types';
import { Plus, Search, FileText, Trash2, Edit, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const RecordsPage = ({ hospital }: { hospital: Hospital }) => {
  const [records, setRecords] = useState<OpIpRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    const [recRes, patRes, docRes] = await Promise.all([
      fetch(`/api/hospitals/${hospital.id}/records`),
      fetch(`/api/hospitals/${hospital.id}/patients`),
      fetch(`/api/hospitals/${hospital.id}/doctors`)
    ]);
    if (recRes.ok) setRecords(await recRes.json());
    if (patRes.ok) setPatients(await patRes.json());
    if (docRes.ok) setDoctors(await docRes.json());
  };

  useEffect(() => {
    fetchData();
  }, [hospital.id]);

  const filteredRecords = records.filter(r => {
    const query = searchQuery.toLowerCase();
    return (r.patient_name?.toLowerCase() || '').includes(query) ||
           (r.doctor_name?.toLowerCase() || '').includes(query) ||
           (r.diagnosis?.toLowerCase() || '').includes(query);
  });

  const handleAddRecord = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const selectedPatient = patients.find(p => p.id === Number(data.patient_id));
    const selectedDoctor = doctors.find(d => d.id === Number(data.doctor_id));

    const res = await fetch(`/api/hospitals/${hospital.id}/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        patient_id: Number(data.patient_id),
        doctor_id: Number(data.doctor_id),
        patient_name: selectedPatient?.name,
        doctor_name: selectedDoctor?.name,
        hospital_id: hospital.id,
        admission_date: new Date().toISOString()
      }),
    });

    if (res.ok) {
      setIsModalOpen(false);
      fetchData();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="Search records by patient or doctor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
        >
          <Plus size={20} />
          Add Record
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Date</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Type</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Patient</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Doctor</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Diagnosis</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-sm text-slate-600">
                    {new Date(record.admission_date).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase ${record.record_type === 'IP' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                      {record.record_type}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-slate-900">{record.patient_name}</td>
                  <td className="p-4 text-slate-600">{record.doctor_name}</td>
                  <td className="p-4 text-sm text-slate-500 max-w-xs truncate" title={record.diagnosis}>
                    {record.diagnosis}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-1 text-slate-400 hover:text-emerald-600 transition-colors">
                        <Edit size={16} />
                      </button>
                      <button className="p-1 text-slate-400 hover:text-rose-600 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic">No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Record Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Add Medical Record</h3>
                  <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleAddRecord} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Select Patient</label>
                      <select name="patient_id" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Choose a patient</option>
                        {patients.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.uid})</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Select Doctor</label>
                      <select name="doctor_id" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Choose a doctor</option>
                        {doctors.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Record Type</label>
                      <select name="record_type" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="OP">Outpatient (OP)</option>
                        <option value="IP">Inpatient (IP)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Diagnosis</label>
                      <input name="diagnosis" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g. Viral Fever" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Notes</label>
                    <textarea name="notes" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Treatment plan, medications, etc." rows={3} />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors mt-4">
                    Save Record
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
