import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  User as UserIcon,
  ArrowRight, 
  Loader2,
  AlertCircle,
  CheckCircle2,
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
import { cn } from "../lib/utils";

interface RegisterProps {
  setUser: (user: User) => void;
}

export default function Register({ setUser }: RegisterProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const validatePassword = (pass: string) => {
    if (pass.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(pass)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(pass)) return "Password must contain at least one lowercase letter.";
    if (!/[0-9]/.test(pass)) return "Password must contain at least one number.";
    if (!/[^A-Za-z0-9]/.test(pass)) return "Password must contain at least one special character.";
    return "";
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      const errMsg = "Passwords do not match.";
      setError(errMsg);
      toast.error(errMsg);
      return;
    }

    const passError = validatePassword(password);
    if (passError) {
      setError(passError);
      toast.error(passError);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("foundit_user", JSON.stringify(data));
        setUser(data);
        toast.success("Account created successfully! Welcome to FoundIT.");
        navigate("/dashboard");
      } else {
        const errMsg = data.error || "Registration failed. Please try again.";
        setError(errMsg);
        toast.error(errMsg);
      }
    } catch (err) {
      console.error("Registration error:", err);
      const errMsg = "An error occurred. Please check your connection.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const passwordRequirements = [
    { label: "8+ Chars", met: password.length >= 8 },
    { label: "Uppercase", met: /[A-Z]/.test(password) },
    { label: "Number", met: /[0-9]/.test(password) },
    { label: "Special", met: /[^A-Za-z0-9]/.test(password) },
  ];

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
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create Account</h1>
            <p className="text-slate-500 mt-2 font-medium">Join the FoundIT Campus Community</p>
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

          <form onSubmit={handleRegister} className="space-y-6">
            <Input 
              label="Full Name"
              required
              placeholder="John Doe"
              icon={<UserIcon size={18} />}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Input 
              label="Email Address"
              type="email"
              required
              placeholder="student@vit.edu"
              icon={<Mail size={18} />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="space-y-3">
              <Input 
                label="Password"
                type="password"
                required
                placeholder="••••••••"
                icon={<Lock size={18} />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="flex flex-wrap gap-2 px-1">
                {passwordRequirements.map((req, i) => (
                  <div 
                    key={i}
                    className={cn(
                      "text-[9px] px-2.5 py-1 rounded-full border font-bold uppercase tracking-widest transition-all",
                      req.met 
                        ? "bg-green-50 text-green-600 border-green-100 shadow-sm shadow-green-50" 
                        : "bg-slate-50 text-slate-400 border-slate-100"
                    )}
                  >
                    {req.label}
                  </div>
                ))}
              </div>
            </div>

            <Input 
              label="Confirm Password"
              type="password"
              required
              placeholder="••••••••"
              icon={<Lock size={18} />}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button 
              type="submit" 
              isLoading={loading}
              className="w-full py-8 text-lg shadow-xl shadow-brand-100 mt-4 group"
            >
              Create Account <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500 font-medium">
              Already have an account? <Link to="/login" className="text-brand-600 font-black hover:text-brand-700 transition-colors">Sign in here</Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
