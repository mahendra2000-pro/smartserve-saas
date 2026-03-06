import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import KDS from './components/KDS';
import Orders from './components/Orders';
import Inventory from './components/Inventory';
import Expenses from './components/Expenses';
import Customers from './components/Customers';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import CustomerOrdering from './components/CustomerOrdering';
import OnlineOrderManagement from './components/OnlineOrderManagement';
import MenuManagement from './components/MenuManagement';
import Reports from './components/Reports';
import SuperAdmin from './components/SuperAdmin';
import UserManagement from './components/UserManagement';
import UserGuide from './components/UserGuide';
import { User as UserType } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Search, 
  User, 
  ChevronDown,
  Menu as MenuIcon,
  X
} from 'lucide-react';

import AISmartAssistant from './components/AISmartAssistant';

type AppMode = 'LANDING' | 'LOGIN' | 'ADMIN_PANEL' | 'CUSTOMER_ORDERING';

export default function App() {
  const [mode, setMode] = useState<AppMode>('LANDING');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<UserType | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [subscriptionError, setSubscriptionError] = useState<string | null>(null);

  const handleLogin = (email: string, role: string, restaurant_id: string | null) => {
    // Mock subscription check
    if (role !== 'SUPER_ADMIN' && restaurant_id === 'rest_003') {
      setSubscriptionError('Subscription expired. Please contact support.');
      return;
    }

    setSubscriptionError(null);
    // Create a more complete user object to satisfy component requirements
    const userData = { 
      id: Math.random().toString(36).substr(2, 9),
      email, 
      role: role as any, 
      restaurant_id,
      full_name: email.split('@')[0],
      account_status: 'active' as const,
      created_at: new Date()
    };
    setUser(userData);
    
    if (role === 'SUPER_ADMIN') {
      setActiveTab('super-admin');
    } else {
      setActiveTab('dashboard');
    }
    setMode('ADMIN_PANEL');
  };

  const handleLogout = () => {
    setUser(null);
    setMode('LANDING');
  };

  const renderAdminContent = () => {
    switch (activeTab) {
      case 'super-admin': return <SuperAdmin />;
      case 'dashboard': return <Dashboard />;
      case 'pos': return <POS restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'kds': return <KDS restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'orders': return <Orders restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'inventory': return <Inventory restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'expenses': return <Expenses restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'customers': return <Customers restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'analytics': return <Analytics restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'online-mgmt': return <OnlineOrderManagement restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'menu-mgmt': return <MenuManagement restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'reports': return <Reports restaurantId={user?.restaurant_id || 'rest_001'} />;
      case 'users': return user ? <UserManagement currentUser={user} /> : null;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  if (mode === 'LANDING') {
    return <LandingPage onSelectMode={(m) => setMode(m === 'ADMIN' ? 'LOGIN' : 'CUSTOMER_ORDERING')} />;
  }

  if (mode === 'LOGIN') {
    return (
      <>
        <LoginPage onLogin={handleLogin} onBack={() => setMode('LANDING')} />
        {subscriptionError && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card max-w-md text-center space-y-6"
            >
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                <X className="w-10 h-10 text-red-500" />
              </div>
              <div>
                <h3 className="text-2xl font-display font-bold text-white">Access Blocked</h3>
                <p className="text-neutral-400 mt-2">{subscriptionError}</p>
              </div>
              <button 
                onClick={() => setSubscriptionError(null)}
                className="w-full btn-primary"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </>
    );
  }

  if (mode === 'CUSTOMER_ORDERING') {
    return <CustomerOrdering onBack={() => setMode('LANDING')} />;
  }

  return (
    <div className="flex min-h-screen bg-brand-dark text-white selection:bg-brand-orange selection:text-white relative overflow-hidden">
      {/* Global Background Elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-mesh-gradient pointer-events-none" />

      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -256 }}
            animate={{ x: 0 }}
            exit={{ x: -256 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="fixed lg:relative z-50"
          >
            <Sidebar 
              activeTab={activeTab} 
              setActiveTab={setActiveTab} 
              role={user?.role || 'ADMIN'} 
              onLogout={handleLogout}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b border-brand-border bg-brand-surface/50 backdrop-blur-xl sticky top-0 z-40 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-neutral-800 rounded-lg transition-colors lg:hidden"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm font-medium text-neutral-400">
              <span>SmartServe</span>
              <span className="text-neutral-600">/</span>
              <span className="text-white capitalize">{activeTab.replace('-', ' ')}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-brand-dark border border-brand-border rounded-xl px-3 py-1.5">
              <Search className="w-4 h-4 text-neutral-500" />
              <input 
                type="text" 
                placeholder="Global search..." 
                className="bg-transparent border-none outline-none text-xs w-32 focus:w-48 transition-all"
              />
            </div>

            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-neutral-800 rounded-xl transition-colors relative">
                <Bell className="w-5 h-5 text-neutral-400" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-brand-orange rounded-full border-2 border-brand-surface" />
              </button>
              
              <div className="h-8 w-[1px] bg-brand-border mx-2" />

              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 pl-2 pr-1 py-1 hover:bg-neutral-800 rounded-xl transition-colors group"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold leading-none">{user?.email.split('@')[0] || 'Admin'}</p>
                  <p className="text-[10px] text-neutral-500 font-semibold uppercase tracking-wider mt-1">{user?.role || 'ADMIN'}</p>
                </div>
                <div className="w-8 h-8 bg-brand-orange rounded-lg flex items-center justify-center font-bold text-sm">
                  {user?.email.charAt(0).toUpperCase() || 'A'}
                </div>
                <ChevronDown className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 lg:p-10 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderAdminContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <AISmartAssistant />
      <UserGuide role={user?.role || 'ADMIN'} />
    </div>
  );
}
