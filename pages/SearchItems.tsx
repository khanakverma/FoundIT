import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search as SearchIcon, 
  Filter, 
  MapPin, 
  Calendar, 
  Clock, 
  Tag, 
  ChevronRight,
  Package,
  AlertCircle,
  X,
  Info,
  Building2,
  ExternalLink,
  SlidersHorizontal,
  ArrowRight
} from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Item } from "../types";

// UI Components
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { LoadingState } from "../components/ui/LoadingState";
import { EmptyState } from "../components/ui/EmptyState";
import { cn } from "../lib/utils";

export default function SearchItems() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "lost" | "found">("all");
  const [filterCategory, setFilterCategory] = useState("All Categories");
  const [filterDateRange, setFilterDateRange] = useState("Anytime");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [userClaims, setUserClaims] = useState<any[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem("foundit_user");
    const currentUser = savedUser ? JSON.parse(savedUser) : null;

    Promise.all([
      fetch("/api/items").then(res => res.json()),
      fetch("/api/claims").then(res => res.json())
    ])
      .then(([itemsData, claimsData]) => {
        if (Array.isArray(itemsData)) {
          setItems(itemsData);
          
          // Check if an ID was passed in URL
          const id = searchParams.get("id");
          if (id) {
            const item = itemsData.find((i: Item) => i._id === id);
            if (item) setSelectedItem(item);
          }
        }
        
        if (Array.isArray(claimsData) && currentUser) {
          setUserClaims(claimsData.filter(c => c.userId === currentUser._id));
        }
        
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [searchParams]);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || item.type === filterType;
    const matchesCategory = filterCategory === "All Categories" || item.category === filterCategory;
    
    let matchesDate = true;
    if (filterDateRange !== "Anytime") {
      const itemDate = new Date(item.createdAt);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - itemDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (filterDateRange === "Last 24 Hours") {
        matchesDate = diffTime <= (1000 * 60 * 60 * 24);
      } else if (filterDateRange === "Last 7 Days") {
        matchesDate = diffDays <= 7;
      } else if (filterDateRange === "Last 30 Days") {
        matchesDate = diffDays <= 30;
      }
    }

    return matchesSearch && matchesType && matchesCategory && matchesDate;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full space-y-8 pb-20"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="info" className="mb-2">Database Explorer</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Search Items</h1>
          <p className="text-slate-500 max-w-md">Browse and filter all reported items across the campus.</p>
        </div>
        
        <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
          {[
            { id: 'all', label: 'All', color: 'bg-brand-600' },
            { id: 'lost', label: 'Lost', color: 'bg-red-500' },
            { id: 'found', label: 'Found', color: 'bg-green-500' }
          ].map((type) => (
            <button 
              key={type.id}
              onClick={() => setFilterType(type.id as any)}
              className={cn(
                "px-6 py-2 rounded-xl text-xs font-bold transition-all",
                filterType === type.id 
                  ? `${type.color} text-white shadow-lg shadow-brand-100` 
                  : "text-slate-500 hover:bg-slate-50"
              )}
            >
              {type.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <Card className="p-6 sticky top-24">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-brand-600" /> Filters
              </h3>
              {(searchTerm || filterCategory !== "All Categories" || filterDateRange !== "Anytime") && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-7 text-[10px] uppercase tracking-widest"
                  onClick={() => {
                    setSearchTerm("");
                    setFilterCategory("All Categories");
                    setFilterDateRange("Anytime");
                  }}
                >
                  Reset
                </Button>
              )}
            </div>
            
            <div className="space-y-6">
              <Input 
                label="Search Keywords"
                placeholder="e.g. iPhone, Wallet..."
                icon={<SearchIcon size={16} />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option>All Categories</option>
                  <option>Electronics</option>
                  <option>Books</option>
                  <option>Clothing</option>
                  <option>Keys</option>
                  <option>Wallets</option>
                  <option>Accessories</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date Range</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                  value={filterDateRange}
                  onChange={(e) => setFilterDateRange(e.target.value)}
                >
                  <option>Anytime</option>
                  <option>Last 24 Hours</option>
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                </select>
              </div>
            </div>
          </Card>
        </aside>

        {/* Results Area */}
        <div className="lg:col-span-3">
          {loading ? (
            <LoadingState variant="skeleton" count={6} className="grid grid-cols-1 sm:grid-cols-2 gap-6" />
          ) : filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredItems.map((item, i) => (
                <Card 
                  key={item._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  hover
                  onClick={() => setSelectedItem(item)}
                  className="p-4 flex flex-col gap-4 cursor-pointer group"
                >
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100">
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
                      <h3 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-tight">{item.name}</h3>
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 shrink-0">
                        <Clock size={10} /> {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">
                      {item.description}
                    </p>
                    
                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <MapPin size={12} className="text-brand-500" />
                          <span className="truncate max-w-[80px]">{item.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <Tag size={12} className="text-brand-500" />
                          <span className="truncate max-w-[80px]">{item.category}</span>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-brand-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState 
              title={searchTerm ? `No results for "${searchTerm}"` : "No items found"}
              description="Try adjusting your filters or search terms to find what you're looking for."
              action={{ label: "Clear Filters", onClick: () => {
                setSearchTerm("");
                setFilterCategory("All Categories");
                setFilterDateRange("Anytime");
                setFilterType("all");
              }}}
            />
          )}
        </div>
      </div>

      {/* Item Detail Modal */}
      <Modal
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.name || ""}
        size="lg"
        footer={
          <div className="flex w-full gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setSelectedItem(null)}>
              Close
            </Button>
            <Button 
              className="flex-1" 
              disabled={!!(selectedItem && userClaims.some(c => c.itemId === selectedItem._id))}
              onClick={() => {
                if (selectedItem) navigate(`/claim/${selectedItem._id}`);
              }}
            >
              {selectedItem && userClaims.some(c => c.itemId === selectedItem._id) 
                ? "Already Claimed" 
                : (selectedItem?.type === 'lost' ? 'I Found This' : 'This is Mine')}
              <ArrowRight size={18} />
            </Button>
          </div>
        }
      >
        {selectedItem && (
          <div className="space-y-6">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
              <img 
                src={selectedItem.imageUrl || undefined} 
                alt={selectedItem.name} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4">
                <Badge variant={selectedItem.type === 'lost' ? 'danger' : 'success'} className="shadow-xl">
                  {selectedItem.type}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <MapPin size={16} className="text-brand-500" /> {selectedItem.location}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Room / Floor</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Building2 size={16} className="text-brand-500" /> {selectedItem.roomFloor || "N/A"}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Tag size={16} className="text-brand-500" /> {selectedItem.category}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reported Date</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Calendar size={16} className="text-brand-500" /> {new Date(selectedItem.date).toLocaleDateString()}
                </div>
              </div>
            </div>

            {selectedItem.latitude && selectedItem.longitude && (
              <div className="bg-brand-50 p-4 rounded-2xl border border-brand-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center text-brand-600">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-900">Precise Location</p>
                    <p className="text-[10px] text-brand-600">Pinned on campus map</p>
                  </div>
                </div>
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedItem.latitude},${selectedItem.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm" variant="ghost" className="text-brand-600 h-8 gap-1.5">
                    View Maps <ExternalLink size={12} />
                  </Button>
                </a>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</p>
              <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl">
                {selectedItem.description}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
