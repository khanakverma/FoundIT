import { useState, useEffect } from "react";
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
  MapPin
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { User, Item, Claim } from "../types";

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
        console.log("Dashboard: Fetching data...");
        const [itemsRes, claimsRes] = await Promise.all([
          fetch("/api/items"),
          fetch("/api/claims")
        ]);
        
        if (!itemsRes.ok) {
          const errText = await itemsRes.text();
          throw new Error(`Items fetch failed (${itemsRes.status}): ${errText}`);
        }
        if (!claimsRes.ok) {
          const errText = await claimsRes.text();
          throw new Error(`Claims fetch failed (${claimsRes.status}): ${errText}`);
        }
        
        const itemsData = await itemsRes.json();
        const claimsData = await claimsRes.json();

        console.log("Dashboard: Data received", { itemsCount: itemsData.length, claimsCount: claimsData.length });

        if (Array.isArray(itemsData)) {
          setItems(itemsData.filter((i: any) => i.reportedBy?._id === user._id || i.reportedBy === user._id));
        }

        if (Array.isArray(claimsData)) {
          setClaims(claimsData.filter((c: any) => c.userId === user._id));
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        toast.error("Failed to load dashboard data. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate]);

  if (!user) return null;

  const stats = [
    { label: "My Reports", value: items.length, icon: <Package size={18} />, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Active Claims", value: claims.filter(c => c.status !== 'approved' && c.status !== 'rejected').length, icon: <Clock size={18} />, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Resolved", value: claims.filter(c => c.status === 'approved').length, icon: <CheckCircle size={18} />, color: "text-green-600", bg: "bg-green-50" },
    { label: "Notifications", value: claims.filter(c => c.status === 'scheduled').length, icon: <Bell size={18} />, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <header className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Dashboard</h1>
          <p className="text-slate-500">Manage your reported items and track your claims.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/report" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2">
            <PlusCircle size={18} /> Report New
          </Link>
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-blue-600 transition-colors shadow-sm">
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className={`${stat.bg} ${stat.color} w-10 h-10 rounded-xl flex items-center justify-center mb-4`}>
              {stat.icon}
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Profile Card */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-3xl border-4 border-white shadow-lg mx-auto mb-6">
              {user.name.charAt(0)}
            </div>
            <h3 className="text-xl font-bold text-slate-900">{user.name}</h3>
            <p className="text-sm text-slate-500 mb-6">{user.email}</p>
            
            <div className="flex items-center justify-center gap-2 bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest w-fit mx-auto border border-blue-100">
              {user.role !== 'admin' && <ShieldCheck size={14} />} {user.role}
            </div>

            <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col gap-3">
              <button className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-all flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <UserIcon size={18} className="text-slate-400" /> Edit Profile
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
              <button className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-all flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell size={18} className="text-slate-400" /> Notifications
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
            </div>
          </div>

          {/* Scheduled Meetings Card */}
          {claims.some(c => c.status === 'scheduled') && (
            <div className="bg-blue-600 text-white p-8 rounded-3xl shadow-xl">
              <h4 className="font-bold mb-4 flex items-center gap-2">
                <Calendar size={18} className="text-blue-200" /> Upcoming Verification
              </h4>
              <div className="space-y-4">
                {claims.filter(c => c.status === 'scheduled').map(claim => (
                  <div key={claim._id} className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                    <p className="text-xs font-bold text-blue-200 uppercase tracking-widest mb-1">{claim.item?.name}</p>
                    <div className="flex items-center gap-2 text-sm font-bold mb-1">
                      <Clock size={14} /> {claim.meetingDate} at {claim.meetingTime}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-blue-100 mb-3">
                      <MapPin size={12} /> {claim.meetingLocation}
                    </div>
                    {claim.adminComments && (
                      <div className="bg-blue-700/50 p-3 rounded-xl border border-blue-400/30">
                        <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-1">Message from Admin:</p>
                        <p className="text-xs text-white leading-relaxed italic">"{claim.adminComments}"</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-400" /> Security Tip
            </h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Always keep your student ID ready when claiming an item. Our security staff will verify your identity and the item details before handover.
            </p>
          </div>
        </div>

        {/* Tables Section */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* My Claims Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">My Claims</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Item</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Meeting</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    [1, 2].map(i => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={3} className="px-6 py-8 bg-white h-4"></td>
                      </tr>
                    ))
                  ) : claims.length > 0 ? (
                    claims.map((claim) => (
                      <tr key={claim._id} className="hover:bg-slate-50 transition-colors">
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
                              <p className="text-[10px] text-slate-500">{claim.item?.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            claim.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                            claim.status === 'scheduled' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                            claim.status === 'approved' ? 'bg-green-50 text-green-600 border-green-100' :
                            'bg-red-50 text-red-600 border-red-100'
                          }`}>
                            {claim.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {claim.status === 'scheduled' ? (
                            <div className="text-[10px] text-slate-600">
                              <p className="font-bold">{claim.meetingDate}</p>
                              <p>{claim.meetingTime}</p>
                              {claim.adminComments && (
                                <p className="text-[9px] text-blue-600 italic mt-1 line-clamp-1" title={claim.adminComments}>
                                  "{claim.adminComments}"
                                </p>
                              )}
                            </div>
                          ) : (
                            <p className="text-[10px] text-slate-400">Not scheduled</p>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-slate-400 text-sm">
                        No claims submitted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* My Reports Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">My Reported Items</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Item</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    [1, 2].map(i => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={4} className="px-6 py-8 bg-white h-4"></td>
                      </tr>
                    ))
                  ) : items.length > 0 ? (
                    items.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                              <img 
                                src={item.imageUrl || undefined} 
                                alt={item.name} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{item.name}</p>
                              <div className="flex items-center gap-1 text-[10px] text-slate-500">
                                <span>{item.category}</span>
                                {item.roomFloor && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="flex items-center gap-0.5"><MapPin size={8} /> {item.roomFloor}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            item.type === 'lost' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
                          }`}>
                            {item.type}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 capitalize">
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              item.status === 'reported' ? 'bg-blue-500' : 
                              item.status === 'verified' ? 'bg-amber-500' : 
                              'bg-green-500'
                            }`}></div>
                            {item.status}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</p>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <Package size={32} />
                          <p className="text-sm">You haven't reported any items yet.</p>
                          <Link to="/report" className="text-blue-600 text-xs font-bold hover:underline mt-2">Report an item now</Link>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
