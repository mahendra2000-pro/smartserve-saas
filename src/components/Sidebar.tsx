import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  ChefHat, 
  Package, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut,
  Receipt,
  Wallet,
  Globe,
  Utensils,
  FileText,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  role: string;
  onLogout: () => void;
}

const menuItems = [
  { id: 'super-admin', label: 'Platform Management', icon: ShieldCheck, roles: ['SUPER_ADMIN'] },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
  { id: 'pos', label: 'POS Billing', icon: ShoppingCart, roles: ['ADMIN', 'BILLING'] },
  { id: 'kds', label: 'Kitchen', icon: ChefHat, roles: ['ADMIN', 'STAFF'] },
  { id: 'orders', label: 'Orders', icon: Receipt, roles: ['ADMIN', 'BILLING'] },
  { id: 'online-mgmt', label: 'Online Orders', icon: Globe, roles: ['ADMIN'] },
  { id: 'menu-mgmt', label: 'Menu Manager', icon: Utensils, roles: ['ADMIN'] },
  { id: 'inventory', label: 'Inventory', icon: Package, roles: ['ADMIN', 'STAFF'] },
  { id: 'expenses', label: 'Expenses', icon: Wallet, roles: ['ADMIN'] },
  { id: 'customers', label: 'Customers', icon: Users, roles: ['ADMIN', 'BILLING'] },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['ADMIN'] },
  { id: 'reports', label: 'Reports', icon: FileText, roles: ['ADMIN'] },
  { id: 'users', label: 'User Management', icon: Users, roles: ['ADMIN', 'SUPER_ADMIN'] },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['ADMIN'] },
];

export default function Sidebar({ activeTab, setActiveTab, role, onLogout }: SidebarProps) {
  return (
    <aside className="w-64 bg-brand-surface border-r border-brand-border flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-orange rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
            <ChefHat className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight">SmartServe</h1>
            <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-semibold">Ultra Pro</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto py-4">
        {menuItems.filter(item => item.roles.includes(role)).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
              activeTab === item.id 
                ? "bg-brand-orange text-white shadow-lg shadow-orange-500/20" 
                : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
            )}
          >
            <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-white" : "text-neutral-500 group-hover:text-white")} />
            <span className="font-medium">{item.label}</span>
            {activeTab === item.id && (
              <motion.div 
                layoutId="active-pill"
                className="ml-auto w-1.5 h-1.5 bg-white rounded-full"
              />
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-brand-border">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
