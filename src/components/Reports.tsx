import React from 'react';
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
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Download, Calendar, Filter, TrendingUp, DollarSign, ShoppingBag, Globe, Utensils } from 'lucide-react';

const SALES_BY_TYPE = [
  { name: 'Dine-In', value: 45000, color: '#F27D26' },
  { name: 'Online Store', value: 28000, color: '#10b981' },
  { name: 'Swiggy', value: 15000, color: '#f97316' },
  { name: 'Zomato', value: 12000, color: '#ef4444' },
];

const DAILY_SALES = [
  { day: 'Mon', sales: 12000 },
  { day: 'Tue', sales: 15000 },
  { day: 'Wed', sales: 13000 },
  { day: 'Thu', sales: 18000 },
  { day: 'Fri', sales: 25000 },
  { day: 'Sat', sales: 32000 },
  { day: 'Sun', sales: 28000 },
];

interface ReportsProps {
  restaurantId: string;
}

export default function Reports({ restaurantId }: ReportsProps) {
  return (
    <div className="space-y-8 pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Sales Reports</h2>
          <p className="text-neutral-500">Comprehensive analysis of your restaurant performance.</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-brand-surface border border-brand-border rounded-xl px-4 py-2 flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-neutral-500" />
            <span>Last 7 Days</span>
          </button>
          <button className="btn-primary flex items-center gap-2">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: '₹1,15,000', icon: DollarSign, trend: '+12.5%' },
          { label: 'Online Sales', value: '₹55,000', icon: Globe, trend: '+18.2%' },
          { label: 'Dine-In Sales', value: '₹45,000', icon: Utensils, trend: '+5.4%' },
          { label: 'Delivery Charges', value: '₹8,500', icon: ShoppingBag, trend: '+15.0%' },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-brand-orange/10 rounded-lg">
                <stat.icon className="w-5 h-5 text-brand-orange" />
              </div>
              <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                {stat.trend}
              </span>
            </div>
            <p className="text-neutral-500 text-sm mb-1">{stat.label}</p>
            <h3 className="text-2xl font-display font-bold">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales by Channel */}
        <div className="glass-card">
          <h3 className="font-display font-bold text-xl mb-6">Sales by Channel</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={SALES_BY_TYPE}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {SALES_BY_TYPE.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#141414', border: '1px solid #262626', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {SALES_BY_TYPE.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-neutral-400">{item.name}</span>
                <span className="text-xs font-bold ml-auto">₹{item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Performance */}
        <div className="glass-card">
          <h3 className="font-display font-bold text-xl mb-6">Daily Performance</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DAILY_SALES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  stroke="#525252" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#525252" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₹${value/1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: '#262626' }}
                  contentStyle={{ backgroundColor: '#141414', border: '1px solid #262626', borderRadius: '12px' }}
                  itemStyle={{ color: '#F27D26' }}
                />
                <Bar dataKey="sales" fill="#F27D26" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Transaction Table */}
      <div className="glass-card overflow-hidden !p-0">
        <div className="p-6 border-b border-brand-border flex justify-between items-center">
          <h3 className="font-display font-bold text-xl">Recent Transactions</h3>
          <button className="text-brand-orange text-sm font-bold hover:underline">View All</button>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-brand-dark/50 border-b border-brand-border">
              <th className="p-4 text-xs font-bold uppercase text-neutral-500">Order ID</th>
              <th className="p-4 text-xs font-bold uppercase text-neutral-500">Channel</th>
              <th className="p-4 text-xs font-bold uppercase text-neutral-500">Amount</th>
              <th className="p-4 text-xs font-bold uppercase text-neutral-500">Packing</th>
              <th className="p-4 text-xs font-bold uppercase text-neutral-500">Delivery</th>
              <th className="p-4 text-xs font-bold uppercase text-neutral-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {[
              { id: 'ORD-101', channel: 'Online', amount: 1250, packing: 40, delivery: 60, status: 'Completed' },
              { id: 'ORD-102', channel: 'Swiggy', amount: 850, packing: 20, delivery: 0, status: 'Completed' },
              { id: 'ORD-103', channel: 'Dine-In', amount: 2400, packing: 0, delivery: 0, status: 'Completed' },
              { id: 'ORD-104', channel: 'Zomato', amount: 1100, packing: 20, delivery: 0, status: 'Completed' },
            ].map((row) => (
              <tr key={row.id} className="hover:bg-neutral-800/50 transition-colors">
                <td className="p-4 font-medium">{row.id}</td>
                <td className="p-4 text-sm">{row.channel}</td>
                <td className="p-4 font-bold">₹{row.amount}</td>
                <td className="p-4 text-sm text-neutral-400">₹{row.packing}</td>
                <td className="p-4 text-sm text-neutral-400">₹{row.delivery}</td>
                <td className="p-4">
                  <span className="text-[10px] font-bold uppercase px-2 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full">
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
