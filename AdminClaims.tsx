import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  MoreVertical, 
  ExternalLink,
  Search,
  Filter,
  User,
  Mail,
  Phone,
  MessageSquare,
  AlertCircle,
  Check,
  X,
  Package,
  Building2
} from "lucide-react";
import { Claim, Item } from "../types";

interface PopulatedClaim extends Claim {
  item: Item;
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
}

export default function AdminClaims() {
  const [claims, setClaims] = useState<PopulatedClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedClaim, setSelectedClaim] = useState<PopulatedClaim | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [scheduleData, setScheduleData] = useState({
    meetingDate: "",
    meetingTime: "",
    meetingLocation: "Campus Security Office (Main Gate)",
    adminComments: ""
  });

  useEffect(() => {
    fetchClaims();
  }, []);

  useEffect(() => {
    if (!showScheduleModal) {
      setValidationError("");
    }
  }, [showScheduleModal]);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/claims");
      const data = await response.json();
      setClaims(data);
    } catch (err) {
      console.error("Failed to fetch claims", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (claimId: string, status: string, additionalData = {}) => {
    try {
      const response = await fetch(`/api/claims/${claimId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, ...additionalData })
      });
      
      if (response.ok) {
        fetchClaims();
        setSelectedClaim(null);
        setShowScheduleModal(false);
      }
    } catch (err) {
      console.error("Failed to update claim", err);
    }
  };

  const handleDeleteClaim = async (claimId: string) => {
    try {
      const response = await fetch(`/api/claims/${claimId}`, {
        method: "DELETE"
      });
      
      if (response.ok) {
        fetchClaims();
        setSelectedClaim(null);
        setShowDeleteConfirm(false);
      }
    } catch (err) {
      console.error("Failed to delete claim", err);
    }
  };

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = 
      claim.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.item?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.verificationDetails.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || claim.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-amber-50 text-amber-600 border-amber-100";
      case "scheduled": return "bg-blue-50 text-blue-600 border-blue-100";
      case "approved": return "bg-green-50 text-green-600 border-green-100";
      case "rejected": return "bg-red-50 text-red-600 border-red-100";
      default: return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full"
    >
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Claims</h1>
          <p className="text-slate-500">Review verification requests and schedule meetings.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm outline-none"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="scheduled">Scheduled</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white h-24 rounded-2xl border border-slate-100 animate-pulse"></div>
          ))}
        </div>
      ) : filteredClaims.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Item</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Claimant</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClaims.map((claim) => (
                <tr key={claim._id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={claim.item?.imageUrl || undefined} 
                          alt={claim.item?.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{claim.item?.name}</p>
                        <p className="text-[10px] text-slate-500 capitalize">{claim.item?.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-slate-900">{claim.userName}</p>
                    <p className="text-[10px] text-slate-500">{claim.userEmail}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-600">{new Date(claim.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getStatusColor(claim.status)}`}>
                      {claim.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedClaim(claim)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    >
                      <ExternalLink size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white p-20 rounded-3xl border border-dashed border-slate-300 text-center">
          <AlertCircle className="mx-auto text-slate-200 mb-4" size={64} />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No claims found</h3>
          <p className="text-slate-500">There are no pending claims to manage at the moment.</p>
        </div>
      )}

      {/* Claim Detail Modal */}
      <AnimatePresence>
        {selectedClaim && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedClaim(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden relative z-10"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Claim Details</h2>
                  <p className="text-xs text-slate-500">Submitted on {new Date(selectedClaim.createdAt).toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => setSelectedClaim(null)}
                  className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-6">
                  <section>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Claimant Information</h3>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3 text-sm">
                        <User size={16} className="text-blue-500" />
                        <span className="font-medium">{selectedClaim.userName}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Mail size={16} className="text-blue-500" />
                        <span className="font-medium">{selectedClaim.userEmail}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Phone size={16} className="text-blue-500" />
                        <span className="font-medium">{selectedClaim.userPhone}</span>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Verification Details</h3>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-sm text-slate-600 leading-relaxed italic">
                        "{selectedClaim.verificationDetails}"
                      </p>
                    </div>
                  </section>
                </div>

                <div className="flex flex-col gap-6">
                  <section>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Item Information</h3>
                    <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                      <div className="w-20 h-20 bg-white rounded-xl flex-shrink-0 shadow-sm overflow-hidden">
                        <img 
                          src={selectedClaim.item?.imageUrl || undefined} 
                          alt={selectedClaim.item?.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-blue-900">{selectedClaim.item?.name}</p>
                        <p className="text-xs text-blue-600 flex items-center gap-1">
                          <MapPin size={10} /> {selectedClaim.item?.location}
                          {selectedClaim.item?.roomFloor && (
                            <>
                              <span className="text-blue-300">•</span>
                              <Building2 size={10} /> {selectedClaim.item?.roomFloor}
                            </>
                          )}
                        </p>
                        <p className="text-[10px] text-blue-400 mt-1 uppercase font-bold">{selectedClaim.item?.type}</p>
                      </div>
                    </div>
                  </section>

                  {selectedClaim.status === "scheduled" && (
                    <section>
                      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Meeting Schedule</h3>
                      <div className="bg-green-50 p-4 rounded-2xl border border-green-100 flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-sm text-green-700 font-bold">
                          <Calendar size={14} /> {selectedClaim.meetingDate} at {selectedClaim.meetingTime}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-green-600">
                          <MapPin size={12} /> {selectedClaim.meetingLocation}
                        </div>
                        {selectedClaim.adminComments && (
                          <div className="mt-2 pt-2 border-t border-green-200">
                            <p className="text-[10px] font-bold text-green-700 uppercase tracking-widest mb-1">Admin Message:</p>
                            <p className="text-xs text-green-600 italic">"{selectedClaim.adminComments}"</p>
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2 text-red-600 font-bold text-sm hover:bg-red-50 rounded-xl transition-all"
                  >
                    Reject & Delete Claim
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  {selectedClaim.status !== "scheduled" && selectedClaim.status !== "approved" && (
                    <button 
                      onClick={() => setShowScheduleModal(true)}
                      className="px-6 py-2 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2"
                    >
                      <Calendar size={16} /> Schedule Verification
                    </button>
                  )}
                  {selectedClaim.status === "scheduled" && (
                    <button 
                      onClick={() => handleUpdateStatus(selectedClaim._id, "approved")}
                      className="px-6 py-2 bg-green-600 text-white font-bold text-sm rounded-xl hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center gap-2"
                    >
                      <CheckCircle2 size={16} /> Approve & Verify
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Schedule Meeting Modal */}
      <AnimatePresence>
        {showScheduleModal && selectedClaim && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowScheduleModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden relative z-10"
            >
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Schedule Meeting</h2>
                <p className="text-xs text-slate-500">Set a time to verify the claim with {selectedClaim.userName}.</p>
              </div>

              <div className="p-6 flex flex-col gap-4">
                {validationError && (
                  <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl text-xs font-medium flex items-center gap-2">
                    <AlertCircle size={14} /> {validationError}
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Meeting Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    value={scheduleData.meetingDate}
                    onChange={(e) => setScheduleData({...scheduleData, meetingDate: e.target.value})}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Meeting Time</label>
                  <input 
                    type="time" 
                    className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    value={scheduleData.meetingTime}
                    onChange={(e) => setScheduleData({...scheduleData, meetingTime: e.target.value})}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    value={scheduleData.meetingLocation}
                    onChange={(e) => setScheduleData({...scheduleData, meetingLocation: e.target.value})}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Admin Comments</label>
                  <textarea 
                    rows={3}
                    placeholder="Any specific instructions for the claimant..."
                    className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    value={scheduleData.adminComments}
                    onChange={(e) => setScheduleData({...scheduleData, adminComments: e.target.value})}
                  />
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button 
                  onClick={() => setShowScheduleModal(false)}
                  className="flex-1 px-4 py-3 text-slate-600 font-bold text-sm hover:bg-slate-100 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    const error = (() => {
                      const { meetingDate, meetingTime, meetingLocation, adminComments } = scheduleData;
                      if (!meetingDate || !meetingTime || !meetingLocation || !adminComments) {
                        return "All fields are required.";
                      }

                      const now = new Date();
                      const todayStr = now.toISOString().split('T')[0];
                      
                      if (meetingDate < todayStr) {
                        return "Meeting date cannot be in the past.";
                      }

                      if (meetingDate === todayStr && now.getHours() >= 18) {
                        return "It's past 6:00 PM. Please schedule for a future date.";
                      }

                      const [hours, minutes] = meetingTime.split(':').map(Number);
                      const timeInMinutes = hours * 60 + minutes;
                      const startLimit = 9 * 60; // 9:00 AM
                      const endLimit = 18 * 60; // 6:00 PM
                      
                      if (timeInMinutes < startLimit || timeInMinutes > endLimit) {
                        return "Meeting time must be between 9:00 AM and 6:00 PM.";
                      }

                      if (meetingDate === todayStr) {
                        const currentMinutes = now.getHours() * 60 + now.getMinutes();
                        if (timeInMinutes <= currentMinutes) {
                          return "Meeting time must be in the future.";
                        }
                      }

                      return "";
                    })();

                    if (error) {
                      setValidationError(error);
                      return;
                    }
                    handleUpdateStatus(selectedClaim._id, "scheduled", scheduleData);
                  }}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                >
                  Confirm Schedule
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && selectedClaim && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden relative z-10 p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={32} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Confirm Rejection</h2>
              <p className="text-sm text-slate-500 mb-8">
                Are you sure you want to reject and delete the claim for <strong>{selectedClaim.item?.name}</strong>? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-3 text-slate-600 font-bold text-sm hover:bg-slate-100 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleDeleteClaim(selectedClaim._id)}
                  className="flex-1 px-4 py-3 bg-red-600 text-white font-bold text-sm rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Reject & Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
