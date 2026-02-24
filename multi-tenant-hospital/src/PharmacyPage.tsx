import React, { useState, useEffect } from 'react';
import { Hospital, Medicine, Supplier } from './types';
import { Plus, Search, AlertTriangle, Package, Trash2, Edit, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PharmacyPage = ({ hospital }: { hospital: Hospital }) => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMedicineModalOpen, setIsMedicineModalOpen] = useState(false);
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isSupplierListOpen, setIsSupplierListOpen] = useState(false);

  const fetchData = async () => {
    const [medsRes, suppRes] = await Promise.all([
      fetch(`/api/hospitals/${hospital.id}/medicines`),
      fetch(`/api/hospitals/${hospital.id}/suppliers`)
    ]);
    if (medsRes.ok) setMedicines(await medsRes.json());
    if (suppRes.ok) setSuppliers(await suppRes.json());
  };

  useEffect(() => {
    fetchData();
  }, [hospital.id]);

  const filteredMedicines = medicines.filter(m => {
    const query = searchQuery.toLowerCase();
    return (m.name?.toLowerCase() || '').includes(query) ||
           (m.category?.toLowerCase() || '').includes(query) ||
           (m.manufacturer?.toLowerCase() || '').includes(query);
  });

  const lowStockMeds = medicines.filter(m => m.stock_quantity <= m.min_stock_level);

  const handleAddMedicine = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const res = await fetch(`/api/hospitals/${hospital.id}/medicines`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        unit_price: Number(data.unit_price),
        stock_quantity: Number(data.stock_quantity),
        min_stock_level: Number(data.min_stock_level),
        hospital_id: hospital.id
      }),
    });

    if (res.ok) {
      setIsMedicineModalOpen(false);
      fetchData();
    }
  };

  const handleAddSupplier = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const res = await fetch(`/api/hospitals/${hospital.id}/suppliers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        hospital_id: hospital.id
      }),
    });

    if (res.ok) {
      setIsSupplierModalOpen(false);
      fetchData();
    }
  };

  return (
    <div className="space-y-8">
      {lowStockMeds.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-start gap-3">
          <AlertTriangle className="text-rose-500 mt-0.5" size={20} />
          <div>
            <h4 className="font-bold text-rose-800">Low Stock Alert</h4>
            <p className="text-sm text-rose-600">
              {lowStockMeds.length} medicines are running low on stock. Please reorder soon.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="Search medicines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsSupplierListOpen(true)}
            className="bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Package size={20} />
            Suppliers
          </button>
          <button 
            onClick={() => setIsMedicineModalOpen(true)}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Plus size={20} />
            Add Medicine
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Medicine Name</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Category</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Stock</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Price</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Expiry Date</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.map((med) => (
                <tr key={med.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <p className="font-semibold text-slate-900">{med.name}</p>
                    <p className="text-xs text-slate-500">{med.generic_name}</p>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-full uppercase">
                      {med.category}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-mono font-bold ${med.stock_quantity <= med.min_stock_level ? 'text-rose-600' : 'text-slate-700'}`}>
                        {med.stock_quantity}
                      </span>
                      {med.stock_quantity <= med.min_stock_level && (
                        <AlertTriangle size={14} className="text-rose-500" />
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-mono text-sm">${med.unit_price}</td>
                  <td className="p-4 text-sm text-slate-600">
                    {med.expiry_date ? new Date(med.expiry_date).toLocaleDateString() : 'N/A'}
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
              {filteredMedicines.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic">No medicines found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Medicine Modal */}
      <AnimatePresence>
        {isMedicineModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Add New Medicine</h3>
                  <button onClick={() => setIsMedicineModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleAddMedicine} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Medicine Name</label>
                      <input name="name" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g. Paracetamol" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Category</label>
                      <input name="category" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g. Analgesic" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Manufacturer</label>
                      <input name="manufacturer" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g. Pfizer" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Stock Quantity</label>
                      <input name="stock_quantity" type="number" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="100" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Min Stock Level</label>
                      <input name="min_stock_level" type="number" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="10" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Unit Price ($)</label>
                      <input name="unit_price" type="number" step="0.01" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="5.00" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Expiry Date</label>
                      <input name="expiry_date" type="date" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors mt-4">
                    Save Medicine
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Suppliers List Modal */}
      <AnimatePresence>
        {isSupplierListOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Suppliers</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsSupplierModalOpen(true)}
                      className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2"
                    >
                      <Plus size={16} /> Add Supplier
                    </button>
                    <button onClick={() => setIsSupplierListOpen(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={24} />
                    </button>
                  </div>
                </div>
                <div className="max-h-[400px] overflow-y-auto space-y-4">
                  {suppliers.map(s => (
                    <div key={s.id} className="p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900">{s.name}</h4>
                          <p className="text-sm text-slate-500">{s.contact_person}</p>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                          <p>{s.phone}</p>
                          <p>{s.email}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {suppliers.length === 0 && (
                    <p className="text-center py-8 text-slate-400 italic">No suppliers found.</p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Supplier Modal */}
      <AnimatePresence>
        {isSupplierModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Add New Supplier</h3>
                  <button onClick={() => setIsSupplierModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleAddSupplier} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Supplier Name</label>
                    <input name="name" required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g. PharmaCorp" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Contact Person</label>
                    <input name="contact_person" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="John Doe" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Phone</label>
                      <input name="phone" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="+1 234 567 890" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Email</label>
                      <input name="email" type="email" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="supplier@example.com" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Address</label>
                    <textarea name="address" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="123 Pharma St, City" rows={2} />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors mt-4">
                    Save Supplier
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
