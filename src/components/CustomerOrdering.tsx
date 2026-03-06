import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChefHat, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash2, 
  ArrowLeft, 
  Truck, 
  Package, 
  CreditCard,
  CheckCircle2,
  MapPin,
  Phone,
  User,
  Info,
  Building2,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem, OrderItem, RestaurantConfig, Order } from '../types';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot } from 'firebase/firestore';


export default function CustomerOrdering({ onBack }: { onBack: () => void }) {
  const [restaurants, setRestaurants] = useState<{id: string, name: string, address: string, config?: RestaurantConfig}[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [isLoadingRestaurants, setIsLoadingRestaurants] = useState(true);
  const [isLoadingMenu, setIsLoadingMenu] = useState(false);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [step, setStep] = useState<'RESTAURANT' | 'MENU' | 'CHECKOUT' | 'SUCCESS'>('RESTAURANT');
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    phone: '+91 ',
    email: '',
    age: '',
    address: '',
    instructions: ''
  });
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'UPI' | 'CARD'>('COD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'restaurants'), where('subscription_status', '==', 'active'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rests = snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().restaurant_name || doc.data().name || 'Unnamed Restaurant',
        address: doc.data().address || 'No address provided',
        config: doc.data().config
      }));
      setRestaurants(rests);
      setIsLoadingRestaurants(false);
    }, (error) => {
      console.error("Error fetching restaurants:", error);
      setIsLoadingRestaurants(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (selectedRestaurant && step === 'MENU') {
      setIsLoadingMenu(true);
      const q = query(
        collection(db, 'menu'),
        where('restaurant_id', '==', selectedRestaurant),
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
    }
  }, [selectedRestaurant, step]);

  const config = useMemo(() => {
    if (!selectedRestaurant) return null;
    const rest = restaurants.find(r => r.id === selectedRestaurant);
    return rest?.config || {
      restaurant_id: selectedRestaurant,
      onlineOrderingEnabled: true,
      deliveryCharge: 40,
      packingCharge: 20,
      taxRate: 5
    };
  }, [selectedRestaurant, restaurants]);

  const filteredMenu = useMemo(() => {
    return menu.filter(item => item.restaurant_id === selectedRestaurant);
  }, [menu, selectedRestaurant]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) {
        return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.onlinePrice, quantity: 1 }];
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
  const tax = config ? subtotal * (config.taxRate / 100) : 0;
  const total = config ? subtotal + tax + config.deliveryCharge + config.packingCharge : 0;

  const handlePlaceOrder = async () => {
    if (!selectedRestaurant || cart.length === 0 || isProcessing) return;
    
    setIsProcessing(true);
    try {
      const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const orderData: Omit<Order, 'id'> = {
        restaurant_id: selectedRestaurant,
        orderNumber,
        items: cart,
        subtotal,
        gst: tax,
        packingCharge: config?.packingCharge || 0,
        deliveryCharge: config?.deliveryCharge || 0,
        discount: 0,
        total,
        status: 'PENDING',
        type: 'ONLINE',
        customerName: customerDetails.name,
        customerPhone: customerDetails.phone,
        customerEmail: customerDetails.email,
        customerAge: customerDetails.age ? parseInt(customerDetails.age) : undefined,
        customerType: 'NEW',
        createdAt: serverTimestamp(),
        paymentMethod: paymentMethod,
        deliveryDetails: {
          address: customerDetails.address,
          specialInstructions: customerDetails.instructions
        }
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);
      setOrderId(orderNumber);
      setStep('SUCCESS');
    } catch (error) {
      console.error("Error placing order:", error);
      alert("Failed to place order. Please check your connection.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (step === 'RESTAURANT') {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-6">
        <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
        <div className="absolute inset-0 bg-mesh-gradient pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl space-y-8 relative z-10"
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-brand-orange rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-orange-500/20">
              <ChefHat className="text-white w-10 h-10" />
            </div>
            <h2 className="text-4xl font-display font-bold mb-4">Choose a Restaurant</h2>
            <p className="text-neutral-500">Select your favorite outlet to start ordering.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isLoadingRestaurants ? (
              <div className="col-span-full py-12 flex flex-col items-center justify-center text-neutral-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                <p>Finding restaurants...</p>
              </div>
            ) : restaurants.length === 0 ? (
              <div className="col-span-full py-12 text-center text-neutral-500 glass-card">
                <Building2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-bold text-white mb-2">No Active Restaurants Found</p>
                <p className="text-sm max-w-xs mx-auto">Please ensure restaurants are registered and have an active subscription in the Super Admin panel.</p>
              </div>
            ) : (
              restaurants.map(rest => (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  key={rest.id}
                  onClick={() => {
                    setSelectedRestaurant(rest.id);
                    setStep('MENU');
                  }}
                  className="glass-card p-6 text-left group hover:border-brand-orange transition-all"
                >
                  <div className="w-12 h-12 bg-brand-orange/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-brand-orange transition-colors">
                    <Building2 className="w-6 h-6 text-brand-orange group-hover:text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{rest.name}</h3>
                  <p className="text-sm text-neutral-500 mb-4">{rest.address}</p>
                  <div className="flex items-center text-brand-orange text-sm font-bold">
                    Order Now <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </motion.button>
              ))
            )}
          </div>
          
          <button onClick={onBack} className="w-full text-neutral-500 hover:text-white transition-colors text-sm font-bold">
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  if (config && !config.onlineOrderingEnabled) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
          <Info className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-3xl font-display font-bold mb-4">Online Ordering Unavailable</h2>
        <p className="text-neutral-500 max-w-md mb-8">
          Online ordering is currently unavailable. Please visit the restaurant or order via Swiggy/Zomato.
        </p>
        <button onClick={onBack} className="btn-primary px-8">Back to Home</button>
      </div>
    );
  }

  if (step === 'SUCCESS') {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-emerald-500/20"
        >
          <CheckCircle2 className="w-12 h-12 text-white" />
        </motion.div>
        <h2 className="text-4xl font-display font-bold mb-4">Order Placed!</h2>
        <p className="text-neutral-500 max-w-md mb-2">
          Thank you, <span className="text-white font-bold">{customerDetails.name}</span>! Your order from <span className="text-brand-orange font-bold">{restaurants.find(r => r.id === selectedRestaurant)?.name}</span> is being prepared.
        </p>
        <p className="text-neutral-500 text-sm mb-10">
          A confirmation email has been sent to <span className="text-brand-orange">{customerDetails.email}</span>.
        </p>
        <div className="glass-card w-full max-w-sm p-6 text-left mb-10">
          <h4 className="font-bold mb-4 border-b border-brand-border pb-2">Order Summary</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Order ID</span>
              <span className="font-mono">#{orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Total Amount</span>
              <span className="text-brand-orange font-bold">₹{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Payment</span>
              <span>{paymentMethod}</span>
            </div>
          </div>
        </div>
        <button onClick={onBack} className="btn-primary px-10">Return Home</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      {/* Header */}
      <header className="h-20 bg-brand-surface/50 backdrop-blur-xl border-b border-brand-border sticky top-0 z-50 px-6 flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">Back</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-orange rounded-xl flex items-center justify-center">
            <ChefHat className="text-white w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-display font-bold text-xl leading-tight">SmartServe <span className="text-brand-orange">Online</span></h1>
            {selectedRestaurant && (
              <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">
                Ordering from: {restaurants.find(r => r.id === selectedRestaurant)?.name}
              </span>
            )}
          </div>
        </div>
        <div className="relative">
          <ShoppingBag className="w-6 h-6 text-neutral-400" />
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-brand-orange text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-brand-dark">
              {cart.reduce((a, b) => a + b.quantity, 0)}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {step === 'MENU' ? (
          <>
            <div className="lg:col-span-2 space-y-8">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-brand-orange">
                  <Building2 className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">
                    {restaurants.find(r => r.id === selectedRestaurant)?.name}
                  </span>
                </div>
                <h2 className="text-4xl font-display font-bold">Our Menu</h2>
                <p className="text-neutral-500">Delicious food delivered straight to your doorstep from {restaurants.find(r => r.id === selectedRestaurant)?.name}.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {isLoadingMenu ? (
                  <div className="col-span-full py-12 flex flex-col items-center justify-center text-neutral-500">
                    <Loader2 className="w-8 h-8 animate-spin mb-4" />
                    <p>Loading menu...</p>
                  </div>
                ) : filteredMenu.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-neutral-500">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>No items available for this restaurant.</p>
                  </div>
                ) : (
                  filteredMenu.map(item => (
                    <div key={item.id} className="glass-card p-4 flex gap-4 group hover:border-brand-orange transition-all">
                      <div className="w-24 h-24 bg-brand-dark rounded-xl flex items-center justify-center text-brand-orange">
                        <ShoppingBag className="w-8 h-8 opacity-20 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-lg">{item.name}</h4>
                          <p className="text-xs text-neutral-500 uppercase tracking-wider">{item.category}</p>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-brand-orange font-display font-bold text-xl">₹{item.onlinePrice}</span>
                          <button 
                            onClick={() => addToCart(item)}
                            className="w-10 h-10 bg-brand-orange rounded-full flex items-center justify-center text-white shadow-lg shadow-orange-500/20 active:scale-90 transition-all"
                          >
                            <Plus className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="glass-card sticky top-28">
                <h3 className="font-display font-bold text-xl mb-6 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-brand-orange" />
                  Your Cart
                </h3>
                
                {cart.length === 0 ? (
                  <div className="py-12 text-center text-neutral-500">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
                      {cart.map(item => (
                        <div key={item.menuItemId} className="flex items-center gap-4">
                          <div className="flex-1">
                            <h4 className="text-sm font-semibold">{item.name}</h4>
                            <p className="text-xs text-neutral-500">₹{item.price} x {item.quantity}</p>
                          </div>
                          <div className="flex items-center gap-2 bg-brand-dark rounded-lg p-1 border border-brand-border">
                            <button onClick={() => updateQuantity(item.menuItemId, -1)} className="p-1 hover:text-brand-orange transition-colors">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.menuItemId, 1)} className="p-1 hover:text-brand-orange transition-colors">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-6 border-t border-brand-border space-y-3">
                      <div className="flex justify-between text-sm text-neutral-400">
                        <span>Subtotal</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-neutral-400">
                        <span className="flex items-center gap-1"><Truck className="w-3 h-3" /> Delivery</span>
                        <span>₹{config?.deliveryCharge}</span>
                      </div>
                      <div className="flex justify-between text-sm text-neutral-400">
                        <span className="flex items-center gap-1"><Package className="w-3 h-3" /> Packing</span>
                        <span>₹{config?.packingCharge}</span>
                      </div>
                      <div className="flex justify-between text-lg font-display font-bold pt-2 border-t border-brand-border">
                        <span>Total</span>
                        <span className="text-brand-orange">₹{total.toFixed(2)}</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => setStep('CHECKOUT')}
                      className="w-full btn-primary py-4 text-lg"
                    >
                      Checkout Now
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="lg:col-span-3 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              <div className="glass-card">
                <h3 className="font-display font-bold text-xl mb-6 flex items-center gap-2">
                  <User className="w-5 h-5 text-brand-orange" />
                  Delivery Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Full Name *</label>
                    <input 
                      type="text" 
                      required
                      value={customerDetails.name}
                      onChange={(e) => setCustomerDetails({ ...customerDetails, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Phone Number *</label>
                    <input 
                      type="tel" 
                      required
                      value={customerDetails.phone}
                      onChange={(e) => setCustomerDetails({ ...customerDetails, phone: e.target.value })}
                      placeholder="9876543210"
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Email Address</label>
                    <input 
                      type="email" 
                      value={customerDetails.email}
                      onChange={(e) => setCustomerDetails({ ...customerDetails, email: e.target.value })}
                      placeholder="john@example.com"
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Age</label>
                    <input 
                      type="number" 
                      value={customerDetails.age}
                      onChange={(e) => setCustomerDetails({ ...customerDetails, age: e.target.value })}
                      placeholder="25"
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-2">
                      <MapPin className="w-3 h-3" /> Delivery Address *
                    </label>
                    <textarea 
                      required
                      value={customerDetails.address}
                      onChange={(e) => setCustomerDetails({ ...customerDetails, address: e.target.value })}
                      placeholder="House No, Street, Landmark, City"
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-24 resize-none"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-neutral-500 uppercase">Special Instructions</label>
                    <input 
                      type="text" 
                      value={customerDetails.instructions}
                      onChange={(e) => setCustomerDetails({ ...customerDetails, instructions: e.target.value })}
                      placeholder="e.g. Don't ring the bell"
                      className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                    />
                  </div>
                </div>
              </div>

              <div className="glass-card">
                <h3 className="font-display font-bold text-xl mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-brand-orange" />
                  Payment Method
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {(['COD', 'UPI', 'CARD'] as const).map(method => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`py-4 rounded-xl border font-bold transition-all ${
                        paymentMethod === method 
                          ? 'bg-brand-orange/10 border-brand-orange text-brand-orange' 
                          : 'bg-brand-dark border-brand-border text-neutral-500'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="glass-card">
                <h3 className="font-display font-bold text-xl mb-6">Order Summary</h3>
                <div className="space-y-4 mb-8">
                  {cart.map(item => (
                    <div key={item.menuItemId} className="flex justify-between text-sm">
                      <span className="text-neutral-400">{item.name} x {item.quantity}</span>
                      <span className="font-bold">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-3 pt-6 border-t border-brand-border">
                  <div className="flex justify-between text-sm text-neutral-500">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-neutral-500">
                    <span>Tax & Charges</span>
                    <span>₹{(tax + (config?.deliveryCharge || 0) + (config?.packingCharge || 0)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-2xl font-display font-bold pt-4 border-t border-brand-border">
                    <span>Total</span>
                    <span className="text-brand-orange">₹{total.toFixed(2)}</span>
                  </div>
                </div>
                <button 
                  onClick={handlePlaceOrder}
                  disabled={!customerDetails.name || !customerDetails.phone || !customerDetails.address || isProcessing}
                  className="w-full btn-primary py-4 text-lg mt-8 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                  {isProcessing ? 'Placing Order...' : 'Confirm & Place Order'}
                </button>
                <button 
                  onClick={() => setStep('MENU')}
                  className="w-full text-neutral-500 text-sm font-bold mt-4 hover:text-white transition-colors"
                >
                  Modify Items
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
