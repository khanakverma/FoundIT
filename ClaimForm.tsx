import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { 
  ArrowLeft, 
  Send, 
  User, 
  Mail, 
  Phone, 
  FileText, 
  CheckCircle2,
  Package,
  AlertCircle
} from "lucide-react";
import { Item, User as UserType } from "../types";

export default function ClaimForm() {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);

  const [formData, setFormData] = useState({
    userName: "",
    userEmail: "",
    userPhone: "",
    verificationDetails: ""
  });
  const [phoneError, setPhoneError] = useState("");

  const validatePhone = (phone: string) => {
    const phoneRegex = /^\d{10}$/;
    if (!phone) return "Phone number is required";
    if (!phoneRegex.test(phone)) return "Phone number must be exactly 10 digits";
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
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [itemId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !item) return;

    const error = validatePhone(formData.userPhone);
    if (error) {
      setPhoneError(error);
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
      } else {
        alert("Failed to submit claim. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-900">Item not found</h2>
        <button 
          onClick={() => navigate("/search")}
          className="mt-4 text-blue-600 font-bold hover:underline"
        >
          Back to Search
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto bg-white p-10 rounded-3xl border border-slate-200 shadow-xl text-center"
      >
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Claim Submitted!</h2>
        <p className="text-slate-500 mb-8">
          Your claim for <strong>{item.name}</strong> has been received. Our admin will review your details and schedule a verification meeting soon.
        </p>
        <button 
          onClick={() => navigate("/dashboard")}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
        >
          Go to My Dashboard
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 transition-colors"
      >
        <ArrowLeft size={18} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Package size={18} className="text-blue-600" /> Item Details
            </h3>
            <div className="bg-blue-50 p-6 rounded-xl flex flex-col items-center justify-center text-blue-600 mb-4">
              <Package size={48} />
            </div>
            <h4 className="font-bold text-slate-900">{item.name}</h4>
            <p className="text-xs text-slate-500 mt-1">{item.description}</p>
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Location:</span>
                <span className="font-medium text-slate-700">{item.location}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Category:</span>
                <span className="font-medium text-slate-700">{item.category}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {item.type === 'lost' ? 'I Found This Item' : 'This Item is Mine'}
            </h2>
            <p className="text-slate-500 mb-8">
              Please provide your contact details and any information that can help us verify your claim.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      required
                      type="text" 
                      placeholder="Your name"
                      className="w-full bg-slate-50 border border-slate-200 pl-10 pr-3 py-3 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={formData.userName}
                      onChange={(e) => setFormData({...formData, userName: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      required
                      type="email" 
                      placeholder="your@email.com"
                      className="w-full bg-slate-50 border border-slate-200 pl-10 pr-3 py-3 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={formData.userEmail}
                      onChange={(e) => setFormData({...formData, userEmail: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <Phone size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${phoneError ? 'text-red-400' : 'text-slate-400'}`} />
                  <input 
                    required
                    type="tel" 
                    placeholder="10-digit phone number"
                    className={`w-full bg-slate-50 border ${phoneError ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'} pl-10 pr-3 py-3 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                    value={formData.userPhone}
                    onChange={(e) => {
                      setFormData({...formData, userPhone: e.target.value});
                      if (phoneError) setPhoneError("");
                    }}
                    onBlur={() => setPhoneError(validatePhone(formData.userPhone))}
                  />
                </div>
                {phoneError && (
                  <p className="text-[10px] text-red-500 font-medium flex items-center gap-1">
                    <AlertCircle size={10} /> {phoneError}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Verification Details</label>
                <div className="relative">
                  <FileText size={16} className="absolute left-3 top-4 text-slate-400" />
                  <textarea 
                    required
                    rows={4}
                    placeholder={item.type === 'lost' ? "Where exactly did you find it? Any specific details about the condition?" : "Describe unique markings, contents, or provide proof of ownership (e.g., serial number, photo)."}
                    className="w-full bg-slate-50 border border-slate-200 pl-10 pr-3 py-3 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={formData.verificationDetails}
                    onChange={(e) => setFormData({...formData, verificationDetails: e.target.value})}
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  This information will be reviewed by the campus security admin.
                </p>
              </div>

              <button 
                disabled={submitting}
                type="submit"
                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Send size={18} /> Submit Claim
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
