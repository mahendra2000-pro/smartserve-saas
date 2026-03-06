import React, { useState, useEffect } from 'react';
import { Search, Plus, AlertTriangle, Package, History, Edit2, Trash2, Sparkles, XCircle, Loader2 } from 'lucide-react';
import { InventoryItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface InventoryProps {
  restaurantId: string;
}

export default function Inventory({ restaurantId }: InventoryProps) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LOW'>('ALL');
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: '',
    quantity: 0,
    unit: 'kg',
    lowStockThreshold: 5,
    restaurant_id: restaurantId,
    notes: ''
  });

  useEffect(() => {
    const q = query(
      collection(db, 'inventory'),
      where('restaurant_id', '==', restaurantId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const inventoryData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as InventoryItem[];
      setInventory(inventoryData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching inventory:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const filteredInventory = inventory.filter(item => {
    const matchesRestaurant = item.restaurant_id === restaurantId;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || (statusFilter === 'LOW' && item.quantity <= item.lowStockThreshold);
    return matchesRestaurant && matchesSearch && matchesStatus;
  });

  const handleAddItem = async () => {
    if (!newItem.name || isProcessing) return;
    setIsProcessing(true);
    try {
      await addDoc(collection(db, 'inventory'), {
        ...newItem,
        restaurant_id: restaurantId,
        created_at: serverTimestamp()
      });
      setIsAdding(false);
      setNewItem({ name: '', quantity: 0, unit: 'kg', lowStockThreshold: 5, restaurant_id: restaurantId, notes: '' });
    } catch (error) {
      console.error("Error adding inventory item:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!editingItem || !editingItem.name || isProcessing) return;
    setIsProcessing(true);
    try {
      await updateDoc(doc(db, 'inventory', editingItem.id), {
        ...editingItem,
        updated_at: serverTimestamp()
      });
      setIsEditing(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Error updating inventory item:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteItem = async (id: string) => {
    if (window.confirm('Delete this item from inventory?')) {
      try {
        await deleteDoc(doc(db, 'inventory', id));
      } catch (error) {
        console.error("Error deleting inventory item:", error);
      }
    }
  };

  const generateAIInsights = async () => {
    setIsGeneratingAI(true);
    try {
      const lowStockItems = filteredInventory.filter(i => i.quantity <= i.lowStockThreshold).map(i => i.name).join(', ');
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Based on these low stock items: ${lowStockItems || 'None'}, provide a 20-word professional inventory management advice for a restaurant.`,
      });
      setAiInsight(response.text || "Keep track of your high-usage items and set up automated alerts for low stock levels.");
    } catch (error) {
      console.error("AI insight failed", error);
      setAiInsight("Maintain optimal stock levels by reviewing usage patterns weekly.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Inventory</h2>
          <p className="text-neutral-500">Track raw materials and stock levels.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={generateAIInsights}
            disabled={isGeneratingAI}
            className="btn-secondary flex items-center gap-2 border-brand-orange/30 text-brand-orange"
          >
            <Sparkles className="w-4 h-4" /> {isGeneratingAI ? 'Analyzing...' : 'AI Insights'}
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>
      </header>

      <AnimatePresence>
        {aiInsight && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-brand-orange/10 border border-brand-orange/20 rounded-xl p-4 flex items-start gap-3"
          >
            <Sparkles className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-brand-orange font-medium">AI Smart Insight</p>
              <p className="text-sm text-neutral-300 mt-1 italic">"{aiInsight}"</p>
            </div>
            <button onClick={() => setAiInsight(null)} className="text-neutral-500 hover:text-white">
              <XCircle className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card border-brand-orange/30"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Item Name</label>
                <input 
                  type="text" 
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g. Tomato"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Quantity</label>
                <input 
                  type="number" 
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Unit</label>
                <input 
                  type="text" 
                  value={newItem.unit}
                  onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                  placeholder="kg, L, pcs"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2 lg:col-span-4">
                <label className="text-xs font-bold text-neutral-500 uppercase">Comments / Notes</label>
                <textarea 
                  value={newItem.notes}
                  onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                  placeholder="Add any internal notes or comments about this item..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => setIsAdding(false)} className="btn-secondary py-2 px-6">Cancel</button>
              <button onClick={handleAddItem} className="btn-primary py-2 px-6">Add Item</button>
            </div>
          </motion.div>
        )}

        {isEditing && editingItem && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card border-brand-orange/30"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Item Name</label>
                <input 
                  type="text" 
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Quantity</label>
                <input 
                  type="number" 
                  value={editingItem.quantity}
                  onChange={(e) => setEditingItem({ ...editingItem, quantity: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Unit</label>
                <input 
                  type="text" 
                  value={editingItem.unit}
                  onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2 lg:col-span-4">
                <label className="text-xs font-bold text-neutral-500 uppercase">Comments / Notes</label>
                <textarea 
                  value={editingItem.notes}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  placeholder="Add any internal notes or comments about this item..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => { setIsEditing(false); setEditingItem(null); }} className="btn-secondary py-2 px-6">Cancel</button>
              <button onClick={handleUpdateItem} className="btn-primary py-2 px-6">Update Item</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-xl">
            <Package className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-neutral-500 uppercase font-bold">Total Items</p>
            <p className="text-2xl font-display font-bold">{filteredInventory.length}</p>
          </div>
        </div>
        <div className="glass-card flex items-center gap-4 border-red-500/30">
          <div className="p-3 bg-red-500/10 rounded-xl">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-xs text-neutral-500 uppercase font-bold">Low Stock</p>
            <p className="text-2xl font-display font-bold text-red-500">
              {filteredInventory.filter(i => i.quantity <= i.lowStockThreshold).length}
            </p>
          </div>
        </div>
        <div className="glass-card flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <History className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-xs text-neutral-500 uppercase font-bold">Recent Updates</p>
            <p className="text-2xl font-display font-bold">8 Today</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search inventory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
          />
        </div>
        <div className="flex bg-brand-surface border border-brand-border rounded-xl p-1">
          <button 
            onClick={() => setStatusFilter('ALL')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${statusFilter === 'ALL' ? 'bg-brand-orange text-white' : 'text-neutral-500 hover:text-white'}`}
          >
            All Items
          </button>
          <button 
            onClick={() => setStatusFilter('LOW')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${statusFilter === 'LOW' ? 'bg-red-500 text-white' : 'text-neutral-500 hover:text-white'}`}
          >
            Low Stock
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden !p-0">
        {isLoading ? (
          <div className="p-12 text-center text-neutral-500">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p>Loading inventory...</p>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="p-12 text-center text-neutral-500">
            <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No inventory items found.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-dark/50">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Item Name</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Current Stock</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Unit</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Status</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Notes</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filteredInventory.map((item) => {
                const isLow = item.quantity <= item.lowStockThreshold;
                return (
                  <tr key={item.id} className="hover:bg-neutral-800/50 transition-colors group">
                    <td className="p-4 font-medium">{item.name}</td>
                    <td className={`p-4 font-bold ${isLow ? 'text-red-500' : 'text-white'}`}>
                      {item.quantity}
                    </td>
                    <td className="p-4 text-neutral-400">{item.unit}</td>
                    <td className="p-4">
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${
                        isLow ? 'text-red-500 border-red-500/20 bg-red-500/10' : 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10'
                      }`}>
                        {isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="p-4 text-neutral-500 text-xs max-w-[200px] truncate">
                      {item.notes || '-'}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => { setEditingItem(item); setIsEditing(true); setIsAdding(false); }}
                          className="p-2 hover:bg-neutral-700 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-neutral-400" />
                        </button>
                        <button 
                          onClick={() => deleteItem(item.id)}
                          className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
