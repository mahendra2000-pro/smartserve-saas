import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, AlertCircle, Timer, Loader2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc } from 'firebase/firestore';

interface KDSProps {
  restaurantId: string;
}

export default function KDS({ restaurantId }: KDSProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'orders'),
      where('restaurant_id', '==', restaurantId),
      where('status', 'in', ['PENDING', 'RECEIVED', 'PREPARING', 'READY']),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      })) as Order[];
      setOrders(ordersData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching KDS orders:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId]);

  const updateStatus = async (id: string, newStatus: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', id), {
        status: newStatus
      });
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update status.");
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'PENDING': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'PREPARING': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'READY': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-neutral-500 bg-neutral-500/10 border-neutral-500/20';
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-display font-bold">Kitchen Display</h2>
          <p className="text-neutral-500">Live order tracking and management.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-card py-2 px-4 flex items-center gap-3">
            <Timer className="w-5 h-5 text-brand-orange" />
            <div>
              <p className="text-[10px] text-neutral-500 uppercase font-bold">Avg Prep Time</p>
              <p className="font-bold">18 mins</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
        {isLoading ? (
          <div className="col-span-full p-12 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading kitchen orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="col-span-full p-12 flex flex-col items-center justify-center text-neutral-500 glass-card border-dashed">
            <ShoppingBag className="w-12 h-12 mb-4 opacity-20" />
            <p>No active orders in the kitchen</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {orders.map((order) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={order.id}
                className="glass-card flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{order.orderNumber}</h3>
                    <div className="flex items-center gap-2 text-xs text-neutral-500 mt-1">
                      <Clock className="w-3 h-3" />
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      <span className="px-1.5 py-0.5 bg-neutral-800 rounded text-[10px] uppercase font-bold">
                        {order.type.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                    {order.status}
                  </div>
                </div>

                {order.tableNumber && (
                  <div className="mb-4 px-3 py-2 bg-brand-orange/10 border border-brand-orange/20 rounded-lg text-brand-orange text-sm font-bold">
                    Table: {order.tableNumber}
                  </div>
                )}

                <div className="flex-1 space-y-3 mb-6">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start gap-4">
                      <div className="flex gap-3">
                        <span className="font-bold text-brand-orange">{item.quantity}x</span>
                        <span className="font-medium text-sm">{item.name}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-brand-border">
                  {(order.status === 'PENDING' || order.status === 'RECEIVED') && (
                    <button 
                      onClick={() => updateStatus(order.id, 'PREPARING')}
                      className="col-span-2 btn-primary flex items-center justify-center gap-2"
                    >
                      <ChefHat className="w-4 h-4" /> Start Preparing
                    </button>
                  )}
                  {order.status === 'PREPARING' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'READY')}
                      className="col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Mark Ready
                    </button>
                  )}
                  {order.status === 'READY' && (
                    <button 
                      onClick={() => updateStatus(order.id, 'SERVED')}
                      className="col-span-2 btn-secondary flex items-center justify-center gap-2"
                    >
                      <Utensils className="w-4 h-4" /> Served
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function ChefHat(props: any) {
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
      <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
      <line x1="6" x2="18" y1="17" y2="17" />
    </svg>
  );
}

function Utensils(props: any) {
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
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );
}
