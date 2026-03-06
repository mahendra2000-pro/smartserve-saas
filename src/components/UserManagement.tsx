import React, { useState, useEffect } from 'react';
import { UserPlus, Search, Shield, ShieldCheck, ShieldAlert, Trash2, Edit2, Mail, Building2, Loader2 } from 'lucide-react';
import { User, UserRole } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';

interface UserManagementProps {
  currentUser: User;
}

export default function UserManagement({ currentUser }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newUser, setNewUser] = useState<Partial<User>>({
    full_name: '',
    email: '',
    role: 'STAFF',
    account_status: 'active'
  });

  useEffect(() => {
    const usersRef = collection(db, 'users');
    let q = query(usersRef);
    
    if (currentUser.role !== 'SUPER_ADMIN') {
      q = query(usersRef, where('restaurant_id', '==', currentUser.restaurant_id));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        created_at: doc.data().created_at?.toDate() || new Date()
      })) as User[];
      setUsers(usersData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching users:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleAddUser = async () => {
    if (!newUser.full_name || !newUser.email) return;

    // Enforcement for Admins
    if (currentUser.role === 'ADMIN') {
      const billingCount = users.filter(u => u.role === 'BILLING').length;
      const staffCount = users.filter(u => u.role === 'STAFF').length;

      if (newUser.role === 'BILLING' && billingCount >= 4) {
        alert('Limit reached: Maximum 4 Billing staff allowed.');
        return;
      }
      if (newUser.role === 'STAFF' && staffCount >= 4) {
        alert('Limit reached: Maximum 4 Kitchen staff allowed.');
        return;
      }
    }

    try {
      const userData = {
        ...newUser,
        restaurant_id: currentUser.role === 'SUPER_ADMIN' ? newUser.restaurant_id || null : currentUser.restaurant_id,
        created_at: serverTimestamp()
      };
      await addDoc(collection(db, 'users'), userData);
      setIsAdding(false);
      setNewUser({ full_name: '', email: '', role: 'STAFF', account_status: 'active' });
    } catch (error) {
      console.error("Error adding user:", error);
      alert("Failed to add user.");
    }
  };

  const toggleUserStatus = async (id: string, currentStatus: string) => {
    if (currentUser.role !== 'SUPER_ADMIN') {
      alert('Only Super Admins can modify account status.');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', id), {
        account_status: currentStatus === 'active' ? 'disabled' : 'active'
      });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (currentUser.role !== 'SUPER_ADMIN' && currentUser.role !== 'ADMIN') return;
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await deleteDoc(doc(db, 'users', id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN': return <ShieldAlert className="w-4 h-4 text-red-500" />;
      case 'ADMIN': return <ShieldCheck className="w-4 h-4 text-brand-orange" />;
      case 'BILLING': return <Shield className="w-4 h-4 text-blue-500" />;
      default: return <Shield className="w-4 h-4 text-neutral-500" />;
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold">User Management</h2>
          <p className="text-neutral-500">Manage team members and their access levels.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="btn-primary flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Add New User
        </button>
      </header>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-surface border border-brand-border rounded-xl pl-12 pr-4 py-3 outline-none focus:border-brand-orange transition-colors"
          />
        </div>
      </div>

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
                  value={newUser.full_name}
                  onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Email Address</label>
                <input 
                  type="email" 
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="john@example.com"
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-500 uppercase">Role</label>
                <select 
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                >
                  {currentUser.role === 'SUPER_ADMIN' && <option value="ADMIN">Admin</option>}
                  <option value="BILLING">Billing</option>
                  <option value="STAFF">Staff</option>
                  {currentUser.role === 'SUPER_ADMIN' && <option value="SUPER_ADMIN">Super Admin</option>}
                </select>
              </div>
              {currentUser.role === 'SUPER_ADMIN' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase">Restaurant ID</label>
                  <input 
                    type="text" 
                    value={newUser.restaurant_id || ''}
                    onChange={(e) => setNewUser({ ...newUser, restaurant_id: e.target.value })}
                    placeholder="rest_001"
                    className="w-full bg-brand-dark border border-brand-border rounded-xl px-4 py-3 outline-none focus:border-brand-orange"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button 
                onClick={() => setIsAdding(false)}
                className="btn-secondary py-2 px-6"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddUser}
                className="btn-primary py-2 px-6"
              >
                Create User
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-card overflow-hidden !p-0">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-brand-border bg-brand-dark/50">
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">User</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Role</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Restaurant</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500">Status</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-neutral-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="p-12 text-center text-neutral-500">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                  <p>Loading users...</p>
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-12 text-center text-neutral-500">
                  <Mail className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No users found.</p>
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-neutral-800/50 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-brand-dark rounded-lg flex items-center justify-center text-brand-orange">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold">{user.full_name}</p>
                        <p className="text-xs text-neutral-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getRoleIcon(user.role)}
                      <span className="text-xs font-bold uppercase">{user.role}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-neutral-400">
                      <Building2 className="w-4 h-4" />
                      <span className="text-xs">{user.restaurant_id || 'Platform'}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <button 
                      onClick={() => toggleUserStatus(user.id, user.account_status)}
                      disabled={currentUser.role !== 'SUPER_ADMIN'}
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border transition-colors ${
                        user.account_status === 'active' 
                          ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20' 
                          : 'text-red-500 border-red-500/20 bg-red-500/10 hover:bg-red-500/20'
                      } ${currentUser.role !== 'SUPER_ADMIN' ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      {user.account_status}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 hover:bg-neutral-700 rounded-lg transition-colors">
                        <Edit2 className="w-4 h-4 text-neutral-400" />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
