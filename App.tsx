import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Search, 
  PlusCircle, 
  LayoutDashboard, 
  Bell, 
  LogOut, 
  Menu, 
  X, 
  ShieldCheck,
  Home as HomeIcon,
  ClipboardList,
  Package,
  User as UserIcon,
  ChevronRight,
  LogIn
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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

// UI Components
import { Button } from "./components/ui/Button";
import { Badge } from "./components/ui/Badge";
import { cn } from "./lib/utils";

// Types
import { User, Notification } from "./types";

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("foundit_user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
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
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const lastNotificationCount = useRef(0);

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
          }
        } catch (err) {
          console.error("Failed to fetch notifications:", err);
        }
      };

      fetchNotifications(true);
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

  const handleLogout = () => {
    localStorage.removeItem("foundit_user");
    setUser(null);
    navigate("/login");
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { path: "/", label: "Home", icon: HomeIcon },
    { path: "/search", label: "Search Items", icon: Search },
    { path: "/report", label: "Report Item", icon: PlusCircle },
    { path: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
  ];

  if (user?.role === "admin" || user?.role === "security") {
    navItems.push({ path: "/admin/claims", label: "Manage Claims", icon: ClipboardList });
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <Toaster position="top-right" richColors closeButton />
      
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transform transition-all duration-300 ease-in-out lg:relative lg:translate-x-0",
        !isSidebarOpen && "-translate-x-full lg:translate-x-0 lg:w-20"
      )}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="h-20 flex items-center px-6 border-b border-slate-100 shrink-0 overflow-hidden">
            <Link to="/" className="flex items-center gap-3 group min-w-max">
              <div className="bg-brand-600 p-2 rounded-xl shadow-lg shadow-brand-200 group-hover:scale-110 transition-transform shrink-0">
                <ShieldCheck className="text-white w-6 h-6" />
              </div>
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xl font-display font-extrabold tracking-tight text-slate-900"
                >
                  FoundIT
                </motion.span>
              )}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1 scrollbar-hide">
            {isSidebarOpen && (
              <div className="px-4 mb-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Main Menu</p>
              </div>
            )}
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => window.innerWidth < 1024 && setIsSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group relative",
                    isActive 
                      ? "bg-brand-50 text-brand-600 shadow-sm shadow-brand-100" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                    !isSidebarOpen && "justify-center px-0"
                  )}
                >
                  <item.icon size={20} className={cn(isActive ? "text-brand-600" : "text-slate-400 group-hover:text-slate-900")} />
                  {isSidebarOpen && <span>{item.label}</span>}
                  {isActive && isSidebarOpen && <motion.div layoutId="activeNav" className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-600" />}
                  {!isSidebarOpen && (
                    <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-100 shrink-0">
            {user ? (
              <div className={cn("bg-slate-50 rounded-2xl p-4", !isSidebarOpen && "p-2")}>
                {isSidebarOpen ? (
                  <>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold border-2 border-white shadow-sm shrink-0">
                        {user.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                        <Badge variant="info" className="mt-0.5">{user.role}</Badge>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={handleLogout}
                    >
                      <LogOut size={18} />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="w-full text-red-600 hover:bg-red-50"
                    onClick={handleLogout}
                  >
                    <LogOut size={20} />
                  </Button>
                )}
              </div>
            ) : (
              <Button 
                className="w-full"
                onClick={() => navigate("/login")}
              >
                <LogIn size={18} />
                {isSidebarOpen && "Sign In"}
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl"
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-lg font-display font-bold text-slate-900">
                {navItems.find(item => item.path === location.pathname)?.label || "FoundIT"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="relative">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative rounded-full"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <Bell size={20} className="text-slate-600" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                      {unreadCount}
                    </span>
                  )}
                </Button>

                <AnimatePresence>
                  {showNotifications && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden"
                      >
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                          <h3 className="font-bold text-slate-900">Notifications</h3>
                          <Badge variant="secondary">{unreadCount} New</Badge>
                        </div>
                        <div className="max-h-96 overflow-y-auto py-2 scrollbar-hide">
                          {notifications.length > 0 ? (
                            notifications.map(n => (
                              <div 
                                key={n._id} 
                                className={cn(
                                  "p-4 hover:bg-slate-50 transition-colors cursor-pointer border-l-4",
                                  n.read ? 'border-transparent' : 'border-brand-500 bg-brand-50/30'
                                )}
                                onClick={() => {
                                  markAsRead(n._id);
                                  setShowNotifications(false);
                                  if (n.type === 'meeting') navigate('/dashboard');
                                }}
                              >
                                <p className="text-sm font-bold text-slate-900 mb-1">{n.title}</p>
                                <p className="text-xs text-slate-600 line-clamp-2">{n.message}</p>
                                <p className="text-[10px] text-slate-400 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
                              </div>
                            ))
                          ) : (
                            <div className="p-8 text-center">
                              <Bell className="mx-auto text-slate-200 mb-2" size={32} />
                              <p className="text-sm text-slate-400">No notifications yet</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}
            
            <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block" />
            
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-slate-900">{user ? user.name : "Guest User"}</p>
                <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">{user ? user.role : "Not Signed In"}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center text-slate-400 overflow-hidden">
                {user ? (
                  <span className="font-bold text-brand-600">{user.name.charAt(0)}</span>
                ) : (
                  <UserIcon size={20} />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scrollbar-hide relative">
          <div className="max-w-7xl mx-auto w-full">
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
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
        </main>
      </div>

      <Chatbot />
    </div>
  );
}
