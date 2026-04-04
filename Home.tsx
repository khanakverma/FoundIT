import React, { useState, useEffect } from "react";
import $ from "jquery";
import { motion } from "motion/react";
import { 
  Search, 
  PlusCircle, 
  Clock, 
  CheckCircle, 
  Shield, 
  ArrowRight,
  TrendingUp,
  Users,
  AlertCircle,
  Package
} from "lucide-react";
import { Link } from "react-router-dom";
import { User, Item } from "../types";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState({
    itemsReported: 0,
    successfullyReturned: 0,
    activeUsers: 0,
    pendingClaims: 0
  });

  useEffect(() => {
    const savedUser = localStorage.getItem("foundit_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // Module 2: Client-side Scripting with JQuery
    $("#welcome-header").hide().fadeIn(2000);

    // Fetch stats
    fetch("/api/stats")
      .then(res => res.json())
      .then(data => {
        setStatsData(data);
      })
      .catch(err => console.error("Error fetching stats:", err));

    fetch("/api/items")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setRecentItems(data.slice(0, 4));
        } else {
          console.error("Expected array from /api/items, got:", data);
          setRecentItems([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const stats = [
    { label: "Items Reported", value: statsData.itemsReported.toString(), icon: <TrendingUp size={20} />, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Successfully Returned", value: statsData.successfullyReturned.toString(), icon: <CheckCircle size={20} />, color: "text-green-600", bg: "bg-green-50" },
    { label: "Active Users", value: statsData.activeUsers.toString(), icon: <Users size={20} />, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Pending Claims", value: statsData.pendingClaims.toString(), icon: <Clock size={20} />, color: "text-amber-600", bg: "bg-amber-50" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full"
    >
      <header className="mb-10">
        <h1 id="welcome-header" className="text-3xl font-bold text-slate-900 mb-2">Welcome to FoundIT</h1>
        <p className="text-slate-500 max-w-2xl">
          The official campus lost and found management system. Report lost items, search for found belongings, and track your claims with AI-powered assistance.
        </p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={`${stat.bg} ${stat.color} w-10 h-10 rounded-xl flex items-center justify-center mb-4`}>
              {stat.icon}
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Quick Actions */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Quick Actions</h2>
          <Link to="/report" className="group bg-blue-600 text-white p-6 rounded-2xl shadow-lg shadow-blue-100 flex items-center justify-between hover:bg-blue-700 transition-all">
            <div>
              <h3 className="font-bold text-lg">Report Lost Item</h3>
              <p className="text-blue-100 text-sm">Found something? Help someone find it.</p>
            </div>
            <PlusCircle className="group-hover:rotate-90 transition-transform" size={28} />
          </Link>
          <Link to="/search" className="group bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center justify-between hover:border-blue-300 transition-all">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Search Database</h3>
              <p className="text-slate-500 text-sm">Browse all reported items on campus.</p>
            </div>
            <Search className="text-blue-600 group-hover:scale-110 transition-transform" size={28} />
          </Link>

          {user?.role !== 'admin' && (
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg flex flex-col gap-4">
              <div className="flex items-center gap-2 text-blue-400">
                <Shield size={20} />
                <span className="text-xs font-bold uppercase tracking-widest">Security Notice</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Always verify item details with the security office before handing over any belongings. FoundIT uses AI to help verify claims, but human verification is mandatory.
              </p>
            </div>
          )}
        </div>

        {/* Recent Items */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Recently Reported</h2>
            <Link to="/search" className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:underline">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white h-48 rounded-2xl border border-slate-100 animate-pulse"></div>
              ))}
            </div>
          ) : recentItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentItems.map((item) => (
                <motion.div 
                  key={item._id}
                  whileHover={{ y: -4 }}
                  className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-3 group"
                >
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-100">
                    <img 
                      src={item.imageUrl || undefined} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm ${
                        item.type === 'lost' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                      }`}>
                        {item.type}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">{item.name}</h4>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 shrink-0">
                      <Clock size={12} /> {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1 h-8">{item.description}</p>
                  
                  <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600 flex items-center gap-1 truncate">
                      <AlertCircle size={12} className="text-blue-500" /> {item.location}
                    </span>
                    <Link to={`/search?id=${item._id}`} className="text-blue-600 text-xs font-bold hover:underline shrink-0">Details</Link>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center">
              <Package className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-500">No items reported yet.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
