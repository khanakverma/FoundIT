import { useState, useEffect } from "react";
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
  ExternalLink
} from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Item } from "../types";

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

  useEffect(() => {
    fetch("/api/items")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setItems(data);
          
          // Check if an ID was passed in URL
          const id = searchParams.get("id");
          if (id) {
            const item = data.find((i: Item) => i._id === id);
            if (item) setSelectedItem(item);
          }
        } else {
          console.error("Expected array from /api/items, got:", data);
          setItems([]);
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
      className="w-full"
    >
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Search Database</h1>
          <p className="text-slate-500">Browse and filter all reported items across the campus.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button 
            onClick={() => setFilterType("all")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === 'all' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            All
          </button>
          <button 
            onClick={() => setFilterType("lost")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === 'lost' ? 'bg-red-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Lost
          </button>
          <button 
            onClick={() => setFilterType("found")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === 'found' ? 'bg-green-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Found
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Filter size={18} className="text-blue-600" /> Filters
            </h3>
            
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Search Keywords</label>
                <div className="relative">
                  <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Keywords..."
                    className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3 py-2 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Category</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-sm outline-none"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option>All Categories</option>
                  <option>Electronics</option>
                  <option>Books</option>
                  <option>Clothing</option>
                  <option>Keys</option>
                  <option>Wallets</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date Range</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-sm outline-none"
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
          </div>

          <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg shadow-blue-100">
            <h4 className="font-bold mb-2">Can't find your item?</h4>
            <p className="text-xs text-blue-100 mb-4 leading-relaxed">
              New items are reported every hour. Set up an alert to get notified when a matching item is found.
            </p>
            <button className="w-full bg-white text-blue-600 py-2 rounded-lg text-xs font-bold hover:bg-blue-50 transition-colors">
              Set Alert
            </button>
          </div>
        </aside>

        {/* Results Area */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white h-40 rounded-2xl border border-slate-100 animate-pulse"></div>
              ))}
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <motion.div 
                  key={item._id}
                  layoutId={item._id}
                  onClick={() => setSelectedItem(item)}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                >
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-4 bg-slate-100">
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
                  
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">{item.name}</h3>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 shrink-0">
                      <Clock size={10} /> {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1 mb-4 h-8">{item.description}</p>
                  
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <MapPin size={10} className="text-blue-500" /> {item.location}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <Tag size={10} className="text-blue-500" /> {item.category}
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-20 rounded-3xl border border-dashed border-slate-300 text-center">
              <Package className="mx-auto text-slate-200 mb-4" size={64} />
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {searchTerm ? `Item "${searchTerm}" not found` : "No items found"}
              </h3>
              <p className="text-slate-500">
                {searchTerm 
                  ? "We couldn't find any items matching your search. Please check the spelling or try a different keyword." 
                  : "Try adjusting your filters or search terms to see more results."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Item Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              layoutId={selectedItem._id}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative z-10 p-8 flex flex-col gap-6"
            >
              <button 
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur rounded-full text-slate-500 hover:text-slate-900 z-20 shadow-sm"
              >
                <X size={20} />
              </button>

              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-100">
                <img 
                  src={selectedItem.imageUrl || undefined} 
                  alt={selectedItem.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    selectedItem.type === 'lost' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
                  }`}>
                    {selectedItem.type}
                  </span>
                  <span className="text-xs text-slate-400">{new Date(selectedItem.createdAt).toLocaleDateString()}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900">{selectedItem.name}</h2>
              </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</span>
                      <div className="flex items-center gap-1 text-sm font-medium text-slate-700">
                        <MapPin size={14} className="text-blue-500" /> {selectedItem.location}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Room / Floor</span>
                      <div className="flex items-center gap-1 text-sm font-medium text-slate-700">
                        <Building2 size={14} className="text-blue-500" /> {selectedItem.roomFloor || "N/A"}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</span>
                      <div className="flex items-center gap-1 text-sm font-medium text-slate-700">
                        <Tag size={14} className="text-blue-500" /> {selectedItem.category}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reported Date</span>
                      <div className="flex items-center gap-1 text-sm font-medium text-slate-700">
                        <Calendar size={14} className="text-blue-500" /> {new Date(selectedItem.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {selectedItem.latitude && selectedItem.longitude && (
                    <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-blue-600" />
                          <span className="text-xs font-bold text-blue-900">Exact Location Pinned</span>
                        </div>
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${selectedItem.latitude},${selectedItem.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:underline"
                        >
                          View on Google Maps <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                  )}

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Description</span>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>

              <div className="mt-auto pt-6 border-t border-slate-100">
                <button 
                  onClick={() => navigate(`/claim/${selectedItem._id}`)}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                >
                  {selectedItem.type === 'lost' ? 'I Found This' : 'This is Mine'}
                </button>
                <p className="text-[10px] text-center text-slate-400 mt-3">
                  By clicking, you agree to our verification process.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
