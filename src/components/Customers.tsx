import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Star, Phone, Mail, Calendar, XCircle, Loader2 } from 'lucide-react';
import { Customer } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';

interface CustomersProps {
  restaurantId: string;
}

export default function Customers({ restaurantId }: CustomersProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
    name: '',
    phone: '+91 ',
    type: 'NEW',
    age: 25,
    loyaltyPoints: 0,
    visitCount: 0,
    lastVisit: new Date(),
    restaurant_id: restaurantId,
    notes: ''
  });

  useEffect(() => {
    const q = query(
      collection(db, 'customers'),
      where('restaurant_id', '==', restaurantId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const customerData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastVisit: doc.data().lastVisit?.toDate() || new Date()
      })) as Customer[];
      setCustomers(customerData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching customers:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantId]);

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                         c.phone.includes(search);
    return matchesSearch;
  });

  const handleAddCustomer = async () => {
    if (!newCustomer.name || !newCustomer.phone || isProcessing) return;
    setIsProcessing(true);
    try {
      const customerData = {
        ...newCustomer,
        restaurant_id: restaurantId,
        lastVisit: serverTimestamp(),
        loyaltyPoints: Number(newCustomer.loyaltyPoints) || 0,
        visitCount: Number(newCustomer.visitCount) || 0,
        age: Number(newCustomer.age) || 25
      };
      await addDoc(collection(db, 'customers'), customerData);
      setIsAdding(false);
      setNewCustomer({ name: '', phone: '+91 ', type: 'NEW', age: 25, loyaltyPoints: 0, visitCount: 0, lastVisit: new Date(), restaurant_id: restaurantId, notes: '' });
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Failed to add customer.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendOffer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowOfferModal(true);
  };

  const generateOfferMessage = (customer: Customer) => {
    const visitCount = customer.visitCount;
    const minOrder = 500;
    const discount = 150;
    const couponCode = `LOYAL${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    if (visitCount >= 3) {
      return `Thank you for visiting us again! Since this is your ${visitCount}th visit and you've ordered above ₹${minOrder} in the past, here is a special coupon for ₹${discount} off on your next meal: ${couponCode}. See you soon!`;
    }
    return `Thank you for visiting us! We hope to see you again soon. Use code WELCOME10 for 10% off on your next visit!`;
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">Customers</h2>
          <p className="text-neutral-500">Manage your customer base and loyalty programs.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="btn-primary flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Add Customer
        </button>
      </header>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card border-brand-orange/30"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Full Name</label>
                <input 
                  type="text" 
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Phone Number</label>
                <input 
                  type="tel" 
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Age</label>
                <input 
                  type="number" 
                  value={newCustomer.age}
                  onChange={(e) => setNewCustomer({ ...newCustomer, age: Number(e.target.value) })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Type</label>
                <select 
                  value={newCustomer.type}
                  onChange={(e) => setNewCustomer({ ...newCustomer, type: e.target.value as any })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                >
                  <option value="NEW">New</option>
                  <option value="REGULAR">Regular</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>
              <div className="lg:col-span-4 space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Internal Notes / Comments</label>
                <textarea 
                  value={newCustomer.notes}
                  onChange={(e) => setNewCustomer({ ...newCustomer, notes: e.target.value })}
                  placeholder="Add any internal notes about this customer..."
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange h-20 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => setIsAdding(false)} className="btn-secondary py-2 px-6">Cancel</button>
              <button onClick={handleAddCustomer} disabled={isProcessing} className="btn-primary py-2 px-6 flex items-center gap-2">
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Customer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p>Loading customers...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-neutral-500">
            <UserPlus className="w-12 h-12 mb-4 opacity-20" />
            <p>No customers found</p>
          </div>
        ) : (
          filteredCustomers.map((customer) => (
            <div key={customer.id} className="glass-card group hover:border-brand-orange transition-all">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-brand-dark rounded-xl flex items-center justify-center font-bold text-brand-orange border border-brand-border">
                    {customer.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-bold">{customer.name}</h3>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                      customer.type === 'VIP' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' :
                      customer.type === 'REGULAR' ? 'text-blue-500 border-blue-500/20 bg-blue-500/10' :
                      'text-neutral-500 border-neutral-500/20 bg-neutral-500/10'
                    }`}>
                      {customer.type}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-brand-orange">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-bold">{customer.loyaltyPoints}</span>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <Phone className="w-4 h-4" />
                  <span>{customer.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <Calendar className="w-4 h-4" />
                  <span>Last visit: {new Date(customer.lastVisit).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <Star className="w-4 h-4" />
                  <span>Total visits: {customer.visitCount}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <UserPlus className="w-4 h-4" />
                  <span>Age: {customer.age}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-brand-border">
                <button className="py-2 text-xs font-bold border border-brand-border rounded-lg hover:bg-neutral-800 transition-colors">
                  History
                </button>
                <button 
                  onClick={() => handleSendOffer(customer)}
                  className="py-2 text-xs font-bold bg-brand-orange text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Send Offer
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AnimatePresence>
        {showOfferModal && selectedCustomer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-brand-dark/90 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-card max-w-md w-full p-8 relative overflow-hidden border-brand-orange/50"
            >
              <div className="absolute top-0 right-0 p-4">
                <button onClick={() => setShowOfferModal(false)} className="text-neutral-500 hover:text-white">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-16 h-16 bg-brand-orange/20 rounded-2xl flex items-center justify-center">
                  <Star className="w-8 h-8 text-brand-orange" />
                </div>
                
                <div>
                  <h3 className="text-2xl font-display font-bold">Send Loyalty Offer</h3>
                  <p className="text-neutral-500 text-sm mt-1">To: {selectedCustomer.name}</p>
                </div>

                <div className="bg-brand-dark border border-brand-border rounded-xl p-4 w-full text-left">
                  <p className="text-xs font-bold text-neutral-500 uppercase mb-2">Message Preview</p>
                  <p className="text-sm text-neutral-300 italic leading-relaxed">
                    "{generateOfferMessage(selectedCustomer)}"
                  </p>
                </div>

                <div className="flex gap-3 w-full">
                  <button 
                    onClick={() => setShowOfferModal(false)}
                    className="flex-1 btn-secondary py-3"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      alert(`Offer sent to ${selectedCustomer.phone}!`);
                      setShowOfferModal(false);
                    }}
                    className="flex-1 btn-primary py-3"
                  >
                    Send via SMS
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
