import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  ArrowRight, 
  Loader2,
  AlertCircle,
  Info,
  ChevronRight
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { User } from "../types";

// UI Components
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";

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
        toast.success(`Welcome back, ${data.name.split(' ')[0]}!`);
        navigate("/dashboard");
      } else {
        const errMsg = data.error || "Login failed. Please check your credentials.";
        setError(errMsg);
        toast.error(errMsg);
      }
    } catch (err) {
      console.error("Login error:", err);
      const errMsg = "An error occurred. Please check your connection.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="p-10 shadow-2xl shadow-brand-100 border-slate-200 relative overflow-hidden">
          {/* Background Decorative Elements */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-brand-50 rounded-full -mr-20 -mt-20 opacity-50 blur-3xl -z-10"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-brand-50 rounded-full -ml-20 -mb-20 opacity-50 blur-3xl -z-10"></div>

          <div className="text-center mb-10">
            <div className="bg-brand-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-200">
              <ShieldCheck className="text-white" size={36} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Sign in to FoundIT</h1>
            <p className="text-slate-500 mt-2 font-medium">Official Campus Lost & Found Portal</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-xs font-bold flex items-center gap-3 mb-8 shadow-sm"
            >
              <AlertCircle size={18} /> {error}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <Input 
              label="Email Address"
              type="email"
              required
              placeholder="student@vit.edu"
              icon={<Mail size={18} />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Password</label>
                <button type="button" className="text-[10px] font-bold text-brand-600 hover:text-brand-700 uppercase tracking-widest">Forgot Password?</button>
              </div>
              <Input 
                type="password"
                required
                placeholder="••••••••"
                icon={<Lock size={18} />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3 px-1">
              <input 
                type="checkbox" 
                id="remember" 
                className="w-5 h-5 rounded-lg border-slate-300 text-brand-600 focus:ring-brand-500 transition-all cursor-pointer" 
              />
              <label htmlFor="remember" className="text-xs text-slate-500 font-bold cursor-pointer select-none">Remember me on this device</label>
            </div>

            <Button 
              type="submit" 
              isLoading={loading}
              className="w-full py-8 text-lg shadow-xl shadow-brand-100 mt-4 group"
            >
              Sign In <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500 font-medium">
              Don't have an account? <Link to="/register" className="text-brand-600 font-black hover:text-brand-700 transition-colors">Register here</Link>
            </p>
          </div>

          <div className="mt-8 bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-brand-600 shadow-sm shrink-0">
              <Info size={20} />
            </div>
            <div className="text-[10px] text-slate-600 leading-relaxed">
              <p className="font-bold mb-1 uppercase tracking-widest text-slate-900">Security Notice</p>
              <p className="font-medium">Registration is now mandatory for all users. Please use an email containing 'admin' for administrative access.</p>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
