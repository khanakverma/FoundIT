import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Package, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  PlusCircle,
  Search,
  ShieldCheck,
  User as UserIcon,
  Settings,
  Bell,
  Calendar,
  MapPin,
  Mail,
  ExternalLink
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { User, Item, Claim } from "../types";

// UI Components
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { LoadingState } from "../components/ui/LoadingState";
import { EmptyState } from "../components/ui/EmptyState";
import { cn } from "../lib/utils";

interface DashboardProps {
  user: User | null;
}

interface PopulatedClaim extends Claim {
  item: Item;
}

export default function Dashboard({ user }: DashboardProps) {
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [claims, setClaims] = useState<PopulatedClaim[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [itemsRes, claimsRes] = await Promise.all([
          fetch("/api/items"),
          fetch("/api/claims")
        ]);
        
        if (!itemsRes.ok || !claimsRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }
        
        const itemsData = await itemsRes.json();
        const claimsData = await claimsRes.json();

        if (Array.isArray(itemsData)) {
          setItems(itemsData.filter((i: any) => i.reportedBy?._id === user._id || i.reportedBy === user._id));
        }

        if (Array.isArray(claimsData)) {
          setClaims(claimsData.filter((c: any) => c.userId === user._id));
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        toast.error("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate]);

  if (!user) return null;

  const stats = [
    { label: "My Reports", value: items.length, icon: Package, variant: "info" as const },
    { label: "Active Claims", value: claims.filter(c => c.status !== 'approved' && c.status !== 'rejected').length, icon: Clock, variant: "warning" as const },
    { label: "Resolved", value: claims.filter(c => c.status === 'approved').length, icon: CheckCircle, variant: "success" as const },
    { label: "Alerts", value: claims.filter(c => c.status === 'scheduled').length, icon: Bell, variant: "secondary" as const },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-10 pb-20"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="info" className="mb-2">User Dashboard</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-slate-500 max-w-md">Track your reported items and manage your claims in one place.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/report">
            <Button className="shadow-lg shadow-brand-100">
              <PlusCircle size={18} /> Report New Item
            </Button>
          </Link>
          <Button variant="outline" size="icon" className="rounded-xl">
            <Settings size={20} />
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} hover className="p-6 flex flex-col gap-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm",
              stat.variant === "info" && "bg-blue-50 text-blue-600",
              stat.variant === "success" && "bg-green-50 text-green-600",
              stat.variant === "secondary" && "bg-slate-100 text-slate-600",
              stat.variant === "warning" && "bg-amber-50 text-amber-600",
            )}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-3xl font-extrabold text-slate-900">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Profile & Alerts */}
        <aside className="space-y-8">
          <Card className="p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-brand-600/5 -z-10" />
            <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center text-brand-600 font-display font-black text-4xl border-4 border-white shadow-2xl mx-auto mb-6 relative">
              {user.name.charAt(0)}
              <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 border-4 border-white rounded-full" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">{user.name}</h3>
            <div className="flex items-center justify-center gap-2 text-slate-500 text-sm mb-6">
              <Mail size={14} /> {user.email}
            </div>
            
            <Badge variant="info" className="px-4 py-1 text-[10px] tracking-widest uppercase mb-8">
              {user.role} Account
            </Badge>
          </Card>

          {/* Scheduled Meetings */}
          {claims.some(c => c.status === 'scheduled') && (
            <Card className="bg-brand-600 text-white border-none shadow-2xl shadow-brand-100 p-8">
              <h4 className="font-bold mb-6 flex items-center gap-2 text-lg">
                <Calendar size={20} className="text-brand-300" /> Upcoming Meetings
              </h4>
              <div className="space-y-6">
                {claims.filter(c => c.status === 'scheduled').map(claim => (
                  <div key={claim._id} className="bg-white/10 p-5 rounded-2xl border border-white/10 backdrop-blur-sm space-y-4">
                    <div>
                      <p className="text-[10px] font-bold text-brand-200 uppercase tracking-widest mb-1">{claim.item?.name}</p>
                      <div className="flex items-center gap-2 text-lg font-bold">
                        <Clock size={18} className="text-brand-300" /> {claim.meetingTime}
                      </div>
                      <p className="text-sm font-medium text-brand-100">{claim.meetingDate}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-brand-200">
                      <MapPin size={14} /> {claim.meetingLocation}
                    </div>

                    {claim.adminComments && (
                      <div className="bg-brand-700/50 p-4 rounded-xl border border-brand-400/30">
                        <p className="text-[10px] font-bold text-brand-300 uppercase tracking-widest mb-1">Admin Message</p>
                        <p className="text-xs italic text-white leading-relaxed">"{claim.adminComments}"</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card variant="outline" className="bg-slate-900 border-none p-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
                <ShieldCheck size={24} />
              </div>
              <h4 className="text-lg font-bold">Verification Tip</h4>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              When meeting for verification, please bring your student ID and any proof of ownership (like photos or receipts) to speed up the process.
            </p>
          </Card>
        </aside>

        {/* Right Column: Tables */}
        <div className="lg:col-span-2 space-y-10">
          {/* My Claims Table */}
          <Card className="overflow-hidden p-0">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-lg">My Claims</h3>
              <Badge variant="secondary">{claims.length} Total</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Item</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Meeting Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <LoadingState variant="skeleton" count={2} />
                  ) : claims.length > 0 ? (
                    claims.map((claim) => (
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
                        <td className="px-6 py-5">
                          {claim.status === 'scheduled' ? (
                            <div className="space-y-1">
                              <p className="text-xs font-bold text-slate-700">{claim.meetingDate}</p>
                              <p className="text-[10px] text-slate-500">{claim.meetingTime}</p>
                            </div>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Not Scheduled</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3}>
                        <EmptyState 
                          title="No claims yet" 
                          description="You haven't claimed any items. Found something? Search the database!"
                          className="py-12"
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* My Reports Table */}
          <Card className="overflow-hidden p-0">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-lg">My Reported Items</h3>
              <Badge variant="secondary">{items.length} Total</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Item</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <LoadingState variant="skeleton" count={2} />
                  ) : items.length > 0 ? (
                    items.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-slate-100 rounded-xl overflow-hidden shadow-inner shrink-0">
                              <img 
                                src={item.imageUrl || undefined} 
                                alt={item.name} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                                <span>{item.category}</span>
                                {item.roomFloor && (
                                  <>
                                    <span className="text-slate-200">•</span>
                                    <span className="flex items-center gap-1"><MapPin size={10} /> {item.roomFloor}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <Badge variant={item.type === 'lost' ? 'danger' : 'success'}>
                            {item.type}
                          </Badge>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <div className={cn(
                              "w-2 h-2 rounded-full",
                              item.status === 'reported' ? 'bg-blue-500' : 
                              item.status === 'verified' ? 'bg-amber-500' : 'bg-green-500'
                            )} />
                            <span className="text-xs font-bold text-slate-700 capitalize">{item.status}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <p className="text-xs font-medium text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</p>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4}>
                        <EmptyState 
                          title="No reports yet" 
                          description="You haven't reported any lost or found items."
                          action={{ label: "Report Now", onClick: () => navigate("/report") }}
                          className="py-12"
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
