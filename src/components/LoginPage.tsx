import React, { useState } from 'react';
import { ChefHat, Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginPageProps {
  onLogin: (email: string, role: string, restaurant_id: string | null) => void;
  onBack: () => void;
}

const MOCK_USERS = [
  { email: 'super@smartserve.com', password: 'superadmin123', role: 'SUPER_ADMIN', restaurant_id: null },
  { email: 'admin@rest001.com', password: 'admin123', role: 'ADMIN', restaurant_id: 'rest_001' },
  { email: 'admin@rest002.com', password: 'admin123', role: 'ADMIN', restaurant_id: 'rest_002' },
  { email: 'billing@rest001.com', password: 'billing123', role: 'BILLING', restaurant_id: 'rest_001' },
  { email: 'staff@rest001.com', password: 'staff123', role: 'STAFF', restaurant_id: 'rest_001' },
  { email: 'test@smartserve.com', password: 'admin123', role: 'ADMIN', restaurant_id: 'test_rest_id' },
];

export default function LoginPage({ onLogin, onBack }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate login
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      
      if (user) {
        setIsLoading(false);
        onLogin(user.email, user.role, user.restaurant_id);
      } else {
        setIsLoading(false);
        setError('Invalid email or password. Please try again.');
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="absolute inset-0 bg-mesh-gradient" />
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-neutral-500 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Home</span>
      </button>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-card p-10 relative z-10 backdrop-blur-2xl border-white/10 shadow-[0_0_50px_rgba(242,125,38,0.1)]"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-brand-orange rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/40 mb-6 relative group">
            <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
            <ChefHat className="text-white w-8 h-8 relative z-10" />
          </div>
          <h2 className="text-3xl font-display font-bold bg-gradient-to-b from-white to-neutral-500 bg-clip-text text-transparent">Welcome Back</h2>
          <p className="text-neutral-500 mt-2 text-sm">Enter your credentials to access the panel.</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-medium"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-400 ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@smartserve.com"
                className="w-full bg-brand-dark border border-brand-border rounded-xl pl-12 pr-4 py-3.5 outline-none focus:border-brand-orange transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-400 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
              <input 
                type={showPassword ? 'text' : 'password'} 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-brand-dark border border-brand-border rounded-xl pl-12 pr-12 py-3.5 outline-none focus:border-brand-orange transition-colors"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" className="w-4 h-4 rounded border-brand-border bg-brand-dark text-brand-orange focus:ring-brand-orange" />
              <span className="text-neutral-500 group-hover:text-neutral-300 transition-colors">Remember me</span>
            </label>
            <button type="button" className="text-brand-orange hover:underline font-medium">Forgot Password?</button>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full btn-primary py-4 text-lg shadow-lg shadow-orange-500/20 disabled:opacity-50"
          >
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-brand-border text-center">
          <p className="text-neutral-500 text-sm">
            Don't have an account? <button 
              onClick={() => alert('Please contact our support team at support@smartserve.com or call +91 98765 43210 to register your restaurant.')}
              className="text-brand-orange hover:underline font-bold"
            >
              Contact Super Admin
            </button>
          </p>
        </div>
      </motion.div>

      <div className="mt-8 glass-card py-3 px-6 text-[10px] text-neutral-500 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 max-w-2xl">
        <div className="flex items-center gap-2">
          <span className="font-bold text-brand-orange uppercase">Super Admin:</span>
          <span>super@smartserve.com / superadmin123</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-brand-orange uppercase">Rest Admin:</span>
          <span>admin@rest001.com / admin123</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-brand-orange uppercase">Billing:</span>
          <span>billing@rest001.com / billing123</span>
        </div>
      </div>
    </div>
  );
}
