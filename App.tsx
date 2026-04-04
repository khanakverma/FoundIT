import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Search, 
  PlusCircle, 
  LayoutDashboard, 
  Bell, 
  LogOut, 
  Menu, 
  Package,
  CheckCircle,
  ShieldCheck
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { Toaster, toast } from "sonner";

// Pages
import Home from "./pages/Home";
import ReportItem from "./pages/ReportItem";
import SearchItems from "./pages/SearchItems";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ClaimForm from "./pages/ClaimForm";
import AdminClaims from "./pages/AdminClaims";
import { Chatbot } from "./components/Chatbot";

// Types
import { User, Notification } from "./types";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  // Load user from local storage
  useEffect(() => {
    const savedUser = localStorage.getItem("foundit_user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      // Clear legacy IDs that start with "user_"
      if (parsedUser._id && parsedUser._id.startsWith("user_")) {
        localStorage.removeItem("foundit_user");
        setUser(null);
      } else {
        setUser(parsedUser);
      }
    }
  }, []);

  return (
    <Router>
      <AppLayout user={user} setUser={setUser} />
    </Router>
  );
}

function AppLayout({ user, setUser }: { user: User | null, setUser: (user: User | null) => void }) {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const lastNotificationCount = useRef(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (user) {
      const fetchNotifications = async (isInitial = false) => {
        try {
          const res = await fetch(`/api/notifications/${user.email}`);
          if (res.ok) {
            const data = await res.json();
            setNotifications(data);
            
            const unread = data.filter((n: any) => !n.read);
            if (!isInitial && unread.length > lastNotificationCount.current) {
              const latest = unread[0];
              toast.message(latest.title, {
                description: latest.message,
                action: {
                  label: "View",
                  onClick: () => navigate("/dashboard")
                }
              });
            }
            lastNotificationCount.current = unread.length;
          } else {
            const errText = await res.text();
            console.error(`Failed to fetch notifications (${res.status}): ${errText}`);
          }
        } catch (err) {
          console.error("Failed to fetch notifications:", err);
        }
      };

      fetchNotifications(true);
      // Poll for notifications every 30 seconds
      const interval = setInterval(() => fetchNotifications(false), 30000);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
      lastNotificationCount.current = 0;
    }
  }, [user, navigate]);

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: "PATCH" });
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/notifications/read-all/${user.email}`, { method: "PATCH" });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      } else {
        const errText = await res.text();
        console.error(`Failed to mark all as read (${res.status}): ${errText}`);
      }
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    localStorage.removeItem("foundit_user");
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 overflow-x-hidden">
      {/* Top Navbar */}
      <Toaster position="top-right" richColors />
      <nav className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors lg:hidden"
          >
            <Menu size={20} />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg shrink-0">
              <ShieldCheck className="text-white w-5 h-5 md:w-6 md:h-6" />
            </div>
            <span className="text-lg md:text-xl font-bold tracking-tight text-blue-900 truncate">FoundIT</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-slate-500 hover:text-blue-600 transition-colors relative"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 md:w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">Notifications</h4>
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    Mark all as read
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div 
                        key={n._id} 
                        onClick={() => {
                          markAsRead(n._id);
                          setShowNotifications(false);
                          if (n.type === 'meeting') navigate('/dashboard');
                        }}
                        className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${!n.read ? 'bg-blue-50/30' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${!n.read ? 'bg-blue-600' : 'bg-transparent'}`}></div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 mb-1">{n.title}</p>
                            <p className="text-[11px] text-slate-600 leading-relaxed mb-2">{n.message}</p>
                            <p className="text-[9px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-slate-400 text-sm">
                      No notifications yet.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-2 md:gap-3 pl-2 md:pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-xs md:text-sm font-semibold leading-none truncate max-w-[100px]">{user.name}</p>
                <p className="text-[10px] text-slate-500 capitalize">{user.role}</p>
              </div>
              <div className="w-8 h-8 md:w-9 md:h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold border border-blue-200 shrink-0">
                {user.name.charAt(0)}
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link 
              to="/login" 
              className="bg-blue-600 text-white px-4 md:px-5 py-1.5 md:py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-200 text-sm"
            >
              Login
            </Link>
          )}
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <aside className={cn(
          "bg-white border-r border-slate-200 w-64 flex-shrink-0 transition-all duration-300 ease-in-out fixed lg:relative h-full z-40",
          !isSidebarOpen && "-translate-x-full lg:translate-x-0 lg:w-20"
        )}>
          <div className="p-4 flex flex-col gap-2 overflow-y-auto h-full">
            <SidebarLink to="/" icon={<LayoutDashboard size={20} />} label="Home" collapsed={!isSidebarOpen} />
            <SidebarLink to="/search" icon={<Search size={20} />} label="Search Items" collapsed={!isSidebarOpen} />
            <SidebarLink to="/report" icon={<PlusCircle size={20} />} label="Report Item" collapsed={!isSidebarOpen} />
            <SidebarLink to="/dashboard" icon={<Package size={20} />} label="My Dashboard" collapsed={!isSidebarOpen} />
            {user?.role === 'admin' && (
              <SidebarLink to="/admin/claims" icon={<CheckCircle size={20} />} label="Manage Claims" collapsed={!isSidebarOpen} />
            )}
            
            <div className="mt-auto pt-4 border-t border-slate-100">
              <div className={cn(
                "bg-blue-50 rounded-xl p-4 border border-blue-100",
                !isSidebarOpen && "p-2 text-center"
              )}>
                {isSidebarOpen ? (
                  <>
                    <p className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-1">Campus Status</p>
                    <div className="flex items-center gap-2 text-sm text-blue-700">
                      <CheckCircle size={14} />
                      <span>System Online</span>
                    </div>
                  </>
                ) : (
                  <CheckCircle size={20} className="text-blue-600 mx-auto" />
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 relative w-full">
          <div className="max-w-7xl mx-auto w-full">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<SearchItems />} />
                <Route path="/report" element={<ReportItem user={user} />} />
                <Route path="/dashboard" element={<Dashboard user={user} />} />
                <Route path="/login" element={<Login setUser={setUser} />} />
                <Route path="/register" element={<Register setUser={setUser} />} />
                <Route path="/claim/:itemId" element={<ClaimForm />} />
                <Route path="/admin/claims" element={<AdminClaims />} />
              </Routes>
            </AnimatePresence>
          </div>
          
          {/* AI Chatbot Toggle */}
          <Chatbot />
        </main>
      </div>
    </div>
  );
}

function SidebarLink({ to, icon, label, collapsed }: { to: string, icon: React.ReactNode, label: string, collapsed: boolean }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group relative",
        isActive 
          ? "bg-blue-50 text-blue-700 font-semibold border border-blue-100" 
          : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
      )}
    >
      <span className={cn("transition-colors", isActive ? "text-blue-600" : "text-slate-400 group-hover:text-blue-500")}>
        {icon}
      </span>
      {!collapsed && <span className="text-sm">{label}</span>}
      {collapsed && (
        <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
          {label}
        </div>
      )}
    </Link>
  );
}
