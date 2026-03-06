import React from 'react';
import { ChefHat, ShoppingBag, Lock } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onSelectMode: (mode: 'ADMIN' | 'CUSTOMER') => void;
}

export default function LandingPage({ onSelectMode }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute inset-0 bg-mesh-gradient" />

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16 relative z-10"
      >
        <div className="w-20 h-20 bg-brand-orange rounded-3xl flex items-center justify-center shadow-2xl shadow-orange-500/20 mx-auto mb-6">
          <ChefHat className="text-white w-10 h-10" />
        </div>
        <h1 className="text-5xl font-display font-bold mb-4 tracking-tight">SmartServe <span className="text-brand-orange">Ultra</span></h1>
        <p className="text-neutral-500 text-lg max-w-md mx-auto">The ultimate restaurant management and online ordering solution.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl relative z-10">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectMode('ADMIN')}
          className="glass-card group flex flex-col items-center text-center p-10 hover:border-brand-orange transition-all"
        >
          <div className="w-16 h-16 bg-brand-border rounded-2xl flex items-center justify-center mb-6 group-hover:bg-brand-orange/10 transition-colors">
            <Lock className="w-8 h-8 text-neutral-400 group-hover:text-brand-orange transition-colors" />
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">Management Login</h2>
          <p className="text-neutral-500 text-sm">Access dashboard, POS, inventory, and analytics.</p>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectMode('CUSTOMER')}
          className="glass-card group flex flex-col items-center text-center p-10 border-brand-orange/30 hover:border-brand-orange transition-all"
        >
          <div className="w-16 h-16 bg-brand-orange/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-brand-orange transition-colors">
            <ShoppingBag className="w-8 h-8 text-brand-orange group-hover:text-white transition-colors" />
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">Order Online</h2>
          <p className="text-neutral-500 text-sm">Browse our menu and get delicious food delivered.</p>
        </motion.button>
      </div>

      <div className="mt-20 text-neutral-600 text-xs uppercase tracking-[0.2em] font-bold">
        Powered by SmartServe Pro Systems
      </div>
    </div>
  );
}
