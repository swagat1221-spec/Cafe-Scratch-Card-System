import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Plus, Trash2, Edit2, Check, X, Shield, BarChart2, Users, RefreshCw, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminPortal: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [offers, setOffers] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [editingOffer, setEditingOffer] = useState<any | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [newOffer, setNewOffer] = useState({ title: '', description: '', probability: 1, isActive: true, expiryDate: '' });
  const [newCustomer, setNewCustomer] = useState({ name: '', phoneNumber: '', cityArea: '' });
  const [view, setView] = useState<'offers' | 'stats'>('offers');

  const correctPassword = process.env.ADMIN_PASSWORD || 'cafe123';

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      console.log("Fetching fresh data from server...");
      const oList = await api.offers.list(true);
      setOffers(oList);
      
      const cList = await api.customers.list();
      setCustomers(cList);
      console.log("Data sync complete.");
    } catch (err: any) {
      console.error("Fetch Error:", err);
      alert("⚠️ Sync Error: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeedData = async () => {
    setIsLoading(true);
    try {
      await api.seed();
      alert("Dummy data seeded successfully!");
      fetchData();
    } catch (err: any) {
      alert("Failed to seed data: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === correctPassword.trim()) {
      setIsAuthenticated(true);
    } else {
      alert('Incorrect password.');
    }
  };

  const handleAddOffer = async () => {
    try {
      setIsLoading(true);
      await api.offers.create(newOffer);
      setNewOffer({ title: '', description: '', probability: 1, isActive: true, expiryDate: '' });
      await fetchData();
      alert("Offer successfully added to database!");
    } catch (err: any) {
      alert("Creation failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateOffer = async () => {
    if (!editingOffer) return;
    try {
      setIsLoading(true);
      const { id, ...data } = editingOffer;
      await api.offers.update(id, data);
      setEditingOffer(null);
      await fetchData();
      alert("Offer updated successfully!");
    } catch (err: any) {
      alert("Update failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteOffer = async (id: any) => {
    if (!id) {
       alert("Error: No valid Offer ID provided.");
       return;
    }
    try {
      setIsLoading(true);
      await api.offers.delete(id);
      await fetchData();
      alert("✅ SUCCESS: Deleted from database.");
    } catch (err: any) {
      console.error("Delete Error:", err);
      alert("❌ FAIL: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCustomer = async (id: any) => {
    if (!id) {
       alert("Error: No valid Customer ID provided.");
       return;
    }
    try {
      setIsLoading(true);
      await api.customers.delete(id);
      await fetchData();
      alert("✅ SUCCESS: Customer deleted.");
    } catch (err: any) {
      console.error("Delete Error:", err);
      alert("❌ FAIL: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateCustomer = async () => {
    if (!editingCustomer) return;
    try {
      setIsLoading(true);
      const { id, ...data } = editingCustomer;
      await api.customers.update(id, data);
      setEditingCustomer(null);
      await fetchData();
      alert("Customer updated successfully!");
    } catch (err: any) {
      alert("Update failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCustomer = async () => {
    if (!newCustomer.name || !newCustomer.phoneNumber) {
      alert("Name and Phone are required");
      return;
    }
    const phone = newCustomer.phoneNumber.replace(/\D/g, '');
    try {
      setIsLoading(true);
      await api.customers.upsert({
        id: phone,
        name: newCustomer.name,
        cityArea: newCustomer.cityArea
      });
      setNewCustomer({ name: '', phoneNumber: '', cityArea: '' });
      await fetchData();
      alert("Manual registration complete!");
    } catch (err: any) {
      alert("Registration failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleOfferStatus = async (offer: any) => {
    try {
      setIsLoading(true);
      const { id, ...data } = offer;
      await api.offers.update(id, {
        ...data,
        isActive: !offer.isActive
      });
      await fetchData();
    } catch (err: any) {
      console.error("Toggle Status Error:", err);
      alert("Failed to update status: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bento-card p-10 max-w-md w-full"
        >
          <div className="flex justify-center mb-8">
            <div className="bg-amber-100 p-5 rounded-2xl">
              <Shield size={40} className="text-amber-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-1 text-stone-900">Admin Studio</h1>
          <p className="text-stone-400 text-sm text-center mb-8 font-medium italic">Enter your master key to manage operations.</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label-text">Master Key Entry</label>
              <input
                type="password"
                placeholder="Secret Key"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <button className="w-full bg-stone-900 text-white py-4 rounded-xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-200 mt-2">
              Login to System
            </button>
            <p className="text-[10px] text-stone-400 text-center font-bold uppercase tracking-widest pt-2">
              Default: cafe123
            </p>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">Management Studio</h1>
            <div className="px-2 py-1 bg-stone-100 border border-stone-200 rounded text-[9px] font-mono text-stone-400">
              Database: Local SQL (SQLite)
            </div>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-stone-500 text-sm font-medium uppercase tracking-widest">System Control & Operations</p>
            {isLoading && <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchData}
            className="p-2.5 bg-stone-100 text-stone-500 rounded-xl hover:bg-stone-200 transition-all flex items-center gap-2 group"
            title="Refresh Data"
          >
            <div className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-500' : 'bg-green-500'}`} />
            <span className="text-[10px] font-bold uppercase tracking-widest hidden md:inline">Sync</span>
          </button>
          {offers.length === 0 && view === 'offers' && (
            <button 
              onClick={handleSeedData}
              className="px-4 py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-stone-800 transition-all shadow-lg shadow-stone-200"
            >
              Seed Dummy Offers
            </button>
          )}
          <div className="flex bg-stone-200/50 rounded-2xl p-1.5 shadow-inner border border-stone-200">
            <button 
              onClick={() => setView('offers')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${view === 'offers' ? 'bg-white text-amber-600 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <Plus size={16} /> Offers
            </button>
            <button 
              onClick={() => setView('stats')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${view === 'stats' ? 'bg-white text-amber-600 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <Users size={16} /> Visitors
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === 'offers' ? (
          <motion.div 
            key="offers"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-4"
          >
            {/* New Offer Quick Action */}
            <div className="md:col-span-12 bento-card p-6 grid grid-cols-1 md:grid-cols-5 gap-4 items-end bg-stone-50 border-stone-200/50">
              <div className="md:col-span-1">
                <label className="label-text text-[10px]">Title</label>
                <input 
                  type="text" 
                  placeholder="e.g., Free Croissant" 
                  className="input-field bg-white"
                  value={newOffer.title}
                  onChange={e => setNewOffer({ ...newOffer, title: e.target.value })}
                />
              </div>
              <div className="md:col-span-1">
                <label className="label-text text-[10px]">Weight (1-100)</label>
                <input 
                  type="number" 
                  className="input-field bg-white"
                  value={newOffer.probability}
                  onChange={e => setNewOffer({ ...newOffer, probability: Number(e.target.value) })}
                />
              </div>
              <div className="md:col-span-1">
                <label className="label-text text-[10px]">Description</label>
                <input 
                  type="text" 
                  placeholder="One per customer..."
                  className="input-field bg-white"
                  value={newOffer.description}
                  onChange={e => setNewOffer({ ...newOffer, description: e.target.value })}
                />
              </div>
              <div className="md:col-span-1">
                <label className="label-text text-[10px]">Expiry Date (Optional)</label>
                <input 
                  type="date" 
                  className="input-field bg-white"
                  value={newOffer.expiryDate}
                  onChange={e => setNewOffer({ ...newOffer, expiryDate: e.target.value })}
                />
              </div>
              <button 
                onClick={handleAddOffer}
                className="bg-amber-600 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-amber-200/50 hover:bg-amber-700 transition-all"
              >
                Create New Offer
              </button>
            </div>

            {/* List */}
            {offers.map(offer => (
              <div key={offer.id} className="md:col-span-4 bento-card p-6 flex flex-col group relative border-transparent hover:border-amber-200/50 overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-amber-50 rounded-bl-3xl -mr-4 -mt-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                {editingOffer?.id === offer.id ? (
                  <div className="space-y-4">
                    <input 
                      className="w-full border-b-2 border-amber-500 font-bold text-lg outline-none"
                      value={editingOffer.title}
                      onChange={e => setEditingOffer({ ...editingOffer, title: e.target.value })}
                    />
                    <input 
                      className="w-full border-b border-stone-200 text-sm outline-none text-stone-500"
                      value={editingOffer.description}
                      onChange={e => setEditingOffer({ ...editingOffer, description: e.target.value })}
                    />
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-400 uppercase">Expiry Date</label>
                      <input 
                        type="date"
                        className="w-full border-b border-stone-200 text-sm outline-none text-stone-500"
                        value={editingOffer.expiryDate || ''}
                        onChange={e => setEditingOffer({ ...editingOffer, expiryDate: e.target.value })}
                      />
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="flex items-center gap-2 bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200">
                          <label className="text-[10px] font-bold text-stone-400 uppercase">Weight</label>
                          <input type="number" className="w-12 bg-transparent font-bold outline-none" value={editingOffer.probability} onChange={e => setEditingOffer({ ...editingOffer, probability: Number(e.target.value) })} />
                       </div>
                       <button onClick={handleUpdateOffer} className="p-2 bg-amber-600 text-white rounded-lg shadow-md hover:bg-amber-700 transition-colors"><Check size={18}/></button>
                       <button onClick={() => setEditingOffer(null)} className="p-2 bg-stone-100 text-stone-400 rounded-lg hover:bg-stone-200 transition-colors"><X size={18}/></button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start mb-2 group/title">
                      <h3 className="text-xl font-bold text-stone-900 group-hover:text-amber-600 transition-colors uppercase tracking-tight">{offer.title}</h3>
                      <div className="flex gap-1 relative z-10">
                        <button onClick={() => setEditingOffer(offer)} className="p-2 hover:bg-amber-100 rounded-lg text-stone-400 hover:text-amber-600 transition-colors" title="Edit Offer"><Edit2 size={16}/></button>
                        <button onClick={() => handleDeleteOffer(offer.id)} className="p-2 hover:bg-red-50 rounded-lg text-stone-400 hover:text-red-500 transition-colors" title="Delete Offer"><Trash2 size={16}/></button>
                      </div>
                    </div>
                    <p className="text-stone-500 text-xs font-medium leading-relaxed mb-4">{offer.description}</p>
                    {offer.expiryDate && (
                      <div className="mb-4 flex items-center gap-2">
                        {(() => {
                           const expiry = offer.expiryDate.toDate ? offer.expiryDate.toDate() : new Date(offer.expiryDate);
                           const isExpired = expiry < new Date();
                           return (
                             <>
                               <Clock size={12} className={isExpired ? 'text-red-500' : 'text-amber-500'} />
                               <span className={`text-[10px] font-bold ${isExpired ? 'text-red-500' : 'text-amber-600'}`}>
                                 {isExpired ? 'EXPIRED: ' : 'EXPIRES: '}
                                 {expiry.toLocaleDateString()}
                               </span>
                             </>
                           );
                        })()}
                      </div>
                    )}
                    <div className="mt-auto flex justify-between items-center pt-4 border-t border-stone-100">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-extrabold text-stone-300 uppercase tracking-widest">Chance Weight</span>
                        <span className="text-sm font-bold text-stone-600">{offer.probability}</span>
                      </div>
                      <button 
                        onClick={() => toggleOfferStatus(offer)}
                        disabled={isLoading}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${offer.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-stone-100 text-stone-400 hover:bg-stone-200'} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {offer.isActive ? 'Live' : 'Hidden'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            key="stats"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bento-card p-6 border-l-4 border-amber-500">
                <div className="flex items-center gap-4">
                  <div className="bg-amber-100 p-3 rounded-xl">
                    <Users size={24} className="text-amber-600" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest">Total Unique Customers</span>
                    <h2 className="text-3xl font-black text-stone-900">{customers.length}</h2>
                  </div>
                </div>
              </div>
              <div className="bento-card p-6 border-l-4 border-stone-900">
                <div className="flex items-center gap-4">
                  <div className="bg-stone-100 p-3 rounded-xl">
                    <RefreshCw size={24} className="text-stone-600" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest">Total System Visits</span>
                    <h2 className="text-3xl font-black text-stone-900">{customers.reduce((acc, c) => acc + (c.scratchCount || 0), 0)}</h2>
                  </div>
                </div>
              </div>
              <div className="bento-card p-6 bg-stone-900 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                  <BarChart2 size={80} />
                </div>
                <span className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest block mb-1">Growth Index</span>
                <p className="text-xs text-stone-400 max-w-[150px]">Based on {customers.length} verified interactions</p>
              </div>
            </div>

            {/* Quick Add Customer */}
            <div className="bento-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-stone-50 border-stone-200/50">
              <div>
                <label className="label-text text-[10px]">Name</label>
                <input 
                  type="text" 
                  className="input-field bg-white"
                  value={newCustomer.name}
                  onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text text-[10px]">Phone Number</label>
                <input 
                  type="tel" 
                  className="input-field bg-white"
                  value={newCustomer.phoneNumber}
                  onChange={e => setNewCustomer({ ...newCustomer, phoneNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text text-[10px]">City Area</label>
                <input 
                  type="text" 
                  className="input-field bg-white"
                  value={newCustomer.cityArea}
                  onChange={e => setNewCustomer({ ...newCustomer, cityArea: e.target.value })}
                />
              </div>
              <button 
                onClick={handleAddCustomer}
                className="bg-stone-900 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-stone-800 transition-all"
              >
                Manual Register
              </button>
            </div>

            <div className="bento-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-stone-100/50 text-stone-400 uppercase text-[10px] tracking-[0.2em] font-extrabold">
                    <tr>
                      <th className="px-8 py-5">Customer Profile</th>
                      <th className="px-8 py-5 text-center">Visit Count</th>
                      <th className="px-8 py-5">Area</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {customers.map(c => (
                      <tr key={c.id} className="hover:bg-stone-50 transition-colors group">
                        <td className="px-8 py-5">
                          {editingCustomer?.id === c.id ? (
                            <input 
                              className="font-bold text-stone-800 border-b border-amber-500 outline-none w-full"
                              value={editingCustomer.name}
                              onChange={e => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
                            />
                          ) : (
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xs uppercase">{c.name?.charAt(0) || '?'}</div>
                              <div className="flex flex-col">
                                <span className="font-bold text-stone-800">{c.name}</span>
                                <span className="text-[10px] text-stone-400 font-mono">{c.id}</span>
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-5 text-center">
                          {editingCustomer?.id === c.id ? (
                            <input 
                              type="number"
                              className="bg-stone-900 text-amber-400 px-2 py-1 rounded-lg text-[10px] font-extrabold tracking-widest w-12 text-center"
                              value={editingCustomer.scratchCount}
                              onChange={e => setEditingCustomer({ ...editingCustomer, scratchCount: Number(e.target.value) })}
                            />
                          ) : (
                            <span className="bg-stone-900 text-amber-400 px-2.5 py-1 rounded-lg text-[10px] font-extrabold tracking-widest">{c.scratchCount || 0}</span>
                          )}
                        </td>
                        <td className="px-8 py-5">
                          {editingCustomer?.id === c.id ? (
                            <input 
                              className="text-xs text-stone-600 font-bold uppercase tracking-tight border-b border-amber-500 outline-none w-full"
                              value={editingCustomer.cityArea}
                              onChange={e => setEditingCustomer({ ...editingCustomer, cityArea: e.target.value })}
                            />
                          ) : (
                            <span className="text-xs text-stone-600 font-bold uppercase tracking-tight">{c.cityArea}</span>
                          )}
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex justify-end gap-2">
                            {editingCustomer?.id === c.id ? (
                              <>
                                <button onClick={handleUpdateCustomer} className="p-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"><Check size={14}/></button>
                                <button onClick={() => setEditingCustomer(null)} className="p-2 bg-stone-100 text-stone-400 rounded-lg hover:bg-stone-200 transition-colors"><X size={14}/></button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => setEditingCustomer(c)} className="p-2 text-stone-400 hover:text-amber-600 hover:bg-stone-100 rounded-lg transition-all"><Edit2 size={14}/></button>
                                <button onClick={() => handleDeleteCustomer(c.id)} className="p-2 text-stone-400 hover:text-red-500 hover:bg-stone-100 rounded-lg transition-all"><Trash2 size={14}/></button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
