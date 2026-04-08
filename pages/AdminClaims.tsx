import React, { useState, useEffect } from "react";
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
  User as UserIcon,
  Mail,
  Phone,
  MessageSquare,
  AlertCircle,
  Check,
  X,
  Package,
  Building2,
  ChevronRight,
  ShieldCheck,
  Trash2,
  CalendarCheck
} from "lucide-react";
import { toast } from "sonner";
import { Claim, Item } from "../types";

// UI Components
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { Input } from "../components/ui/Input";
import { LoadingState } from "../components/ui/LoadingState";
import { EmptyState } from "../components/ui/EmptyState";
import { cn } from "../lib/utils";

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

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/claims");
      const data = await response.json();
      setClaims(data);
    } catch (err) {
      console.error("Failed to fetch claims", err);
      toast.error("Failed to load claims database.");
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
        toast.success(`Claim ${status} successfully!`);
        fetchClaims();
        setSelectedClaim(null);
        setShowScheduleModal(false);
      }
    } catch (err) {
      console.error("Failed to update claim", err);
      toast.error("Failed to update claim status.");
    }
  };

  const handleDeleteClaim = async (claimId: string) => {
    try {
      const response = await fetch(`/api/claims/${claimId}`, {
        method: "DELETE"
      });
      
      if (response.ok) {
        toast.success("Claim rejected and removed.");
        fetchClaims();
        setSelectedClaim(null);
        setShowDeleteConfirm(false);
      }
    } catch (err) {
      console.error("Failed to delete claim", err);
      toast.error("Failed to delete claim.");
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-8 pb-20"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="danger" className="mb-2">Admin Control Panel</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Manage Claims</h1>
          <p className="text-slate-500 max-w-md">Review verification requests, verify ownership, and schedule meetings.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search claims..."
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all w-64 shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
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
        <LoadingState variant="skeleton" count={5} className="space-y-4" />
      ) : filteredClaims.length > 0 ? (
        <Card className="overflow-hidden p-0 border-slate-200 shadow-xl shadow-slate-100">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Item Information</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Claimant Details</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Submission Date</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredClaims.map((claim) => (
                  <tr key={claim._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-slate-100 rounded-xl overflow-hidden shadow-inner shrink-0">
                          <img 
                            src={claim.item?.imageUrl || undefined} 
                            alt={claim.item?.name} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{claim.item?.name}</p>
                          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{claim.item?.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <p className="text-sm font-bold text-slate-900">{claim.userName}</p>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Mail size={10} /> {claim.userEmail}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <Calendar size={14} className="text-slate-300" />
                        {new Date(claim.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <Badge 
                        variant={
                          claim.status === 'pending' ? 'warning' :
                          claim.status === 'scheduled' ? 'info' :
                          claim.status === 'approved' ? 'success' : 'danger'
                        }
                      >
                        {claim.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setSelectedClaim(claim)}
                        className="rounded-xl hover:bg-brand-50 hover:text-brand-600"
                      >
                        <ChevronRight size={20} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState 
          title="No claims found" 
          description="There are no claims matching your current filters."
          action={{ label: "Clear Filters", onClick: () => {
            setSearchTerm("");
            setFilterStatus("all");
          }}}
        />
      )}

      {/* Claim Detail Modal */}
      <Modal
        isOpen={!!selectedClaim}
        onClose={() => setSelectedClaim(null)}
        title="Claim Verification"
        size="lg"
        footer={
          <div className="flex w-full items-center justify-between gap-4">
            <Button 
              variant="danger" 
              className="bg-red-50 text-red-600 hover:bg-red-100 border-none"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 size={18} /> Reject Claim
            </Button>
            <div className="flex gap-3">
              {selectedClaim?.status !== "scheduled" && selectedClaim?.status !== "approved" && (
                <Button 
                  onClick={() => setShowScheduleModal(true)}
                  className="shadow-lg shadow-brand-100"
                >
                  <CalendarCheck size={18} /> Schedule Meeting
                </Button>
              )}
              {selectedClaim?.status === "scheduled" && (
                <Button 
                  variant="success"
                  onClick={() => selectedClaim && handleUpdateStatus(selectedClaim._id, "approved")}
                  className="shadow-lg shadow-green-100"
                >
                  <CheckCircle2 size={18} /> Approve & Verify
                </Button>
              )}
            </div>
          </div>
        }
      >
        {selectedClaim && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <section>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Claimant Information</p>
                  <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-brand-600 shadow-sm">
                        <UserIcon size={16} />
                      </div>
                      {selectedClaim.userName}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-brand-600 shadow-sm">
                        <Mail size={16} />
                      </div>
                      {selectedClaim.userEmail}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-brand-600 shadow-sm">
                        <Phone size={16} />
                      </div>
                      {selectedClaim.userPhone}
                    </div>
                  </div>
                </section>

                <section>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Verification Details</p>
                  <div className="bg-brand-50/50 p-5 rounded-2xl border border-brand-100">
                    <p className="text-sm text-slate-700 leading-relaxed italic">
                      "{selectedClaim.verificationDetails}"
                    </p>
                  </div>
                </section>
              </div>

              <div className="space-y-6">
                <section>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Item Reference</p>
                  <Card className="p-4 bg-slate-900 text-white border-none shadow-xl">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 bg-white/10 rounded-xl overflow-hidden shrink-0">
                        <img 
                          src={selectedClaim.item?.imageUrl || undefined} 
                          alt={selectedClaim.item?.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{selectedClaim.item?.name}</p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                          <MapPin size={12} className="text-brand-400" />
                          <span className="truncate">{selectedClaim.item?.location}</span>
                        </div>
                        <Badge variant="info" className="mt-2 bg-brand-500/20 text-brand-300 border-none">
                          {selectedClaim.item?.type}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                </section>

                {selectedClaim.status === "scheduled" && (
                  <section>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Meeting Schedule</p>
                    <div className="bg-green-50 p-5 rounded-2xl border border-green-100 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-green-600 shadow-sm">
                          <CalendarCheck size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-green-900">{selectedClaim.meetingDate}</p>
                          <p className="text-xs text-green-600">{selectedClaim.meetingTime}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-green-700 bg-white/50 p-2 rounded-lg">
                        <MapPin size={14} /> {selectedClaim.meetingLocation}
                      </div>
                      {selectedClaim.adminComments && (
                        <div className="pt-3 border-t border-green-200">
                          <p className="text-[10px] font-bold text-green-800 uppercase tracking-widest mb-1">Admin Note:</p>
                          <p className="text-xs text-green-700 italic">"{selectedClaim.adminComments}"</p>
                        </div>
                      )}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule Meeting Modal */}
      <Modal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title="Schedule Verification"
        size="md"
        footer={
          <div className="flex w-full gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowScheduleModal(false)}>
              Cancel
            </Button>
            <Button 
              className="flex-1"
              onClick={() => {
                const { meetingDate, meetingTime, meetingLocation, adminComments } = scheduleData;
                if (!meetingDate || !meetingTime || !meetingLocation || !adminComments) {
                  setValidationError("All fields are required.");
                  return;
                }

                // Date validation
                const selectedDate = new Date(meetingDate);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) {
                  setValidationError("Meeting date cannot be in the past.");
                  return;
                }

                // Time validation (9am to 6pm)
                const [hours, minutes] = meetingTime.split(':').map(Number);
                if (hours < 9 || hours > 18 || (hours === 18 && minutes > 0)) {
                  setValidationError("Meetings must be scheduled between 9:00 AM and 6:00 PM.");
                  return;
                }

                if (selectedClaim) handleUpdateStatus(selectedClaim._id, "scheduled", scheduleData);
              }}
            >
              Confirm Schedule
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          {validationError && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
              <AlertCircle size={16} /> {validationError}
            </div>
          )}
          <div className="grid grid-cols-2 gap-6">
            <Input 
              label="Meeting Date"
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={scheduleData.meetingDate}
              onChange={(e) => setScheduleData({...scheduleData, meetingDate: e.target.value})}
            />
            <Input 
              label="Meeting Time"
              type="time"
              min="09:00"
              max="18:00"
              value={scheduleData.meetingTime}
              onChange={(e) => setScheduleData({...scheduleData, meetingTime: e.target.value})}
            />
          </div>
          <Input 
            label="Location"
            value={scheduleData.meetingLocation}
            onChange={(e) => setScheduleData({...scheduleData, meetingLocation: e.target.value})}
          />
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Admin Comments</label>
            <textarea 
              rows={3}
              placeholder="Instructions for the claimant..."
              className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all"
              value={scheduleData.adminComments}
              onChange={(e) => setScheduleData({...scheduleData, adminComments: e.target.value})}
            />
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Confirm Rejection"
        size="sm"
        footer={
          <div className="flex w-full gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button 
              variant="danger" 
              className="flex-1"
              onClick={() => selectedClaim && handleDeleteClaim(selectedClaim._id)}
            >
              Reject & Delete
            </Button>
          </div>
        }
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle size={32} />
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Are you sure you want to reject and delete the claim for <strong>{selectedClaim?.item?.name}</strong>? This action cannot be undone.
          </p>
        </div>
      </Modal>
    </motion.div>
  );
}
