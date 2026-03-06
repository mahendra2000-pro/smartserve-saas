import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Utensils, 
  DollarSign, 
  Globe, 
  CheckCircle2, 
  XCircle,
  Image as ImageIcon,
  Sparkles,
  Settings2,
  Loader2
} from 'lucide-react';
import { MenuItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';

interface MenuManagementProps {
  restaurantId: string;
}

export default function MenuManagement({ restaurantId }: MenuManagementProps) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>(['Main Course', 'Pizza', 'Breads', 'Beverages', 'Desserts', 'Starters']);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [search, setSearch] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'menu'),
      where('restaurant_id', '==', restaurantId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const menuData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MenuItem[];
      setMenu(menuData);
      
      // Extract unique categories from menu items as well
      const menuCats = [...new Set(menuData.map(item => item.category))];
      setCategories(prev => [...new Set([...prev, ...menuCats])]);
      
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching menu:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId]);

  const filteredMenu = menu.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const [newItem, setNewItem] = useState<Partial<MenuItem>>({
    name: '',
    category: 'Main Course',
    dineInPrice: 0,
    onlinePrice: 0,
    isAvailable: true,
    description: '',
    notes: '',
    restaurant_id: restaurantId
  });

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.dineInPrice || isProcessing) return;
    
    setIsProcessing(true);
    try {
      await addDoc(collection(db, 'menu'), {
        ...newItem,
        restaurant_id: restaurantId,
        created_at: new Date()
      });
      setIsAdding(false);
      setNewItem({ name: '', category: 'Main Course', dineInPrice: 0, onlinePrice: 0, isAvailable: true, description: '', notes: '', restaurant_id: restaurantId });
    } catch (error) {
      console.error("Error adding item:", error);
      alert("Failed to add item.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!editingItem || !editingItem.name || isProcessing) return;
    
    setIsProcessing(true);
    try {
      const { id, ...data } = editingItem;
      await updateDoc(doc(db, 'menu', id), data);
      setIsEditing(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Error updating item:", error);
      alert("Failed to update item.");
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteItem = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteDoc(doc(db, 'menu', id));
      } catch (error) {
        console.error("Error deleting item:", error);
        alert("Failed to delete item.");
      }
    }
  };

  const toggleAvailability = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'menu', id), {
        isAvailable: !currentStatus
      });
    } catch (error) {
      console.error("Error toggling availability:", error);
    }
  };

  const generateAIDescription = async (name: string, isForEditing: boolean = false) => {
    if (!name) return;
    setIsGeneratingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a short, appetizing 15-word description for a restaurant dish named "${name}".`,
      });
      const description = response.text || '';
      if (isForEditing && editingItem) {
        setEditingItem({ ...editingItem, description });
      } else {
        setNewItem({ ...newItem, description });
      }
    } catch (error) {
      console.error("AI generation failed", error);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const addCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      setNewCategory('');
    }
  };

  const deleteCategory = (cat: string) => {
    if (window.confirm(`Delete category "${cat}"? Items in this category will remain.`)) {
      setCategories(categories.filter(c => c !== cat));
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Menu Management</h2>
          <p className="text-neutral-500">Add, edit, or remove dishes from your menu.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsManagingCategories(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Settings2 className="w-4 h-4" /> Categories
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add New Dish
          </button>
        </div>
      </header>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
          />
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card border-brand-orange/30"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Dish Name</label>
                <input 
                  type="text" 
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g. Masala Dosa"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Category</label>
                <select 
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Dine-In Price (₹)</label>
                <input 
                  type="number" 
                  value={newItem.dineInPrice}
                  onChange={(e) => setNewItem({ ...newItem, dineInPrice: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Online Price (₹)</label>
                <input 
                  type="number" 
                  value={newItem.onlinePrice}
                  onChange={(e) => setNewItem({ ...newItem, onlinePrice: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="lg:col-span-2 space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase flex justify-between">
                  Description
                  <button 
                    onClick={() => generateAIDescription(newItem.name || '')}
                    disabled={isGeneratingAI || !newItem.name}
                    className="text-brand-orange flex items-center gap-1 hover:underline disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3" /> {isGeneratingAI ? 'Generating...' : 'AI Generate'}
                  </button>
                </label>
                <textarea 
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Describe your dish..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
              <div className="lg:col-span-3 space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Internal Notes / Comments</label>
                <textarea 
                  value={newItem.notes}
                  onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                  placeholder="Add any internal notes about this dish..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button 
                onClick={() => setIsAdding(false)}
                disabled={isProcessing}
                className="btn-secondary py-2 px-6 disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddItem}
                disabled={isProcessing}
                className="btn-primary py-2 px-6 disabled:opacity-50 flex items-center gap-2"
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                Add to Menu
              </button>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Dish Name</label>
                <input 
                  type="text" 
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Category</label>
                <select 
                  value={editingItem.category}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Dine-In Price (₹)</label>
                <input 
                  type="number" 
                  value={editingItem.dineInPrice}
                  onChange={(e) => setEditingItem({ ...editingItem, dineInPrice: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Online Price (₹)</label>
                <input 
                  type="number" 
                  value={editingItem.onlinePrice}
                  onChange={(e) => setEditingItem({ ...editingItem, onlinePrice: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="lg:col-span-2 space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase flex justify-between">
                  Description
                  <button 
                    onClick={() => generateAIDescription(editingItem.name, true)}
                    disabled={isGeneratingAI}
                    className="text-brand-orange flex items-center gap-1 hover:underline disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3" /> {isGeneratingAI ? 'Generating...' : 'AI Generate'}
                  </button>
                </label>
                <textarea 
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
              <div className="lg:col-span-3 space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Internal Notes / Comments</label>
                <textarea 
                  value={editingItem.notes}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  placeholder="Add any internal notes about this dish..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button 
                onClick={() => { setIsEditing(false); setEditingItem(null); }}
                disabled={isProcessing}
                className="btn-secondary py-2 px-6 disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateItem}
                disabled={isProcessing}
                className="btn-primary py-2 px-6 disabled:opacity-50 flex items-center gap-2"
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Dish
              </button>
            </div>
          </motion.div>
        )}

        {isManagingCategories && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <div className="glass-card w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-display font-bold">Manage Categories</h3>
                <button onClick={() => setIsManagingCategories(false)} className="text-neutral-500 hover:text-white">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex gap-2 mb-6">
                <input 
                  type="text" 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category name..."
                  className="flex-1 bg-brand-dark border border-brand-border rounded-xl px-4 py-2 outline-none focus:border-brand-orange"
                />
                <button onClick={addCategory} className="btn-primary p-2">
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                {categories.map(cat => (
                  <div key={cat} className="flex justify-between items-center p-3 bg-brand-dark rounded-xl border border-brand-border">
                    <span className="font-medium">{cat}</span>
                    <button onClick={() => deleteCategory(cat)} className="text-red-500 hover:bg-red-500/10 p-1 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              
              <button 
                onClick={() => setIsManagingCategories(false)}
                className="w-full btn-secondary mt-8"
              >
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-card overflow-hidden !p-0">
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading menu items...</p>
          </div>
        ) : filteredMenu.length === 0 ? (
          <div className="p-12 text-center text-neutral-500">
            <Utensils className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No menu items found for this restaurant.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-dark/50">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Dish</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Category</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Dine-In Price</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Online Price</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Status</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filteredMenu.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-800/50 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-brand-dark rounded-lg flex items-center justify-center text-brand-orange">
                        <Utensils className="w-5 h-5" />
                      </div>
                      <span className="font-semibold">{item.name}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-xs px-2 py-1 bg-neutral-800 rounded-full border border-brand-border">
                      {item.category}
                    </span>
                  </td>
                  <td className="p-4 font-bold">₹{item.dineInPrice}</td>
                  <td className="p-4 font-bold text-brand-orange">₹{item.onlinePrice}</td>
                  <td className="p-4">
                    <button 
                      onClick={() => toggleAvailability(item.id, item.isAvailable)}
                      className={`flex items-center gap-2 text-xs font-bold uppercase ${item.isAvailable ? 'text-emerald-500' : 'text-red-500'}`}
                    >
                      {item.isAvailable ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {item.isAvailable ? 'Available' : 'Sold Out'}
                    </button>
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
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
