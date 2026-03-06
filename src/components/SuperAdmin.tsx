import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Calendar, 
  DollarSign, 
  Users, 
  ShieldCheck,
  ShieldAlert,
  Edit2,
  Power,
  RefreshCw,
  Sparkles,
  XCircle,
  Loader2,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Restaurant } from '../types';
import { GoogleGenAI } from "@google/genai";
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, onSnapshot, updateDoc, doc, deleteDoc, writeBatch } from 'firebase/firestore';

export default function SuperAdmin() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddingRestaurant, setIsAddingRestaurant] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [aiPlatformInsight, setAiPlatformInsight] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const [newRestaurant, setNewRestaurant] = useState({
    restaurant_name: '',
    owner_name: '',
    email: '',
    phone_number: '+91 ',
    address: '',
    subscription_status: 'active' as const,
    subscription_expiry_date: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'restaurants'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rests = snapshot.docs.map(doc => ({
        ...doc.data(),
        restaurant_id: doc.id,
        subscription_expiry_date: doc.data().subscription_expiry_date?.toDate() || new Date()
      })) as Restaurant[];
      setRestaurants(rests);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching restaurants:", error);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const stats = [
    { label: 'Total Restaurants', value: restaurants.length.toString(), icon: Building2, color: 'text-brand-orange', bg: 'bg-orange-500/10' },
    { label: 'Active Subscriptions', value: restaurants.filter(r => r.subscription_status === 'active').length.toString(), icon: ShieldCheck, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Platform Revenue', value: '₹2,45,000', icon: DollarSign, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total Users', value: '124', icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  const toggleSubscriptionStatus = async (id: string, currentStatus: string) => {
    try {
      await updateDoc(doc(db, 'restaurants', id), {
        subscription_status: currentStatus === 'active' ? 'inactive' : 'active',
        updated_at: serverTimestamp()
      });
    } catch (error) {
      console.error("Error toggling status:", error);
    }
  };

  const handleUpdateRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRestaurant) return;
    setIsProcessing(true);
    try {
      await updateDoc(doc(db, 'restaurants', editingRestaurant.restaurant_id), {
        ...editingRestaurant,
        updated_at: serverTimestamp()
      });
      setEditingRestaurant(null);
    } catch (error) {
      console.error("Error updating restaurant:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      await addDoc(collection(db, 'restaurants'), {
        ...newRestaurant,
        subscription_expiry_date: new Date(newRestaurant.subscription_expiry_date),
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });
      setIsAddingRestaurant(false);
      setNewRestaurant({
        restaurant_name: '',
        owner_name: '',
        email: '',
        phone_number: '+91 ',
        address: '',
        subscription_status: 'active',
        subscription_expiry_date: ''
      });
    } catch (error) {
      console.error("Error adding restaurant:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const seedTestData = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    try {
      const batch = writeBatch(db);
      
      // 1. Add a Test Restaurant
      const restaurantId = 'test_rest_id';
      const restRef = doc(db, 'restaurants', restaurantId);
      batch.set(restRef, {
        restaurant_name: 'SmartServe Test Kitchen',
        owner_name: 'Test Admin',
        email: 'test@smartserve.com',
        phone_number: '+91 9999999999',
        address: '123, Tech Park, Bangalore',
        subscription_status: 'active',
        subscription_expiry_date: new Date(Date.now() + 86400000 * 365), // 1 year from now
        created_at: serverTimestamp(),
        // Add restaurant config for online ordering
        config: {
          onlineOrderingEnabled: true,
          deliveryCharge: 40,
          packingCharge: 20,
          taxRate: 5
        }
      });

      // 2. Add Menu Items
      const menuItems = [
        { name: 'Classic Burger', category: 'Main Course', dineInPrice: 250, onlinePrice: 280, isAvailable: true, description: 'Juicy beef patty with cheese' },
        { name: 'Paneer Tikka', category: 'Starters', dineInPrice: 180, onlinePrice: 200, isAvailable: true, description: 'Grilled cottage cheese' },
        { name: 'Masala Dosa', category: 'Breakfast', dineInPrice: 80, onlinePrice: 100, isAvailable: true, description: 'Crispy rice crepe' },
        { name: 'Chicken Biryani', category: 'Main Course', dineInPrice: 320, onlinePrice: 350, isAvailable: true, description: 'Aromatic basmati rice with chicken' },
        { name: 'Cold Coffee', category: 'Beverages', dineInPrice: 120, onlinePrice: 140, isAvailable: true, description: 'Creamy cold coffee with ice cream' }
      ];

      menuItems.forEach(item => {
        const itemRef = doc(collection(db, 'menu'));
        batch.set(itemRef, { ...item, restaurant_id: restaurantId, created_at: serverTimestamp() });
      });

      // 3. Add Inventory
      const inventoryItems = [
        { name: 'Rice', quantity: 50, unit: 'kg', lowStockThreshold: 10 },
        { name: 'Cooking Oil', quantity: 20, unit: 'L', lowStockThreshold: 5 },
        { name: 'Chicken', quantity: 15, unit: 'kg', lowStockThreshold: 5 },
        { name: 'Paneer', quantity: 8, unit: 'kg', lowStockThreshold: 2 },
        { name: 'Coffee Beans', quantity: 5, unit: 'kg', lowStockThreshold: 1 }
      ];

      inventoryItems.forEach(item => {
        const invRef = doc(collection(db, 'inventory'));
        batch.set(invRef, { ...item, restaurant_id: restaurantId, created_at: serverTimestamp() });
      });

      // 4. Add Expenses
      const expenses = [
        { category: 'Raw Materials', amount: 5000, description: 'Vegetable purchase', date: serverTimestamp() },
        { category: 'Utilities', amount: 2000, description: 'Water bill', date: serverTimestamp() },
        { category: 'Rent', amount: 15000, description: 'Monthly shop rent', date: serverTimestamp() },
        { category: 'Salaries', amount: 25000, description: 'Staff salaries', date: serverTimestamp() }
      ];

      expenses.forEach(exp => {
        const expRef = doc(collection(db, 'expenses'));
        batch.set(expRef, { ...exp, restaurant_id: restaurantId });
      });

      // 5. Add Customers
      const customers = [
        { name: 'Rahul Sharma', phone: '+91 9876543210', email: 'rahul@example.com', points: 150, visits: 5 },
        { name: 'Priya Patel', phone: '+91 8765432109', email: 'priya@example.com', points: 300, visits: 12 },
        { name: 'Amit Singh', phone: '+91 7654321098', email: 'amit@example.com', points: 50, visits: 2 }
      ];

      customers.forEach(cust => {
        const custRef = doc(collection(db, 'customers'));
        batch.set(custRef, { ...cust, restaurant_id: restaurantId, created_at: serverTimestamp() });
      });

      // 6. Add some sample Orders
      const sampleOrders = [
        {
          orderNumber: 'ORD-1001',
          customerName: 'Rahul Sharma',
          total: 580,
          status: 'DELIVERED',
          type: 'ONLINE',
          items: [{ name: 'Classic Burger', quantity: 2, price: 280 }],
          createdAt: serverTimestamp()
        },
        {
          orderNumber: 'ORD-1002',
          customerName: 'Priya Patel',
          total: 320,
          status: 'SERVED',
          type: 'DINE_IN',
          items: [{ name: 'Chicken Biryani', quantity: 1, price: 320 }],
          createdAt: serverTimestamp()
        }
      ];

      sampleOrders.forEach(order => {
        const orderRef = doc(collection(db, 'orders'));
        batch.set(orderRef, { ...order, restaurant_id: restaurantId });
      });

      await batch.commit();
      alert(`Test data seeded successfully! Restaurant ID: ${restaurantId}. You can now log in as 'test@smartserve.com' or use this restaurant ID.`);
    } catch (error) {
      console.error("Error seeding data:", error);
      alert("Failed to seed data: " + error.message);
    } finally {
      setIsSeeding(false);
    }
  };

  const recentActions = [
    { type: 'RESTAURANT_CREATED', detail: 'SmartServe Ultra account created', time: '2h ago' },
    { type: 'SUBSCRIPTION_EXPIRED', detail: 'The Cloud Kitchen subscription expired', time: '5h ago' },
    { type: 'ADMIN_LOGIN', detail: 'Super Admin logged in from Bangalore', time: '10h ago' },
    { type: 'SYSTEM_UPDATE', detail: 'Platform updated to v2.4.0', time: '1d ago' },
  ];

  const generatePlatformInsight = async () => {
    setIsGeneratingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Analyze this platform data: 2 restaurants, 1 active, 1 inactive. Platform revenue ₹2.45L. Provide a 30-word professional platform health summary and one growth strategy for the Super Admin.",
      });
      setAiPlatformInsight(response.text || "Platform health is stable. Focus on converting inactive restaurants by offering a 15% discount on annual subscriptions to boost recurring revenue.");
    } catch (error) {
      setAiPlatformInsight("Platform is performing well. Consider implementing a referral program for existing restaurant owners to scale the platform faster.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Platform Administration</h2>
          <p className="text-neutral-500">Manage restaurant accounts and platform-level settings.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={seedTestData}
            disabled={isSeeding}
            className="btn-secondary flex items-center gap-2 border-emerald-500/30 text-emerald-500"
          >
            {isSeeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            {isSeeding ? 'Seeding...' : 'Seed Test Data'}
          </button>
          <button 
            onClick={generatePlatformInsight}
            disabled={isGeneratingAI}
            className="btn-secondary flex items-center gap-2 border-brand-orange/30 text-brand-orange"
          >
            <Sparkles className="w-4 h-4" /> {isGeneratingAI ? 'Analyzing...' : 'AI Platform Insights'}
          </button>
          <button 
            onClick={() => setIsAddingRestaurant(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Restaurant
          </button>
        </div>
      </header>

      <AnimatePresence>
        {aiPlatformInsight && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-brand-orange/10 border border-brand-orange/20 rounded-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-2">
              <button onClick={() => setAiPlatformInsight(null)} className="text-neutral-500 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-brand-orange/20 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-brand-orange" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-orange">AI Platform Health Report</h3>
                <p className="text-neutral-300 mt-2 leading-relaxed italic">"{aiPlatformInsight}"</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label}
            className="glass-card"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
            <h3 className="text-neutral-400 text-sm font-medium">{stat.label}</h3>
            <p className="text-2xl font-display font-bold mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search restaurants by name, owner or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
          />
        </div>
        <button className="bg-brand-surface border border-brand-border rounded-xl px-4 py-3 flex items-center gap-2 hover:bg-neutral-800 transition-colors">
          <Filter className="w-5 h-5 text-neutral-500" />
          <span>Filters</span>
        </button>
      </div>

      {/* Restaurant List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card overflow-hidden !p-0">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-brand-border bg-brand-dark/50">
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Restaurant</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Owner</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Subscription</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Expiry Date</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-neutral-500">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                      <p>Loading restaurants...</p>
                    </td>
                  </tr>
                ) : restaurants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-neutral-500">
                      <Building2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p>No restaurants registered yet.</p>
                    </td>
                  </tr>
                ) : (
                  restaurants.map((restaurant) => (
                    <tr key={restaurant.restaurant_id} className="hover:bg-neutral-800/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-brand-surface rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-brand-orange" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm">{restaurant.restaurant_name}</h4>
                            <p className="text-[10px] text-neutral-500 font-mono uppercase">{restaurant.restaurant_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">{restaurant.owner_name}</span>
                          <span className="text-xs text-neutral-500">{restaurant.email}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${
                          restaurant.subscription_status === 'active' 
                            ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10' 
                            : 'text-red-500 border-red-500/20 bg-red-500/10'
                        }`}>
                          {restaurant.subscription_status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-neutral-400">
                        {new Date(restaurant.subscription_expiry_date).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => setEditingRestaurant(restaurant)}
                            className="p-2 hover:bg-neutral-700 rounded-lg transition-colors text-neutral-400 hover:text-white" 
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button className="p-2 hover:bg-neutral-700 rounded-lg transition-colors text-neutral-400 hover:text-white" title="Reset Admin">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => toggleSubscriptionStatus(restaurant.restaurant_id, restaurant.subscription_status)}
                            className={`p-2 rounded-lg transition-colors ${
                              restaurant.subscription_status === 'active' 
                                ? 'text-red-400 hover:bg-red-500/10' 
                                : 'text-emerald-400 hover:bg-emerald-500/10'
                            }`}
                            title={restaurant.subscription_status === 'active' ? 'Deactivate' : 'Activate'}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-brand-orange" />
              Recent Platform Actions
            </h3>
            <div className="space-y-4">
              {recentActions.map((action, i) => (
                <div key={i} className="flex gap-4 p-3 hover:bg-neutral-800/50 rounded-xl transition-colors border border-transparent hover:border-brand-border">
                  <div className="w-10 h-10 bg-brand-dark rounded-lg flex items-center justify-center shrink-0">
                    {action.type.includes('RESTAURANT') ? <Building2 className="w-4 h-4 text-brand-orange" /> : 
                     action.type.includes('SYSTEM') ? <RefreshCw className="w-4 h-4 text-blue-500" /> :
                     <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{action.detail}</p>
                    <p className="text-[10px] text-neutral-500 mt-1 uppercase tracking-wider">{action.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-3 text-xs font-bold text-neutral-500 hover:text-white border border-brand-border rounded-xl transition-colors">
              View All Platform Logs
            </button>
          </div>

          <div className="glass-card bg-brand-orange/5 border-brand-orange/20">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-orange" />
              Platform Growth
            </h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Your platform has grown by <span className="text-brand-orange font-bold">12%</span> this month. 
              The most active region is <span className="text-white font-bold">Bangalore</span>.
            </p>
            <div className="mt-6 h-2 bg-brand-dark rounded-full overflow-hidden">
              <div className="h-full bg-brand-orange w-3/4 shadow-[0_0_10px_rgba(242,125,38,0.5)]" />
            </div>
            <p className="text-[10px] text-neutral-500 mt-2 uppercase font-bold">75% of Target Revenue Reached</p>
          </div>
        </div>
      </div>

      {/* Add Restaurant Modal */}
      {isAddingRestaurant && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-lg space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-display font-bold">Add New Restaurant</h3>
              <button onClick={() => setIsAddingRestaurant(false)} className="p-2 hover:bg-brand-surface rounded-full">
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleAddRestaurant} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Restaurant Name</label>
                  <input 
                    type="text" 
                    required 
                    value={newRestaurant.restaurant_name}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, restaurant_name: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Owner Name</label>
                  <input 
                    type="text" 
                    required 
                    value={newRestaurant.owner_name}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, owner_name: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Email</label>
                  <input 
                    type="email" 
                    required 
                    value={newRestaurant.email}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, email: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Phone</label>
                  <input 
                    type="tel" 
                    required 
                    value={newRestaurant.phone_number}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, phone_number: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-500 uppercase">Address</label>
                <textarea 
                  required 
                  value={newRestaurant.address}
                  onChange={(e) => setNewRestaurant({ ...newRestaurant, address: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange h-20 resize-none" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Subscription Expiry</label>
                  <input 
                    type="date" 
                    required 
                    value={newRestaurant.subscription_expiry_date}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, subscription_expiry_date: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Initial Status</label>
                  <select 
                    value={newRestaurant.subscription_status}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, subscription_status: e.target.value as any })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsAddingRestaurant(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" disabled={isProcessing} className="flex-1 btn-primary disabled:opacity-50 flex items-center justify-center gap-2">
                  {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isProcessing ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Restaurant Modal */}
      {editingRestaurant && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-lg space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-display font-bold">Edit Restaurant</h3>
              <button onClick={() => setEditingRestaurant(null)} className="p-2 hover:bg-brand-surface rounded-full">
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateRestaurant} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Restaurant Name</label>
                  <input 
                    type="text" 
                    value={editingRestaurant.restaurant_name}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, restaurant_name: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Owner Name</label>
                  <input 
                    type="text" 
                    value={editingRestaurant.owner_name}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, owner_name: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Email</label>
                  <input 
                    type="email" 
                    value={editingRestaurant.email}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, email: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Phone</label>
                  <input 
                    type="tel" 
                    value={editingRestaurant.phone_number}
                    onChange={(e) => setEditingRestaurant({ ...editingRestaurant, phone_number: e.target.value })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange" 
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-500 uppercase">Address</label>
                <textarea 
                  value={editingRestaurant.address}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, address: e.target.value })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-2.5 outline-none focus:border-brand-orange h-20 resize-none" 
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setEditingRestaurant(null)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Save Changes</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
