import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Utensils, 
  Truck,
  Globe,
  Sparkles,
  Zap,
  XCircle,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

const data = [
  { name: 'Jan', sales: 4000, orders: 240 },
  { name: 'Feb', sales: 3000, orders: 139 },
  { name: 'Mar', sales: 5000, orders: 980 },
  { name: 'Apr', sales: 2780, orders: 390 },
  { name: 'May', sales: 4890, orders: 480 },
  { name: 'Jun', sales: 6390, orders: 380 },
];

const stats = [
  { label: 'Today Sales', value: '₹12,450', icon: DollarSign, color: 'text-brand-orange', bg: 'bg-orange-500/10' },
  { label: 'Online Orders', value: '42', icon: Globe, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { label: 'Dine-in Orders', value: '28', icon: Utensils, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { label: 'Net Profit', value: '₹4,200', icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-500/10' },
];

export default function Dashboard() {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isClosed, setIsClosed] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [dailySummary, setDailySummary] = useState<string | null>(null);

  const generateInsight = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Based on today's sales of ₹12,450 and 70 total orders, give a 20-word professional restaurant growth insight.",
      });
      setAiInsight(response.text || "Sales are trending upwards. Consider launching a loyalty program for your top 20% customers to drive repeat visits.");
    } catch (error) {
      setAiInsight("Strong daily performance. Focus on upselling appetizers during peak dinner hours to increase average order value by 15%.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCloseShop = async () => {
    if (isClosed) {
      setIsClosed(false);
      return;
    }

    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Today's Highlights: Sales ₹12,450, 70 orders, 42 online, 28 dine-in. Profit ₹4,200. Top item: Paneer Tikka Pizza. Provide a professional, encouraging 'Bird's Eye View' summary of today's performance in 50 words.",
      });
      setDailySummary(response.text || "Today was a successful day with strong sales and high order volume. Paneer Tikka Pizza remains a customer favorite. Great job team!");
      setIsClosed(true);
      setShowSummary(true);
    } catch (error) {
      setDailySummary("Excellent performance today. Sales and profit targets were met. Ready for another great day tomorrow!");
      setIsClosed(true);
      setShowSummary(true);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Dashboard</h2>
          <p className="text-neutral-500">Real-time overview of your restaurant performance.</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={generateInsight}
            disabled={isGenerating || isClosed}
            className="bg-brand-orange/10 border border-brand-orange/30 text-brand-orange px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-brand-orange/20 transition-all font-bold text-sm disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Generating...' : 'Get Smart Insight'}
          </button>
          <button 
            onClick={handleCloseShop}
            disabled={isGenerating}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-sm transition-all ${
              isClosed 
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20' 
                : 'bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20'
            }`}
          >
            <Clock className="w-4 h-4" />
            {isClosed ? 'Open Shop' : 'Close Shop'}
          </button>
          <div className="bg-brand-surface border border-brand-border rounded-xl px-4 py-2 flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${isClosed ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
            <span className="text-sm font-medium">Live Status: {isClosed ? 'Closed' : 'Active'}</span>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {showSummary && dailySummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-brand-dark/90 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-card max-w-2xl w-full p-8 relative overflow-hidden border-brand-orange/50"
            >
              <div className="absolute top-0 right-0 p-4">
                <button onClick={() => setShowSummary(false)} className="text-neutral-500 hover:text-white">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-brand-orange rounded-3xl flex items-center justify-center shadow-2xl shadow-orange-500/40">
                  <Globe className="w-10 h-10 text-white" />
                </div>
                
                <div>
                  <h3 className="text-3xl font-display font-bold">Bird's Eye View</h3>
                  <p className="text-brand-orange font-bold uppercase tracking-widest text-xs mt-2">Daily Business Summary</p>
                </div>

                <div className="grid grid-cols-3 gap-4 w-full">
                  <div className="p-4 bg-brand-dark rounded-2xl border border-brand-border">
                    <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Total Sales</p>
                    <p className="text-xl font-display font-bold text-white">₹12,450</p>
                  </div>
                  <div className="p-4 bg-brand-dark rounded-2xl border border-brand-border">
                    <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Total Orders</p>
                    <p className="text-xl font-display font-bold text-white">70</p>
                  </div>
                  <div className="p-4 bg-brand-dark rounded-2xl border border-brand-border">
                    <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Net Profit</p>
                    <p className="text-xl font-display font-bold text-emerald-500">₹4,200</p>
                  </div>
                </div>

                <div className="bg-brand-orange/5 border border-brand-orange/20 rounded-2xl p-6 w-full">
                  <div className="flex items-center gap-2 mb-3 justify-center">
                    <Sparkles className="w-4 h-4 text-brand-orange" />
                    <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">AI Insights</span>
                  </div>
                  <p className="text-neutral-200 leading-relaxed italic">"{dailySummary}"</p>
                </div>

                <button 
                  onClick={() => setShowSummary(false)}
                  className="btn-primary w-full py-4 text-lg"
                >
                  Done for Today
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aiInsight && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-r from-brand-orange/20 to-purple-500/10 border border-brand-orange/30 rounded-2xl p-6 flex items-center gap-6"
          >
            <div className="w-12 h-12 bg-brand-orange rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20 shrink-0">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-brand-orange font-bold uppercase tracking-wider text-xs mb-1">AI Growth Recommendation</h4>
              <p className="text-neutral-200 font-medium italic">"{aiInsight}"</p>
            </div>
            <button onClick={() => setAiInsight(null)} className="text-neutral-500 hover:text-white">
              <XCircle className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label}
            className="glass-card group hover:border-brand-orange/50 transition-colors"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" />
                +12%
              </div>
            </div>
            <h3 className="text-neutral-400 text-sm font-medium">{stat.label}</h3>
            <p className="text-2xl font-display font-bold mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-display font-bold text-xl">Monthly Performance (Sales vs Orders)</h3>
            <select className="bg-brand-dark border border-brand-border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-brand-orange">
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="name" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <YAxis yAxisId="right" orientation="right" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#141414', border: '1px solid #262626', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar yAxisId="left" dataKey="sales" fill="#F27D26" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 4 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card">
          <h3 className="font-display font-bold text-xl mb-6">Top Selling Items</h3>
          <div className="space-y-6">
            {[
              { name: 'Paneer Tikka Pizza', sales: 145, price: '₹349', trend: '+15%' },
              { name: 'Chicken Biryani', sales: 128, price: '₹299', trend: '+8%' },
              { name: 'Butter Naan', sales: 95, price: '₹45', trend: '+22%' },
              { name: 'Cold Coffee', sales: 84, price: '₹120', trend: '-2%' },
            ].map((item, i) => (
              <div key={item.name} className="flex items-center gap-4">
                <div className="w-12 h-12 bg-brand-dark rounded-xl flex items-center justify-center text-brand-orange font-bold">
                  #{i + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{item.name}</h4>
                  <p className="text-xs text-neutral-500">{item.sales} orders • {item.price}</p>
                </div>
                <div className={`text-xs font-bold ${item.trend.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>
                  {item.trend}
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 rounded-xl border border-brand-border text-sm font-semibold hover:bg-neutral-800 transition-colors">
            View Full Report
          </button>
        </div>
      </div>
    </div>
  );
}
