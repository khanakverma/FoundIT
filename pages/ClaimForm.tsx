import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { 
  ArrowLeft, 
  Send, 
  User as UserIcon, 
  Mail, 
  Phone, 
  FileText, 
  CheckCircle2,
  Package,
  AlertCircle,
  MapPin,
  Tag,
  ShieldCheck,
  Info
} from "lucide-react";
import { toast } from "sonner";
import { Item, User as UserType } from "../types";

// UI Components
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { LoadingState } from "../components/ui/LoadingState";
import { cn } from "../lib/utils";

export default function ClaimForm() {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);

  const [formData, setFormData] = useState({
    userName: "",
    userEmail: "",
    userPhone: "",
    verificationDetails: ""
  });
  const [phoneError, setPhoneError] = useState("");

  const validatePhone = (phone: string) => {
    const phoneRegex = /^[1-9]\d{9}$/;
    if (!phone) return "Phone number is required";
    if (!phoneRegex.test(phone)) return "Phone number must be exactly 10 digits and cannot start with 0";
    return "";
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("foundit_user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setFormData(prev => ({
        ...prev,
        userName: parsedUser.name || "",
        userEmail: parsedUser.email || ""
      }));
    }

    fetch(`/api/items/${itemId}`)
      .then(res => res.json())
      .then(data => {
        setItem(data);
        
        // After getting item, check if user already claimed it
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          fetch("/api/claims")
            .then(res => res.json())
            .then(claims => {
              if (Array.isArray(claims)) {
                const hasClaimed = claims.some(c => c.itemId === itemId && c.userId === parsedUser._id);
                setAlreadyClaimed(hasClaimed);
              }
            })
            .catch(err => console.error("Failed to fetch claims:", err));
        }
        
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load item details.");
        setLoading(false);
      });
  }, [itemId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !item) return;

    const error = validatePhone(formData.userPhone);
    if (error) {
      setPhoneError(error);
      toast.error(error);
      return;
    }
    setPhoneError("");

    setSubmitting(true);
    try {
      const response = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: item._id,
          userId: user._id,
          ...formData
        })
      });

      if (response.ok) {
        setSubmitted(true);
        toast.success("Claim submitted successfully!");
      } else {
        const errorData = await response.json();
        if (errorData.error === "Duplicate Claim") {
          toast.error(errorData.message);
          // Optionally navigate to dashboard after a delay
          setTimeout(() => navigate("/dashboard"), 3000);
        } else {
          toast.error(errorData.error || "Failed to submit claim. Please try again.");
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <LoadingState variant="skeleton" count={1} className="h-10 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <LoadingState variant="skeleton" count={1} className="h-80" />
          <LoadingState variant="skeleton" count={1} className="lg:col-span-2 h-96" />
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-6">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <AlertCircle size={40} />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">Item not found</h2>
        <p className="text-slate-500">The item you're looking for doesn't exist or has been removed.</p>
        <Button onClick={() => navigate("/search")} variant="outline" className="w-full">
          Back to Search
        </Button>
      </div>
    );
  }

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto bg-white p-10 rounded-3xl border border-slate-200 shadow-2xl text-center space-y-8"
      >
        <div className="w-24 h-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 size={48} />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Claim Submitted!</h2>
          <p className="text-slate-500 leading-relaxed">
            Your claim for <span className="font-bold text-slate-900">{item.name}</span> has been received. Our admin will review your details and schedule a verification meeting soon.
          </p>
        </div>
        <div className="bg-brand-50 p-6 rounded-2xl border border-brand-100 text-left space-y-3">
          <h4 className="text-xs font-bold text-brand-700 uppercase tracking-widest flex items-center gap-2">
            <Info size={14} /> What happens next?
          </h4>
          <ul className="text-xs text-brand-600 space-y-2 list-disc pl-4">
            <li>Admin reviews your verification details.</li>
            <li>If approved, a meeting will be scheduled.</li>
            <li>You'll receive a notification on your dashboard.</li>
          </ul>
        </div>
        <Button 
          onClick={() => navigate("/dashboard")}
          className="w-full py-6 text-lg shadow-xl shadow-brand-100"
        >
          Go to My Dashboard
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8 pb-20"
    >
      <Button 
        variant="ghost" 
        onClick={() => navigate(-1)}
        className="group text-slate-500 hover:text-brand-600"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Item
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Item Preview Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <Card className="p-0 overflow-hidden shadow-xl border-slate-200 sticky top-24">
            <div className="aspect-square bg-slate-100 relative group">
              <img 
                src={item.imageUrl || undefined} 
                alt={item.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4">
                <Badge variant={item.type === 'lost' ? 'danger' : 'success'} className="shadow-lg">
                  {item.type === 'lost' ? 'Lost Item' : 'Found Item'}
                </Badge>
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">{item.name}</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed line-clamp-3">{item.description}</p>
              </div>
              
              <div className="space-y-3 pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold uppercase tracking-widest">Location</span>
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    <MapPin size={12} className="text-brand-500" /> {item.location}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-bold uppercase tracking-widest">Category</span>
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    <Tag size={12} className="text-brand-500" /> {item.category}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card variant="outline" className="bg-slate-900 border-none p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center text-brand-400">
                <ShieldCheck size={24} />
              </div>
              <h4 className="text-lg font-bold">Secure Verification</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your details are only visible to authorized campus security administrators. We never share your contact information with other users.
            </p>
          </Card>
        </aside>

        {/* Claim Form */}
        <div className="lg:col-span-2">
          <Card className="p-10 shadow-2xl shadow-slate-100 border-slate-200">
            <div className="space-y-2 mb-10">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                {item.type === 'lost' ? 'I Found This Item' : 'Verify Ownership'}
              </h2>
              <p className="text-slate-500">
                Please provide your contact details and any information that can help us verify your claim.
              </p>
              {alreadyClaimed && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-amber-800 text-sm font-medium">
                  <AlertCircle size={20} className="shrink-0" />
                  You have already submitted a claim for this item. You can view its status in your dashboard.
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input 
                  label="Full Name"
                  required
                  placeholder="Your name"
                  icon={<UserIcon size={18} />}
                  value={formData.userName}
                  onChange={(e) => setFormData({...formData, userName: e.target.value})}
                />
                <Input 
                  label="Email Address"
                  required
                  type="email"
                  placeholder="your@email.com"
                  icon={<Mail size={18} />}
                  value={formData.userEmail}
                  onChange={(e) => setFormData({...formData, userEmail: e.target.value})}
                />
              </div>

              <Input 
                label="Phone Number"
                required
                type="tel"
                placeholder="10-digit phone number"
                icon={<Phone size={18} />}
                error={phoneError}
                value={formData.userPhone}
                onChange={(e) => {
                  setFormData({...formData, userPhone: e.target.value});
                  if (phoneError) setPhoneError("");
                }}
                onBlur={() => setPhoneError(validatePhone(formData.userPhone))}
              />

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <FileText size={14} /> Verification Details
                </label>
                <div className="relative group">
                  <textarea 
                    required
                    rows={5}
                    placeholder={item.type === 'lost' ? "Where exactly did you find it? Any specific details about the condition?" : "Describe unique markings, contents, or provide proof of ownership (e.g., serial number, photo)."}
                    className="w-full bg-slate-50 border border-slate-200 p-5 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all group-hover:border-slate-300"
                    value={formData.verificationDetails}
                    onChange={(e) => setFormData({...formData, verificationDetails: e.target.value})}
                  />
                </div>
                <p className="text-[10px] text-slate-400 font-medium italic">
                  * This information will be reviewed by the campus security admin for verification.
                </p>
              </div>

              <Button 
                type="submit"
                isLoading={submitting}
                disabled={alreadyClaimed}
                className="w-full py-8 text-lg shadow-xl shadow-brand-100"
              >
                <Send size={20} /> {alreadyClaimed ? "Claim Already Submitted" : "Submit Claim Request"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
