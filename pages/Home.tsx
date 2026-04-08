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
  Package,
  MapPin,
  ChevronRight
} from "lucide-react";
import { Link } from "react-router-dom";
import { User, Item } from "../types";
import { cn } from "../lib/utils";

// UI Components
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { LoadingState } from "../components/ui/LoadingState";
import { EmptyState } from "../components/ui/EmptyState";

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
    { label: "Items Reported", value: statsData.itemsReported, icon: TrendingUp, variant: "info" as const },
    { label: "Successfully Returned", value: statsData.successfullyReturned, icon: CheckCircle, variant: "success" as const },
    { label: "Active Users", value: statsData.activeUsers, icon: Users, variant: "secondary" as const },
    { label: "Pending Claims", value: statsData.pendingClaims, icon: Clock, variant: "warning" as const },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full space-y-12 pb-20"
    >
      {/* Hero Section */}
      <header className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 md:p-16 text-white shadow-2xl shadow-slate-200">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-600/20 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Badge variant="info" className="mb-6 bg-brand-500/20 text-brand-300 border-brand-500/30">
              Campus Security Official System
            </Badge>
            <h1 id="welcome-header" className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
              Lost it? <span className="text-brand-400">FoundIT.</span>
            </h1>
            <p className="text-lg text-slate-300 mb-10 leading-relaxed">
              The official campus management system for lost and found belongings. 
              Report items, search the database, and track claims with AI-powered verification.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/report">
                <Button size="lg" className="bg-brand-600 hover:bg-brand-700">
                  Report an Item <PlusCircle size={20} />
                </Button>
              </Link>
              <Link to="/search">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                  Search Database <Search size={20} />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-brand-400/5 rounded-full blur-3xl" />
      </header>

      {/* Stats Grid */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              hover
              className="flex flex-col gap-4"
            >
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
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</p>
                <h3 className="text-3xl font-extrabold text-slate-900">{stat.value}</h3>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Recent Items */}
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Recently Reported</h2>
              <p className="text-sm text-slate-500 mt-1">Latest items found on campus</p>
            </div>
            <Link to="/search">
              <Button variant="ghost" className="text-brand-600 hover:text-brand-700 group">
                View All <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <LoadingState variant="skeleton" count={4} className="grid grid-cols-1 sm:grid-cols-2 gap-6" />
          ) : recentItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {recentItems.map((item, i) => (
                <Card 
                  key={item._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  hover
                  className="p-4 flex flex-col gap-4 group"
                >
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
                    <img 
                      src={item.imageUrl || undefined} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant={item.type === 'lost' ? 'danger' : 'success'} className="shadow-lg">
                        {item.type}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-tight">{item.name}</h4>
                      <Badge variant="secondary" className="shrink-0">
                        {item.category}
                      </Badge>
                    </div>
                    
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">
                      {item.description}
                    </p>
                    
                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <MapPin size={12} className="text-brand-500" />
                        <span className="truncate max-w-[120px]">{item.location}</span>
                      </div>
                      <Link to={`/search?id=${item._id}`}>
                        <Button size="sm" variant="ghost" className="text-brand-600 h-8">
                          Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState 
              title="No items reported yet" 
              description="The database is currently empty. Be the first to report an item!"
              action={{ label: "Report Item", onClick: () => {} }}
            />
          )}
        </section>

        {/* Info & Guidelines */}
        <aside className="space-y-8">
          <Card className="bg-slate-900 text-white border-none shadow-2xl shadow-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center text-brand-400">
                <Shield size={24} />
              </div>
              <h3 className="text-lg font-bold">Security Notice</h3>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              FoundIT uses AI-powered image verification to help identify belongings, but final verification must be done in person at the Campus Security Office.
            </p>
            <ul className="space-y-3">
              {[
                "Always bring a valid ID",
                "Provide detailed descriptions",
                "Report as soon as possible",
                "Check dashboard for updates"
              ].map((text, i) => (
                <li key={i} className="flex items-center gap-3 text-xs font-medium text-slate-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                  {text}
                </li>
              ))}
            </ul>
          </Card>

          <Card variant="outline" className="border-dashed border-2">
            <h3 className="text-lg font-bold text-slate-900 mb-4">How it works</h3>
            <div className="space-y-6">
              {[
                { step: "01", title: "Report", desc: "Submit details and photos of the item." },
                { step: "02", title: "Search", desc: "Browse the database for matches." },
                { step: "03", title: "Claim", desc: "Verify ownership with our AI system." },
                { step: "04", title: "Recover", desc: "Meet security to get your item back." }
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <span className="text-2xl font-black text-slate-100 leading-none">{item.step}</span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </motion.div>
  );
}
