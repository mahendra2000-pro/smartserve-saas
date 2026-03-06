import React, { useState } from 'react';
import { 
  Store, 
  Clock, 
  Percent, 
  Bell, 
  Shield, 
  Save, 
  Smartphone, 
  Mail, 
  MapPin,
  Gift,
  MessageSquare
} from 'lucide-react';
import { motion } from 'motion/react';
import { RestaurantConfig } from '../types';

const INITIAL_CONFIG: RestaurantConfig = {
  restaurant_id: 'rest_001',
  onlineOrderingEnabled: true,
  deliveryCharge: 40,
  packingCharge: 20,
  taxRate: 5,
  loyaltyOfferThreshold: 3,
  loyaltyOfferMinOrder: 500,
  loyaltyOfferDiscount: 150,
  loyaltyMessageTemplate: "Thank you for visiting us again! Since this is your {visit_count} visit this month and you ordered above ₹{min_order}, here is a special coupon for ₹{discount} off on your next meal: {coupon_code}. See you soon!"
};

export default function Settings() {
  const [config, setConfig] = useState<RestaurantConfig>(INITIAL_CONFIG);
  const [activeSection, setActiveSection] = useState<'profile' | 'business' | 'tax' | 'loyalty' | 'notifications'>('profile');

  const handleSave = () => {
    // In a real app, this would save to Firestore
    alert('Settings saved successfully!');
  };

  const sections = [
    { id: 'profile', label: 'Restaurant Profile', icon: Store },
    { id: 'business', label: 'Business Hours', icon: Clock },
    { id: 'tax', label: 'Tax & Charges', icon: Percent },
    { id: 'loyalty', label: 'Loyalty Program', icon: Gift },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Settings</h2>
          <p className="text-neutral-500">Configure your restaurant's global preferences and rules.</p>
        </div>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="lg:w-64 space-y-2">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                activeSection === section.id 
                  ? 'bg-brand-orange text-white shadow-lg shadow-orange-500/20' 
                  : 'text-neutral-500 hover:bg-neutral-800 hover:text-white'
              }`}
            >
              <section.icon className="w-4 h-4" />
              {section.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 glass-card min-h-[500px]">
          {activeSection === 'profile' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <h3 className="text-xl font-display font-bold mb-6">Restaurant Profile</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Restaurant Name</label>
                  <div className="relative">
                    <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
                    <input type="text" defaultValue="SmartServe Kitchen" className="w-full bg-brand-dark border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Contact Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
                    <input type="email" defaultValue="contact@smartserve.com" className="w-full bg-brand-dark border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Phone Number</label>
                  <div className="relative">
                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
                    <input type="tel" defaultValue="+91 98765 43210" className="w-full bg-brand-dark border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange" />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3 text-neutral-500 w-4 h-4" />
                    <textarea defaultValue="123 Foodie Street, Gourmet Plaza, Mumbai - 400001" className="w-full bg-brand-dark border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange h-24 resize-none" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'tax' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <h3 className="text-xl font-display font-bold mb-6">Tax & Service Charges</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">GST Rate (%)</label>
                  <input 
                    type="number" 
                    value={config.taxRate}
                    onChange={(e) => setConfig({ ...config, taxRate: Number(e.target.value) })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Delivery Charge (₹)</label>
                  <input 
                    type="number" 
                    value={config.deliveryCharge}
                    onChange={(e) => setConfig({ ...config, deliveryCharge: Number(e.target.value) })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Packing Charge (₹)</label>
                  <input 
                    type="number" 
                    value={config.packingCharge}
                    onChange={(e) => setConfig({ ...config, packingCharge: Number(e.target.value) })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange" 
                  />
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'loyalty' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <h3 className="text-xl font-display font-bold mb-6">Loyalty Program Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Visit Threshold</label>
                  <input 
                    type="number" 
                    value={config.loyaltyOfferThreshold}
                    onChange={(e) => setConfig({ ...config, loyaltyOfferThreshold: Number(e.target.value) })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange" 
                  />
                  <p className="text-[10px] text-neutral-500 italic">Min visits per month</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Min Order Value (₹)</label>
                  <input 
                    type="number" 
                    value={config.loyaltyOfferMinOrder}
                    onChange={(e) => setConfig({ ...config, loyaltyOfferMinOrder: Number(e.target.value) })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange" 
                  />
                  <p className="text-[10px] text-neutral-500 italic">To trigger the offer</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Discount Amount (₹)</label>
                  <input 
                    type="number" 
                    value={config.loyaltyOfferDiscount}
                    onChange={(e) => setConfig({ ...config, loyaltyOfferDiscount: Number(e.target.value) })}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange" 
                  />
                  <p className="text-[10px] text-neutral-500 italic">Coupon value</p>
                </div>
                <div className="space-y-2 md:col-span-3">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Loyalty Message Template</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-3 text-neutral-500 w-4 h-4" />
                    <textarea 
                      value={config.loyaltyMessageTemplate}
                      onChange={(e) => setConfig({ ...config, loyaltyMessageTemplate: e.target.value })}
                      className="w-full bg-brand-dark border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange h-32 resize-none text-sm" 
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {['{visit_count}', '{min_order}', '{discount}', '{coupon_code}'].map(tag => (
                      <span key={tag} className="text-[10px] bg-neutral-800 text-neutral-400 px-2 py-1 rounded border border-brand-border">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'notifications' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <h3 className="text-xl font-display font-bold mb-6">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { label: 'Order Confirmation SMS', desc: 'Send SMS to customers when order is received.' },
                  { label: 'Daily Business Report', desc: 'Email the daily summary to admin after closing.' },
                  { label: 'Low Stock Alerts', desc: 'Notify staff when inventory items are below threshold.' },
                  { label: 'Loyalty Offer Notifications', desc: 'Automatically send coupons to eligible customers.' },
                ].map((pref, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-brand-dark border border-brand-border rounded-xl">
                    <div>
                      <p className="font-bold text-sm">{pref.label}</p>
                      <p className="text-xs text-neutral-500">{pref.desc}</p>
                    </div>
                    <div className="w-12 h-6 bg-brand-orange/20 rounded-full relative cursor-pointer">
                      <div className="w-4 h-4 bg-brand-orange rounded-full absolute top-1 right-1" />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
