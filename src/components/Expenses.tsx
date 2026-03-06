import React, { useState, useEffect } from 'react';
import { Search, Plus, Wallet, PieChart, Calendar, Edit2, Trash2, Loader2 } from 'lucide-react';
import { Expense } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';

const EXPENSE_CATEGORIES = ['Raw Materials', 'Utilities', 'Salaries', 'Marketing', 'Rent', 'Maintenance', 'Other'];

interface ExpensesProps {
  restaurantId: string;
}

export default function Expenses({ restaurantId }: ExpensesProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newExpense, setNewExpense] = useState<Partial<Expense>>({
    category: 'Raw Materials',
    amount: 0,
    description: '',
    notes: '',
    date: new Date(),
    restaurant_id: restaurantId
  });

  useEffect(() => {
    const q = query(
      collection(db, 'expenses'),
      where('restaurant_id', '==', restaurantId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const expenseData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date()
      })) as Expense[];
      setExpenses(expenseData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching expenses:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId]);

  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = e.description.toLowerCase().includes(search.toLowerCase()) || 
                         e.category.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const totalExpenses = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  const handleAddExpense = async () => {
    if (!newExpense.amount || !newExpense.description || isProcessing) return;
    setIsProcessing(true);
    try {
      const expenseData = {
        ...newExpense,
        restaurant_id: restaurantId,
        date: serverTimestamp(),
        amount: Number(newExpense.amount)
      };
      await addDoc(collection(db, 'expenses'), expenseData);
      setIsAdding(false);
      setNewExpense({ category: 'Raw Materials', amount: 0, description: '', notes: '', date: new Date(), restaurant_id: restaurantId });
    } catch (error) {
      console.error("Error adding expense:", error);
      alert("Failed to add expense.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateExpense = async () => {
    if (!editingExpense || !editingExpense.amount || isProcessing) return;
    setIsProcessing(true);
    try {
      const expenseRef = doc(db, 'expenses', editingExpense.id);
      await updateDoc(expenseRef, {
        category: editingExpense.category,
        amount: Number(editingExpense.amount),
        description: editingExpense.description,
        notes: editingExpense.notes || ''
      });
      setIsEditing(false);
      setEditingExpense(null);
    } catch (error) {
      console.error("Error updating expense:", error);
      alert("Failed to update expense.");
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteExpense = async (id: string) => {
    if (window.confirm('Delete this expense record?')) {
      try {
        await deleteDoc(doc(db, 'expenses', id));
      } catch (error) {
        console.error("Error deleting expense:", error);
        alert("Failed to delete expense.");
      }
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Expenses</h2>
          <p className="text-neutral-500">Track and categorize restaurant spending.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </header>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card border-brand-orange/30"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Category</label>
                <select 
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                >
                  {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Amount (₹)</label>
                <input 
                  type="number" 
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2 lg:col-span-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Description</label>
                <input 
                  type="text" 
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  placeholder="What was this for?"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2 lg:col-span-4">
                <label className="text-xs font-bold text-neutral-500 uppercase">Internal Notes / Comments</label>
                <textarea 
                  value={newExpense.notes}
                  onChange={(e) => setNewExpense({ ...newExpense, notes: e.target.value })}
                  placeholder="Add any internal notes about this expense..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => setIsAdding(false)} className="btn-secondary py-2 px-6">Cancel</button>
              <button onClick={handleAddExpense} disabled={isProcessing} className="btn-primary py-2 px-6 flex items-center gap-2">
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Expense
              </button>
            </div>
          </motion.div>
        )}

        {isEditing && editingExpense && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card border-brand-orange/30"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Category</label>
                <select 
                  value={editingExpense.category}
                  onChange={(e) => setEditingExpense({ ...editingExpense, category: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                >
                  {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Amount (₹)</label>
                <input 
                  type="number" 
                  value={editingExpense.amount}
                  onChange={(e) => setEditingExpense({ ...editingExpense, amount: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2 lg:col-span-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Description</label>
                <input 
                  type="text" 
                  value={editingExpense.description}
                  onChange={(e) => setEditingExpense({ ...editingExpense, description: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2 lg:col-span-4">
                <label className="text-xs font-bold text-neutral-500 uppercase">Internal Notes / Comments</label>
                <textarea 
                  value={editingExpense.notes}
                  onChange={(e) => setEditingExpense({ ...editingExpense, notes: e.target.value })}
                  placeholder="Add any internal notes about this expense..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => { setIsEditing(false); setEditingExpense(null); }} className="btn-secondary py-2 px-6">Cancel</button>
              <button onClick={handleUpdateExpense} disabled={isProcessing} className="btn-primary py-2 px-6 flex items-center gap-2">
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Expense
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card flex items-center gap-4">
          <div className="p-3 bg-red-500/10 rounded-xl">
            <Wallet className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-xs text-neutral-500 uppercase font-bold">Total Expenses</p>
            <p className="text-2xl font-display font-bold">₹{totalExpenses.toLocaleString()}</p>
          </div>
        </div>
        <div className="glass-card flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-xl">
            <PieChart className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-neutral-500 uppercase font-bold">Top Category</p>
            <p className="text-2xl font-display font-bold">
              {expenses.length > 0 ? [...new Set(expenses.map(e => e.category))].sort((a,b) => 
                expenses.filter(e => e.category === b).length - expenses.filter(e => e.category === a).length
              )[0] : 'N/A'}
            </p>
          </div>
        </div>
        <div className="glass-card flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <Calendar className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-xs text-neutral-500 uppercase font-bold">Monthly Budget</p>
            <p className="text-2xl font-display font-bold">₹1,50,000</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
          />
        </div>
      </div>

      <div className="glass-card overflow-hidden !p-0">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading expenses...</p>
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-neutral-500">
            <Wallet className="w-12 h-12 mb-4 opacity-20" />
            <p>No expenses recorded</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-dark/50">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Category</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Amount</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Description</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Date</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filteredExpenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-neutral-800/50 transition-colors group">
                  <td className="p-4">
                    <span className="text-xs px-2 py-1 bg-neutral-800 rounded-full border border-brand-border">
                      {expense.category}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-red-500">₹{expense.amount.toLocaleString()}</td>
                  <td className="p-4 text-neutral-400 text-sm">{expense.description}</td>
                  <td className="p-4 text-sm text-neutral-500">
                    {new Date(expense.date).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => { setEditingExpense(expense); setIsEditing(true); setIsAdding(false); }}
                        className="p-2 hover:bg-neutral-700 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4 text-neutral-400" />
                      </button>
                      <button 
                        onClick={() => deleteExpense(expense.id)}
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
