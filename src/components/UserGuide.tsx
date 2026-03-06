import React from 'react';
import { HelpCircle, X, ChevronRight, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface UserGuideProps {
  role: string;
}

export default function UserGuide({ role }: UserGuideProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const guides = {
    ADMIN: [
      { title: 'Dashboard', desc: 'View real-time sales, order trends, and top items.' },
      { title: 'POS Billing', desc: 'Create bills for Dine-in, Online, Swiggy, or Zomato orders.' },
      { title: 'Online Management', desc: 'Toggle online ordering and set delivery charges.' },
      { title: 'Menu Management', desc: 'Add, update, or delete dishes with separate pricing.' },
      { title: 'Analytics', desc: 'Deep dive into business performance and demographics.' },
    ],
    CASHIER: [
      { title: 'POS Billing', desc: 'Quickly generate bills and collect customer details.' },
      { title: 'Orders', desc: 'Track and manage all active and past orders.' },
      { title: 'Customers', desc: 'Manage loyalty points and customer profiles.' },
    ],
    KITCHEN: [
      { title: 'KDS', desc: 'Live view of orders to be prepared with timers.' },
    ]
  };

  const currentGuides = guides[role as keyof typeof guides] || [];

  return (
    <div className="fixed bottom-6 right-24 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-card w-80 mb-4 p-6 shadow-2xl border-brand-orange/30"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <Info className="w-5 h-5 text-brand-orange" />
                {role} Guide
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-neutral-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              {currentGuides.map((guide, i) => (
                <div key={i} className="group cursor-help">
                  <h4 className="text-sm font-bold text-brand-orange flex items-center gap-2">
                    <ChevronRight className="w-3 h-3" />
                    {guide.title}
                  </h4>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{guide.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-brand-orange rounded-full flex items-center justify-center text-white shadow-xl shadow-orange-500/40 hover:scale-110 transition-transform active:scale-95"
      >
        <HelpCircle className="w-7 h-7" />
      </button>
    </div>
  );
}
