import React, { useState } from 'react';
import { 
  ShoppingBag, 
  ToggleLeft, 
  ToggleRight, 
  Settings, 
  Truck, 
  Package, 
  Percent,
  Save,
  Plus,
  Trash2,
  User,
  Phone,
  Car
} from 'lucide-react';
import { motion } from 'motion/react';
import { RestaurantConfig } from '../types';

interface OnlineOrderManagementProps {
  restaurantId: string;
}

export default function OnlineOrderManagement({ restaurantId }: OnlineOrderManagementProps) {
  const [config, setConfig] = useState<RestaurantConfig>({
    onlineOrderingEnabled: true,
    deliveryCharge: 40,
    packingCharge: 20,
    taxRate: 5
  });

  const [deliveryStaff, setDeliveryStaff] = useState([
    { id: '1', name: 'Rahul Kumar', phone: '9876543210', vehicle: 'Activa - DL 1S 1234', status: 'Available' },
    { id: '2', name: 'Suresh Singh', phone: '9876543211', vehicle: 'Pulsar - DL 2S 5678', status: 'On Delivery' },
  ]);

  const toggleOnlineOrdering = () => {
    setConfig(prev => ({ ...prev, onlineOrderingEnabled: !prev.onlineOrderingEnabled }));
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Online Order Management</h2>
          <p className="text-neutral-500">Configure your online store, pricing, and delivery.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Controls */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${config.onlineOrderingEnabled ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                  <ShoppingBag className={`w-6 h-6 ${config.onlineOrderingEnabled ? 'text-emerald-500' : 'text-red-500'}`} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl">Online Store Status</h3>
                  <p className="text-sm text-neutral-500">
                    {config.onlineOrderingEnabled ? 'Your store is currently accepting online orders.' : 'Online ordering is disabled for customers.'}
                  </p>
                </div>
              </div>
              <button onClick={toggleOnlineOrdering} className="transition-all active:scale-90">
                {config.onlineOrderingEnabled ? (
                  <ToggleRight className="w-12 h-12 text-emerald-500" />
                ) : (
                  <ToggleLeft className="w-12 h-12 text-neutral-600" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-brand-border">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-2">
                  <Truck className="w-3 h-3" /> Delivery Charge
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">₹</span>
                  <input 
                    type="number" 
                    value={config.deliveryCharge}
                    onChange={(e) => setConfig(prev => ({ ...prev, deliveryCharge: Number(e.target.value) }))}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl pl-8 pr-4 py-3 outline-none focus:border-brand-orange"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-2">
                  <Package className="w-3 h-3" /> Packing Charge
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">₹</span>
                  <input 
                    type="number" 
                    value={config.packingCharge}
                    onChange={(e) => setConfig(prev => ({ ...prev, packingCharge: Number(e.target.value) }))}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl pl-8 pr-4 py-3 outline-none focus:border-brand-orange"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-2">
                  <Percent className="w-3 h-3" /> Tax Rate (GST)
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500">%</span>
                  <input 
                    type="number" 
                    value={config.taxRate}
                    onChange={(e) => setConfig(prev => ({ ...prev, taxRate: Number(e.target.value) }))}
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-display font-bold text-xl">Delivery Personnel</h3>
              <button className="btn-secondary py-2 px-4 text-xs flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Rider
              </button>
            </div>
            <div className="space-y-4">
              {deliveryStaff.map(staff => (
                <div key={staff.id} className="flex items-center justify-between p-4 bg-brand-dark rounded-xl border border-brand-border group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-brand-surface rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-neutral-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{staff.name}</h4>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                          <Phone className="w-2 h-2" /> {staff.phone}
                        </span>
                        <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                          <Car className="w-2 h-2" /> {staff.vehicle}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${
                      staff.status === 'Available' ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10' : 'text-orange-500 border-orange-500/20 bg-orange-500/10'
                    }`}>
                      {staff.status}
                    </span>
                    <button className="p-2 text-neutral-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <div className="glass-card bg-brand-orange/5 border-brand-orange/20">
            <h4 className="text-xs font-bold text-brand-orange uppercase tracking-widest mb-4">Online Pricing Logic</h4>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-400">Base Price</span>
                <span className="font-bold">Online Menu Price</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Add-ons</span>
                <span className="font-bold">+ Delivery + Packing</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Taxes</span>
                <span className="font-bold">+ {config.taxRate}% GST</span>
              </div>
              <div className="pt-4 border-t border-brand-border flex justify-between text-lg font-display font-bold">
                <span>Final Total</span>
                <span className="text-brand-orange">Calculated</span>
              </div>
            </div>
          </div>

          <div className="glass-card">
            <h4 className="font-display font-bold mb-4">Pricing Strategy</h4>
            <p className="text-sm text-neutral-500 mb-6">You can set different prices for Dine-In and Online orders in the Menu Management section.</p>
            <div className="p-4 bg-brand-dark rounded-xl border border-brand-border">
              <div className="flex items-center gap-3 text-emerald-500 mb-2">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-bold uppercase">Pro Tip</span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">Most cloud kitchens set online prices 10-15% higher to cover platform commissions and packaging costs.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrendingUp(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
