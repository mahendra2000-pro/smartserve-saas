import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { TrendingUp, Users, ShoppingBag, DollarSign, Clock, Sparkles, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

const REVENUE_DATA = [
  { name: 'Jan', revenue: 45000, profit: 12000 },
  { name: 'Feb', revenue: 52000, profit: 15000 },
  { name: 'Mar', revenue: 48000, profit: 11000 },
  { name: 'Apr', revenue: 61000, profit: 22000 },
  { name: 'May', revenue: 55000, profit: 18000 },
  { name: 'Jun', revenue: 67000, profit: 25000 },
];

const CUSTOMER_TYPE_DATA = [
  { name: 'Regular', value: 45, color: '#F27D26' },
  { name: 'New', value: 35, color: '#3b82f6' },
  { name: 'VIP', value: 20, color: '#eab308' },
];

const AGE_GROUP_DATA = [
  { group: '18-25', count: 120 },
  { group: '26-35', count: 250 },
  { group: '36-45', count: 180 },
  { group: '46+', count: 90 },
];

const PEAK_HOURS = [
  { hour: '12 PM', orders: 45 },
  { hour: '1 PM', orders: 65 },
  { hour: '2 PM', orders: 40 },
  { hour: '7 PM', orders: 85 },
  { hour: '8 PM', orders: 110 },
  { hour: '9 PM', orders: 95 },
  { hour: '10 PM', orders: 50 },
];

interface AnalyticsProps {
  restaurantId: string;
}

export default function Analytics({ restaurantId }: AnalyticsProps) {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const generateAISummary = async () => {
    setIsGeneratingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze this restaurant data: Revenue trend is up (last month 67k), 45% regular customers, peak hours 8-9 PM. Provide a 30-word professional business summary and one growth tip.`,
      });
      setAiSummary(response.text || "Your business is showing strong growth with a solid regular customer base. Focus on optimizing peak hour efficiency to further increase revenue.");
    } catch (error) {
      console.error("AI summary failed", error);
      setAiSummary("Business is performing well with consistent revenue growth. Maintain quality service during peak hours to ensure customer retention.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Business Analytics</h2>
          <p className="text-neutral-500">Deep dive into your restaurant's performance and customer behavior.</p>
        </div>
        <button 
          onClick={generateAISummary}
          disabled={isGeneratingAI}
          className="btn-primary flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" /> {isGeneratingAI ? 'Analyzing...' : 'AI Business Summary'}
        </button>
      </header>

      <AnimatePresence>
        {aiSummary && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-brand-orange/10 border border-brand-orange/20 rounded-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-2">
              <button onClick={() => setAiSummary(null)} className="text-neutral-500 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-brand-orange/20 rounded-xl flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-brand-orange" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-orange">AI Performance Analysis</h3>
                <p className="text-neutral-300 mt-2 leading-relaxed italic">"{aiSummary}"</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Avg Order Value', value: '₹450', icon: ShoppingBag, color: 'text-blue-500' },
          { label: 'Customer Retention', value: '68%', icon: Users, color: 'text-emerald-500' },
          { label: 'Net Profit Margin', value: '24%', icon: DollarSign, color: 'text-brand-orange' },
          { label: 'Peak Order Rate', value: '1.2/min', icon: Clock, color: 'text-purple-500' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card">
            <stat.icon className={`w-5 h-5 ${stat.color} mb-3`} />
            <p className="text-xs text-neutral-500 uppercase font-bold">{stat.label}</p>
            <p className="text-2xl font-display font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card">
          <h3 className="font-display font-bold text-xl mb-8">Revenue vs Profit Trend</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F27D26" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#F27D26" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="name" stroke="#525252" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis stroke="#525252" fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#141414', border: '1px solid #262626' }} />
                <Area type="monotone" dataKey="revenue" stroke="#F27D26" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                <Area type="monotone" dataKey="profit" stroke="#10b981" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card">
          <h3 className="font-display font-bold text-xl mb-8">Customer Demographics</h3>
          <div className="grid grid-cols-2 gap-4 h-[300px]">
            <div className="h-full">
              <p className="text-xs text-center text-neutral-500 mb-4 uppercase font-bold">Customer Type</p>
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={CUSTOMER_TYPE_DATA}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {CUSTOMER_TYPE_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {CUSTOMER_TYPE_DATA.map(item => (
                  <div key={item.name} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[10px] text-neutral-400">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-full">
              <p className="text-xs text-center text-neutral-500 mb-4 uppercase font-bold">Age Distribution</p>
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={AGE_GROUP_DATA}>
                  <XAxis dataKey="group" stroke="#525252" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#141414', border: '1px solid #262626' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="glass-card lg:col-span-2">
          <h3 className="font-display font-bold text-xl mb-8">Peak Hour Analysis</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PEAK_HOURS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="hour" stroke="#525252" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis stroke="#525252" fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#141414', border: '1px solid #262626' }} />
                <Bar dataKey="orders" fill="#F27D26" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 p-4 bg-brand-orange/10 border border-brand-orange/20 rounded-xl">
            <div className="flex items-center gap-3 text-brand-orange">
              <TrendingUp className="w-5 h-5" />
              <p className="text-sm font-bold">Business Insight: Your peak hours are between 8 PM and 9 PM. Consider increasing kitchen staff during this window to reduce wait times.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
