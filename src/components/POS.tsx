import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  User, 
  Hash,
  Download,
  Share2,
  MessageSquare,
  ShoppingCart,
  ShoppingBag,
  Mail,
  Globe,
  Truck,
  Utensils,
  Package,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem, OrderItem, OrderType, Order } from '../types';
import { jsPDF } from 'jspdf';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot } from 'firebase/firestore';

interface POSProps {
  restaurantId: string;
}

export default function POS({ restaurantId }: POSProps) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('DINE_IN');
  const [customerPhone, setCustomerPhone] = useState('+91 ');
  const [customerName, setCustomerName] = useState('');
  const [customerType, setCustomerType] = useState('NEW');
  const [customerAge, setCustomerAge] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [discount, setDiscount] = useState(0);
  const [isSendingSMS, setIsSendingSMS] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'menu'),
      where('restaurant_id', '==', restaurantId),
      where('isAvailable', '==', true)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const menuData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MenuItem[];
      setMenu(menuData);
      setIsLoadingMenu(false);
    }, (error) => {
      console.error("Error fetching menu:", error);
      setIsLoadingMenu(false);
    });

    return () => unsubscribe();
  }, [restaurantId]);

  const filteredMenu = useMemo(() => {
    return menu.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [menu, search, activeCategory]);

  const categories = useMemo(() => {
    const cats = ['All', ...new Set(menu.map(item => item.category))];
    return cats;
  }, [menu]);

  const addToCart = (item: MenuItem) => {
    const price = orderType === 'DINE_IN' ? item.dineInPrice : item.onlinePrice;
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) {
        return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItemId: item.id, name: item.name, price, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.menuItemId === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const gst = subtotal * 0.05;
  const deliveryCharge = orderType === 'ONLINE' ? 40 : 0;
  const packingCharge = (orderType === 'ONLINE' || orderType === 'SWIGGY' || orderType === 'ZOMATO') ? 20 : 0;
  const total = subtotal + gst + deliveryCharge + packingCharge - discount;

  const generateBill = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('SMARTSERVE ULTRA PRO', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Order Type: ${orderType}`, 105, 26, { align: 'center' });
    doc.line(20, 30, 190, 30);
    
    doc.text(`Bill No: #${Math.floor(Math.random() * 10000)}`, 20, 40);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 46);
    doc.text(`Customer: ${customerName || 'Guest'} (${customerPhone || 'N/A'})`, 20, 52);
    
    doc.line(20, 58, 190, 58);
    doc.text('Item', 20, 64);
    doc.text('Qty', 140, 64);
    doc.text('Price', 170, 64);
    doc.line(20, 66, 190, 66);

    let y = 74;
    cart.forEach(item => {
      doc.text(item.name, 20, y);
      doc.text(item.quantity.toString(), 140, y);
      doc.text(`₹${item.price * item.quantity}`, 170, y);
      y += 8;
    });

    doc.line(20, y, 190, y);
    y += 10;
    doc.text(`Subtotal: ₹${subtotal}`, 140, y);
    y += 6;
    doc.text(`GST (5%): ₹${gst.toFixed(2)}`, 140, y);
    if (deliveryCharge > 0) {
      y += 6;
      doc.text(`Delivery: ₹${deliveryCharge}`, 140, y);
    }
    if (packingCharge > 0) {
      y += 6;
      doc.text(`Packing: ₹${packingCharge}`, 140, y);
    }
    y += 6;
    doc.text(`Discount: ₹${discount}`, 140, y);
    y += 8;
    doc.setFontSize(14);
    doc.text(`Total: ₹${total.toFixed(2)}`, 140, y);
    
    doc.setFontSize(10);
    doc.text('Thank you for ordering!', 105, y + 20, { align: 'center' });
    doc.save(`bill-${Date.now()}.pdf`);
  };

  const handlePayment = async () => {
    if (cart.length === 0 || isProcessing) return;
    
    setIsProcessing(true);
    console.log("Starting payment process for restaurant:", restaurantId);
    
    try {
      const orderData: Omit<Order, 'id'> = {
        restaurant_id: restaurantId,
        orderNumber: `POS-${Math.floor(1000 + Math.random() * 9000)}`,
        items: cart,
        subtotal,
        gst,
        packingCharge,
        deliveryCharge,
        discount,
        total,
        status: orderType === 'DINE_IN' ? 'SERVED' : 'RECEIVED',
        type: orderType,
        customerName: customerName || 'Guest',
        customerPhone: customerPhone || '',
        customerAge: customerAge ? parseInt(customerAge) : undefined,
        customerType: customerType as any,
        createdAt: serverTimestamp(),
        paymentMethod: 'CARD' // Default for POS
      };

      console.log("Saving order data:", orderData);
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      console.log("Order saved successfully with ID:", docRef.id);
      
      setShowSuccess(true);
      
      setTimeout(() => {
        setShowSuccess(false);
        setCart([]);
        setCustomerName('');
        setCustomerPhone('+91 ');
        setCustomerAge('');
        setDiscount(0);
      }, 4000);
    } catch (error) {
      console.error("Error saving order to Firebase:", error);
      alert(`Failed to save order: ${error.message}. Please check your connection and try again.`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] gap-6 overflow-hidden">
      {/* Menu Section */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="flex flex-col gap-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
              />
            </div>
            <div className="flex bg-brand-surface border border-brand-border rounded-xl p-1">
              {[
                { id: 'DINE_IN', label: 'Dine-In', icon: Utensils },
                { id: 'ONLINE', label: 'Online', icon: Globe },
                { id: 'SWIGGY', label: 'Swiggy', icon: ShoppingBag },
                { id: 'ZOMATO', label: 'Zomato', icon: ShoppingBag },
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setOrderType(type.id as OrderType)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    orderType === type.id ? 'bg-brand-orange text-white shadow-lg shadow-orange-500/20' : 'text-neutral-500 hover:text-white'
                  }`}
                >
                  <type.icon className="w-3 h-3" />
                  {type.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat ? 'bg-brand-orange text-white' : 'bg-brand-surface border border-brand-border text-neutral-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          {isLoadingMenu ? (
            <div className="flex flex-col items-center justify-center h-64 text-neutral-500">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p>Loading menu...</p>
            </div>
          ) : filteredMenu.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-neutral-500">
              <ShoppingBag className="w-12 h-12 mb-4 opacity-20" />
              <p>No items found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {filteredMenu.map((item) => (
                <motion.button
                  layout
                  key={item.id}
                  onClick={() => addToCart(item)}
                  className="glass-card p-4 text-left hover:border-brand-orange transition-all group active:scale-95"
                >
                  <div className="aspect-square bg-brand-dark rounded-lg mb-3 flex items-center justify-center text-brand-orange">
                    <Utensils className="w-8 h-8 opacity-20 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h4 className="font-bold text-sm mb-1">{item.name}</h4>
                  <div className="flex justify-between items-center">
                    <span className="text-brand-orange font-display font-bold">
                      ₹{orderType === 'DINE_IN' ? item.dineInPrice : item.onlinePrice}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-neutral-500">{item.category}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Section */}
      <div className="w-96 bg-brand-surface border border-brand-border rounded-2xl flex flex-col overflow-hidden">
        <div className="p-6 border-b border-brand-border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-display font-bold text-xl flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-brand-orange" />
              Cart
            </h3>
            <button 
              onClick={() => setCart([])}
              className="text-neutral-500 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-brand-orange"
                />
              </div>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
                <input 
                  type="number" 
                  placeholder="Age"
                  value={customerAge}
                  onChange={(e) => setCustomerAge(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-brand-orange"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-brand-orange"
                />
              </div>
              <select 
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value)}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-orange text-neutral-400"
              >
                <option value="NEW">New</option>
                <option value="REGULAR">Regular</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <AnimatePresence mode="popLayout">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-neutral-500 opacity-50">
                <ShoppingCart className="w-12 h-12 mb-4" />
                <p>Cart is empty</p>
              </div>
            ) : (
              cart.map((item) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  key={item.menuItemId}
                  className="flex items-center gap-4"
                >
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold">{item.name}</h4>
                    <p className="text-xs text-neutral-500">₹{item.price} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-2 bg-brand-dark rounded-lg p-1 border border-brand-border">
                    <button onClick={() => updateQuantity(item.menuItemId, -1)} className="p-1 hover:text-brand-orange transition-colors">
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.menuItemId, 1)} className="p-1 hover:text-brand-orange transition-colors">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-sm font-bold w-16 text-right">
                    ₹{item.price * item.quantity}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        <div className="p-6 bg-brand-dark/50 border-t border-brand-border space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-neutral-400">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-neutral-400">
              <span>GST (5%)</span>
              <span>₹{gst.toFixed(2)}</span>
            </div>
            {deliveryCharge > 0 && (
              <div className="flex justify-between text-neutral-400">
                <span className="flex items-center gap-1"><Truck className="w-3 h-3" /> Delivery</span>
                <span>₹{deliveryCharge}</span>
              </div>
            )}
            {packingCharge > 0 && (
              <div className="flex justify-between text-neutral-400">
                <span className="flex items-center gap-1"><Package className="w-3 h-3" /> Packing</span>
                <span>₹{packingCharge}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-400">
              <span>Discount</span>
              <div className="flex items-center gap-2">
                <span className="text-xs">₹</span>
                <input 
                  type="number" 
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="w-16 bg-transparent text-right border-b border-brand-border outline-none focus:border-brand-orange"
                />
              </div>
            </div>
            <div className="flex justify-between text-xl font-display font-bold text-white pt-2 border-t border-brand-border">
              <span>Total</span>
              <span className="text-brand-orange">₹{total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={generateBill} 
              disabled={cart.length === 0 || isProcessing} 
              className="btn-secondary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> Bill
            </button>
            <button 
              onClick={handlePayment}
              disabled={cart.length === 0 || isProcessing} 
              className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CreditCard className="w-4 h-4" />
              )}
              {isProcessing ? 'Processing...' : 'Pay'}
            </button>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-card p-12 flex flex-col items-center text-center max-w-sm"
            >
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/20">
                <CheckCircle2 className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-2">Payment Successful</h3>
              <p className="text-neutral-500">Order has been recorded and bill generated.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CustomUtensils(props: any) {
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
