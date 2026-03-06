import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, MoreVertical, Download, Truck, MapPin, User, Loader2, ShoppingBag, CheckCircle2, XCircle, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { Order, OrderStatus } from '../types';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc } from 'firebase/firestore';
import { jsPDF } from 'jspdf';

const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: 'text-blue-500 border-blue-500/20 bg-blue-500/10',
  RECEIVED: 'text-indigo-500 border-indigo-500/20 bg-indigo-500/10',
  PREPARING: 'text-orange-500 border-orange-500/20 bg-orange-500/10',
  READY_FOR_DISPATCH: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10',
  READY: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10',
  OUT_FOR_DELIVERY: 'text-purple-500 border-purple-500/20 bg-purple-500/10',
  DELIVERED: 'text-emerald-600 border-emerald-600/20 bg-emerald-600/10',
  SERVED: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10',
  CANCELLED: 'text-red-500 border-red-500/20 bg-red-500/10',
};

interface OrdersProps {
  restaurantId: string;
}

export default function Orders({ restaurantId }: OrdersProps) {
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus | ''>('');

  useEffect(() => {
    const q = query(
      collection(db, 'orders'),
      where('restaurant_id', '==', restaurantId),
      orderBy('createdAt', 'desc')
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
      console.error("Error fetching orders:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId]);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.customerName?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleUpdateStatus = async (statusOverride?: OrderStatus) => {
    const statusToSet = statusOverride || newStatus;
    if (!selectedOrder || !statusToSet) return;
    
    setUpdatingStatus(selectedOrder.id);
    try {
      await updateDoc(doc(db, 'orders', selectedOrder.id), {
        status: statusToSet
      });
      setNewStatus('');
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status.");
    } finally {
      setUpdatingStatus(null);
    }
  };

  const generateBill = (order: Order) => {
    const doc = new jsPDF({
      unit: 'mm',
      format: [80, 150]
    });

    doc.setFontSize(12);
    doc.text('SMARTSERVE ULTRA', 40, 10, { align: 'center' });
    doc.setFontSize(8);
    doc.text('Tax Invoice', 40, 15, { align: 'center' });
    doc.text(`Order: ${order.orderNumber}`, 5, 25);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 5, 30);
    doc.text(`Type: ${order.type}`, 5, 35);
    doc.text('------------------------------------------', 5, 40);

    let y = 45;
    order.items.forEach(item => {
      doc.text(`${item.name}`, 5, y);
      doc.text(`${item.quantity} x ${item.price}`, 50, y);
      doc.text(`${(item.quantity * item.price).toFixed(2)}`, 75, y, { align: 'right' });
      y += 5;
    });

    doc.text('------------------------------------------', 5, y + 2);
    y += 7;
    doc.text(`Subtotal:`, 5, y);
    doc.text(`${order.subtotal.toFixed(2)}`, 75, y, { align: 'right' });
    y += 5;
    doc.text(`GST:`, 5, y);
    doc.text(`${order.gst.toFixed(2)}`, 75, y, { align: 'right' });
    y += 5;
    doc.text(`Total:`, 5, y);
    doc.setFontSize(10);
    doc.text(`${order.total.toFixed(2)}`, 75, y, { align: 'right' });

    doc.setFontSize(8);
    doc.text('Thank you for ordering!', 40, y + 15, { align: 'center' });
    
    doc.save(`bill_${order.orderNumber}.pdf`);
  };

  const exportCSV = () => {
    const headers = ['Order ID', 'Date', 'Customer', 'Type', 'Amount', 'Status'];
    const rows = filteredOrders.map(o => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleDateString(),
      o.customerName || 'Guest',
      o.type,
      o.total,
      o.status
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `orders_${restaurantId}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Orders</h2>
          <p className="text-neutral-500">Manage and track all restaurant orders.</p>
        </div>
        <button 
          onClick={exportCSV}
          className="btn-primary flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </header>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
          />
        </div>
        <button className="bg-brand-surface border border-brand-border rounded-xl px-4 py-3 flex items-center gap-2 hover:bg-neutral-800 transition-colors">
          <Filter className="w-5 h-5 text-neutral-500" />
          <span>Filters</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 glass-card overflow-hidden !p-0">
          {isLoading ? (
            <div className="p-12 flex flex-col items-center justify-center text-neutral-500">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p>Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-neutral-500">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-dark/50">
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Order ID</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Customer</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Type</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Amount</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Status</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {filteredOrders.map((order) => (
                    <tr 
                      key={order.id} 
                      onClick={() => setSelectedOrder(order)}
                      className={`hover:bg-neutral-800/50 transition-colors cursor-pointer ${selectedOrder?.id === order.id ? 'bg-brand-orange/5' : ''}`}
                    >
                      <td className="p-4 font-medium">{order.orderNumber}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-semibold">{order.customerName || 'Guest'}</span>
                          <span className="text-[10px] text-neutral-500 uppercase">{order.customerType || 'NEW'} • Age: {order.customerAge || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-[10px] font-bold uppercase px-2 py-1 bg-neutral-800 rounded-full border border-brand-border">
                          {order.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-brand-orange">₹{order.total.toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${STATUS_COLORS[order.status]}`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button className="p-2 hover:bg-neutral-700 rounded-lg transition-colors">
                          <Eye className="w-4 h-4 text-neutral-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Order Details Panel */}
        <div className="space-y-6">
          {selectedOrder ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card space-y-6 sticky top-6"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-display font-bold text-xl">{selectedOrder.orderNumber}</h3>
                  <p className="text-xs text-neutral-500">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
                <button className="p-2 hover:bg-brand-surface rounded-lg">
                  <MoreVertical className="w-5 h-5 text-neutral-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-brand-dark rounded-xl border border-brand-border">
                  <User className="w-5 h-5 text-brand-orange" />
                  <div>
                    <p className="text-sm font-bold">{selectedOrder.customerName}</p>
                    <p className="text-xs text-neutral-500">{selectedOrder.customerType} Customer</p>
                  </div>
                </div>

                {selectedOrder.deliveryDetails && (
                  <div className="space-y-3 p-3 bg-brand-dark rounded-xl border border-brand-border">
                    <div className="flex items-center gap-2 text-brand-orange">
                      <Truck className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Delivery Details</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <MapPin className="w-4 h-4 text-neutral-500 shrink-0" />
                        <p className="text-xs text-neutral-400">{selectedOrder.deliveryDetails.address}</p>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-brand-border/50">
                        <div>
                          <p className="text-[10px] text-neutral-500 uppercase">Delivery Boy</p>
                          <p className="text-xs font-bold">{selectedOrder.deliveryDetails.deliveryPersonName}</p>
                        </div>
                        <button className="text-[10px] font-bold text-brand-orange">TRACK LIVE</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Order Items</h4>
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-neutral-400">{item.quantity}x {item.name}</span>
                    <span className="font-bold">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-brand-border space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Subtotal</span>
                  <span>₹{selectedOrder.subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">GST</span>
                  <span>₹{selectedOrder.gst}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-brand-orange pt-2">
                  <span>Total</span>
                  <span>₹{selectedOrder.total}</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {selectedOrder.status === 'PENDING' && (
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleUpdateStatus('RECEIVED')}
                      className="flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 py-2 rounded-lg font-bold text-xs hover:bg-emerald-500/20 transition-all"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Accept
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus('CANCELLED')}
                      className="flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/20 text-red-500 py-2 rounded-lg font-bold text-xs hover:bg-red-500/20 transition-all"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                )}

                <button 
                  onClick={() => generateBill(selectedOrder)}
                  className="w-full flex items-center justify-center gap-2 bg-brand-orange/10 border border-brand-orange/20 text-brand-orange py-2 rounded-lg font-bold text-xs hover:bg-brand-orange/20 transition-all"
                >
                  <FileText className="w-4 h-4" /> Generate Bill
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <select 
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                    className="bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-xs outline-none focus:border-brand-orange"
                  >
                    <option value="">Update Status</option>
                    <option value="RECEIVED">RECEIVED</option>
                    <option value="PREPARING">PREPARING</option>
                    <option value="READY">READY</option>
                    <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                  <button 
                    onClick={() => handleUpdateStatus()}
                    disabled={!newStatus || !!updatingStatus}
                    className="btn-primary py-2 text-xs disabled:opacity-50 flex items-center justify-center"
                  >
                    {updatingStatus === selectedOrder.id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Update'}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="glass-card h-full flex flex-col items-center justify-center text-neutral-500 opacity-50 border-dashed">
              <Eye className="w-12 h-12 mb-4" />
              <p>Select an order to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
