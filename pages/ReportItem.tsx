import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  MapPin, 
  Calendar, 
  Tag, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Camera,
  X,
  Navigation,
  Building2,
  Search,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { GoogleMap, useJsApiLoader, Marker, Autocomplete } from '@react-google-maps/api';
import { validateItemDescription, validateItemImage } from "../lib/gemini";
import { User } from "../types";

// UI Components
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { LoadingState } from "../components/ui/LoadingState";
import { cn } from "../lib/utils";

const mapContainerStyle = {
  width: '100%',
  height: '350px',
  borderRadius: '1.5rem'
};

const defaultCenter = {
  lat: 19.0222, // VIT Mumbai coordinates or similar campus center
  lng: 72.8561
};

interface ReportItemProps {
  user: User | null;
}

export default function ReportItem({ user }: ReportItemProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validatingImage, setValidatingImage] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<{ isValid: boolean; feedback: string; suggestedCategory?: string } | null>(null);
  const [imageAiFeedback, setImageAiFeedback] = useState<{ isMatch: boolean; feedback: string; detectedObject: string } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    libraries: ['places']
  });

  const [formData, setFormData] = useState({
    type: "lost",
    name: "",
    category: "Electronics",
    description: "",
    location: "",
    roomFloor: "",
    latitude: defaultCenter.lat,
    longitude: defaultCenter.lng,
    date: new Date().toISOString().split('T')[0],
    color: "",
    imageUrl: ""
  });

  const onMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      setFormData(prev => ({
        ...prev,
        latitude: e.latLng!.lat(),
        longitude: e.latLng!.lng()
      }));
    }
  }, []);

  const onLoad = (autocompleteInstance: google.maps.places.Autocomplete) => {
    setAutocomplete(autocompleteInstance);
  };

  const onPlaceChanged = () => {
    if (autocomplete !== null) {
      const place = autocomplete.getPlace();
      if (place.geometry && place.geometry.location) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        setFormData(prev => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          location: place.name || prev.location
        }));
      }
    }
  };

  const handleImageValidate = async (imageUrl: string, name: string, category: string) => {
    if (!imageUrl || !name) return;
    setValidatingImage(true);
    try {
      const result = await validateItemImage(name, category, imageUrl);
      setImageAiFeedback(result);
    } catch (err) {
      console.error("Image validation failed:", err);
    } finally {
      setValidatingImage(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size too large", { description: "Please upload an image smaller than 5MB." });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setFormData(prev => ({ ...prev, imageUrl: base64String }));
        if (formData.name) {
          handleImageValidate(base64String, formData.name, formData.category);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData(prev => ({ ...prev, imageUrl: "" }));
    setImageAiFeedback(null);
  };

  const handleValidate = async () => {
    if (!formData.name || !formData.description) return;
    setValidating(true);
    try {
      const result = await validateItemDescription(formData.name, formData.description, formData.category);
      setAiFeedback(result);
      
      if (formData.imageUrl) {
        handleImageValidate(formData.imageUrl, formData.name, formData.category);
      }
    } catch (err) {
      console.error("Validation failed:", err);
    } finally {
      setValidating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Authentication required", { description: "Please login to report an item." });
      navigate("/login");
      return;
    }

    if (!formData.imageUrl) {
      toast.error("Image required", { description: "Please upload an image of the item." });
      return;
    }

    if (imageAiFeedback && !imageAiFeedback.isMatch) {
      const confirmSubmit = window.confirm("AI suggests the image might not match the reported item. Are you sure you want to submit?");
      if (!confirmSubmit) return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, reportedBy: user._id })
      });

      if (response.ok) {
        toast.success("Item reported successfully!");
        navigate("/search");
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to report item");
      }
    } catch (err) {
      console.error("Submission error:", err);
      toast.error("An error occurred during submission.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <Card className="max-w-md w-full text-center p-8">
          <div className="w-20 h-20 bg-brand-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-brand-600 shadow-inner">
            <ShieldCheck size={40} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Authentication Required</h2>
          <p className="text-slate-500 mb-8">You need to be logged in to report a lost or found item on campus.</p>
          <Button
            onClick={() => navigate("/login")}
            className="w-full h-14 text-lg"
          >
            Sign In to Continue
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-8 pb-20"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="info" className="mb-2">Reporting System</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Report an Item</h1>
          <p className="text-slate-500 max-w-md">Provide details about the item you lost or found to help our AI match it.</p>
        </div>
        <Button variant="ghost" onClick={() => navigate(-1)} className="self-start md:self-auto">
          <ArrowLeft size={18} /> Back
        </Button>
      </header>

      <main className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Column: Form Fields */}
          <div className="lg:col-span-3 space-y-6">
            <Card className="p-6">
              <div className="flex p-1.5 bg-slate-100 rounded-2xl mb-8">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: "lost" })}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-bold transition-all text-sm",
                    formData.type === "lost" ? "bg-white text-brand-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  I Lost Something
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: "found" })}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-bold transition-all text-sm",
                    formData.type === "found" ? "bg-white text-green-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  I Found Something
                </button>
              </div>

              <div className="space-y-6">
                <Input 
                  label="Item Name"
                  required
                  placeholder="e.g. Blue Water Bottle, iPhone 13"
                  icon={<Tag size={16} />}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
                    <select
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option>Electronics</option>
                      <option>Documents</option>
                      <option>Keys</option>
                      <option>Clothing</option>
                      <option>Books/Stationery</option>
                      <option>Accessories</option>
                      <option>Others</option>
                    </select>
                  </div>
                  <Input 
                    label="Date"
                    type="date"
                    required
                    icon={<Calendar size={16} />}
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <FileText size={14} /> Description
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe the item in detail (color, brand, unique marks)..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-500 transition-all resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    onBlur={handleValidate}
                  />
                  
                  <AnimatePresence>
                    {(validating || aiFeedback) && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={cn(
                          "p-4 rounded-2xl flex items-start gap-3 border",
                          validating ? "bg-blue-50 border-blue-100 text-blue-700" : 
                          aiFeedback?.isValid ? "bg-green-50 border-green-100 text-green-700" : "bg-amber-50 border-amber-100 text-amber-700"
                        )}
                      >
                        {validating ? (
                          <Loader2 size={18} className="animate-spin mt-0.5" />
                        ) : aiFeedback?.isValid ? (
                          <CheckCircle2 size={18} className="mt-0.5" />
                        ) : (
                          <AlertCircle size={18} className="mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-xs flex items-center gap-1">
                              <Sparkles size={14} /> AI Verification
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed">
                            {validating ? "Analyzing your description for clarity..." : aiFeedback?.feedback}
                          </p>
                          {aiFeedback?.suggestedCategory && aiFeedback.suggestedCategory !== formData.category && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="mt-2 h-7 text-[10px] uppercase tracking-widest underline p-0"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, category: aiFeedback.suggestedCategory! }));
                                setAiFeedback(prev => prev ? ({ ...prev, suggestedCategory: undefined }) : null);
                              }}
                            >
                              Switch to: {aiFeedback.suggestedCategory}
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                <MapPin size={18} className="text-brand-600" /> Location Details
              </h3>
              
              <div className="space-y-6">
                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-200">
                  <div className="mb-4">
                    {isLoaded && (
                      <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                          <input
                            type="text"
                            placeholder="Search for a location on campus..."
                            className="w-full pl-9 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-all shadow-sm"
                            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                          />
                        </div>
                      </Autocomplete>
                    )}
                  </div>

                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-inner group">
                    {isLoaded ? (
                      <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        center={{ lat: formData.latitude, lng: formData.longitude }}
                        zoom={17}
                        onClick={onMapClick}
                        options={{
                          disableDefaultUI: true,
                          zoomControl: true,
                          styles: [
                            {
                              featureType: "poi",
                              elementType: "labels",
                              stylers: [{ visibility: "off" }]
                            }
                          ]
                        }}
                      >
                        <Marker position={{ lat: formData.latitude, lng: formData.longitude }} />
                      </GoogleMap>
                    ) : (
                      <div className="w-full h-[350px] bg-slate-100 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                        <Loader2 className="animate-spin mb-4" size={32} />
                        <p className="text-sm font-bold">Loading Campus Map...</p>
                        {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && (
                          <Badge variant="danger" className="mt-4">
                            Missing API Key
                          </Badge>
                        )}
                      </div>
                    )}
                    <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-xl border border-slate-200 shadow-lg flex items-center gap-3 pointer-events-none">
                      <Navigation size={16} className="text-brand-600" />
                      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                        Tap on map to pin exact location
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label="Area / Building"
                    required
                    placeholder="e.g. TT Library, Food Court 2"
                    icon={<MapPin size={16} />}
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                  <Input 
                    label="Room / Floor"
                    placeholder="e.g. Room 402, 4th Floor"
                    icon={<Building2 size={16} />}
                    value={formData.roomFloor}
                    onChange={(e) => setFormData({ ...formData, roomFloor: e.target.value })}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Image Upload & AI Feedback */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 sticky top-24">
              <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Camera size={18} className="text-brand-600" /> Item Photo
              </h3>

              <div className="space-y-6">
                <div className="relative group">
                  {imagePreview ? (
                    <div className="relative aspect-square rounded-3xl overflow-hidden shadow-xl border-4 border-white">
                      <img 
                        src={imagePreview || undefined} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button 
                          variant="danger" 
                          size="icon" 
                          className="rounded-full"
                          onClick={removeImage}
                        >
                          <X size={20} />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <label className="relative aspect-square rounded-3xl border-4 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-8 text-center cursor-pointer hover:border-brand-400 hover:bg-brand-50/30 transition-all group">
                      <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-400 group-hover:text-brand-500 group-hover:scale-110 transition-all mb-4">
                        <Camera size={32} />
                      </div>
                      <p className="text-sm font-bold text-slate-900 mb-1">Upload Photo</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">PNG, JPG up to 5MB</p>
                      <input 
                        type="file" 
                        className="sr-only" 
                        accept="image/*"
                        onChange={handleImageChange}
                        required
                      />
                    </label>
                  )}
                </div>

                <AnimatePresence>
                  {(validatingImage || imageAiFeedback) && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={cn(
                        "p-5 rounded-2xl flex items-start gap-4 border",
                        validatingImage ? "bg-blue-50 border-blue-100 text-blue-700" : 
                        imageAiFeedback?.isMatch ? "bg-green-50 border-green-100 text-green-700" : "bg-red-50 border-red-100 text-red-700"
                      )}
                    >
                      {validatingImage ? (
                        <Loader2 size={20} className="animate-spin mt-1" />
                      ) : imageAiFeedback?.isMatch ? (
                        <CheckCircle2 size={20} className="mt-1" />
                      ) : (
                        <AlertCircle size={20} className="mt-1" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-xs flex items-center gap-1">
                            <Sparkles size={14} /> Image Analysis
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed">
                          {validatingImage ? "AI is analyzing your photo..." : imageAiFeedback?.feedback}
                        </p>
                        {!validatingImage && imageAiFeedback && (
                          <div className="mt-3 flex items-center gap-2">
                            <Badge variant="secondary" className="bg-white/50 text-[10px]">
                              Detected: {imageAiFeedback.detectedObject}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-xl shadow-slate-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-400">
                      <Info size={18} />
                    </div>
                    <h4 className="text-sm font-bold">Pro Tip</h4>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Clear, well-lit photos help our AI system match items 80% faster. Include multiple angles if possible.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={loading || validating}
                  className="w-full h-14 text-lg shadow-xl shadow-brand-100"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Report"
                  )}
                </Button>
              </div>
            </Card>
          </div>
        </form>
      </main>
    </motion.div>
  );
}
