import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  ArrowRight, 
  Loader2,
  AlertCircle,
  Info
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { User } from "../types";

interface LoginProps {
  setUser: (user: User) => void;
}

export default function Login({ setUser }: LoginProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("foundit_user", JSON.stringify(data));
        setUser(data);
        navigate("/dashboard");
      } else {
        setError(data.error || "Login failed. Please check your credentials.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("An error occurred. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-10 flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-xl relative overflow-hidden"
      >
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-50 rounded-full -ml-16 -mb-16 opacity-50 blur-2xl"></div>

        <div className="text-center mb-10 relative z-10">
          <div className="bg-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200">
            <ShieldCheck className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sign in to FoundIT</h1>
          <p className="text-slate-500 text-sm mt-2">Official Campus Lost & Found Portal</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-xs font-medium flex items-center gap-2 mb-6"
          >
            <AlertCircle size={14} /> {error}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5 relative z-10">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Mail size={12} className="text-blue-500" /> Email Address
            </label>
            <input 
              type="email" 
              required
              placeholder="student@vit.edu"
              className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Lock size={12} className="text-blue-500" /> Password
              </label>
              <button type="button" className="text-[10px] font-bold text-blue-600 hover:underline">Forgot?</button>
            </div>
            <input 
              type="password" 
              required
              placeholder="••••••••"
              className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 mt-2">
            <input type="checkbox" id="remember" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
            <label htmlFor="remember" className="text-xs text-slate-500 font-medium">Remember me on this device</label>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4 group"
          >
            {loading ? <Loader2 className="animate-spin" /> : (
              <>
                Sign In <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-slate-100 text-center relative z-10">
          <p className="text-xs text-slate-500">
            Don't have an account? <Link to="/register" className="text-blue-600 font-bold hover:underline">Register here</Link>
          </p>
        </div>

        <div className="mt-8 bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3 relative z-10">
          <Info size={16} className="text-blue-600 mt-0.5" />
          <div className="text-[10px] text-blue-800 leading-relaxed">
            <p className="font-bold mb-1 uppercase tracking-widest">Security Notice</p>
            <p>Registration is now mandatory. Please create an account if you haven't already. Use an email containing 'admin' for administrative access.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
