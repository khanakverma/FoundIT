import React, { useState, useEffect } from "react";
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
  Search
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleMap, useJsApiLoader, Marker, Autocomplete } from '@react-google-maps/api';
import { validateItemDescription, validateItemImage } from "../lib/gemini";
import { User } from "../types";

const mapContainerStyle = {
  width: '100%',
  height: '300px',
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

  const onMapClick = React.useCallback((e: google.maps.MapMouseEvent) => {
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
        alert("Image size should be less than 5MB");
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
      alert("Please login to report an item.");
      navigate("/login");
      return;
    }

    if (!formData.imageUrl) {
      alert("Please upload an image of the item. It is mandatory.");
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
        alert("Item reported successfully!");
        navigate("/search");
      } else {
        const errorData = await response.json();
        alert(errorData.message || `Failed to report item: ${errorData.error || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Submission error:", err);
      alert("An error occurred during submission. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={32} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-500 mb-8">You need to be logged in to report a lost or found item.</p>
          <button
            onClick={() => navigate("/login")}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-10">
      <div className="bg-white border-b border-gray-100 mb-6 rounded-2xl shadow-sm">
        <div className="px-6 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Report Item</h1>
          <div className="w-10" />
        </div>
      </div>

      <main className="max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex p-1 bg-gray-50 rounded-2xl mb-8">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: "lost" })}
                className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                  formData.type === "lost" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500"
                }`}
              >
                I Lost Something
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: "found" })}
                className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                  formData.type === "found" ? "bg-white text-green-600 shadow-sm" : "text-gray-500"
                }`}
              >
                I Found Something
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <Camera size={16} /> Item Photo <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 flex flex-col gap-4">
                  <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-gray-200 border-dashed rounded-3xl hover:border-blue-400 transition-colors bg-gray-50/50">
                    {imagePreview ? (
                      <div className="relative w-full aspect-video rounded-2xl overflow-hidden group">
                        <img 
                          src={imagePreview || undefined} 
                          alt="Preview" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1 text-center">
                        <Camera className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label className="relative cursor-pointer bg-white rounded-md font-bold text-blue-600 hover:text-blue-500 focus-within:outline-none">
                            <span>Upload a photo</span>
                            <input 
                              type="file" 
                              className="sr-only" 
                              accept="image/*"
                              onChange={handleImageChange}
                              required
                            />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {(validatingImage || imageAiFeedback) && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-4 rounded-2xl flex items-start gap-3 ${
                          validatingImage ? "bg-blue-50 text-blue-700" : 
                          imageAiFeedback?.isMatch ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                        }`}
                      >
                        {validatingImage ? (
                          <Loader2 size={18} className="animate-spin mt-0.5" />
                        ) : imageAiFeedback?.isMatch ? (
                          <CheckCircle2 size={18} className="mt-0.5" />
                        ) : (
                          <AlertCircle size={18} className="mt-0.5" />
                        )}
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm flex items-center gap-1">
                              <Sparkles size={14} /> Image Verification
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed">
                            {validatingImage ? "AI is analyzing your photo..." : imageAiFeedback?.feedback}
                          </p>
                          {!validatingImage && imageAiFeedback && (
                            <p className="text-[10px] mt-2 font-bold uppercase tracking-widest opacity-70">
                              Detected: {imageAiFeedback.detectedObject}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <Tag size={16} /> Item Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Blue Water Bottle, iPhone 13"
                  className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                  <select
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option>Electronics</option>
                    <option>Documents</option>
                    <option>Keys</option>
                    <option>Clothing</option>
                    <option>Books/Stationery</option>
                    <option>Others</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar size={16} /> Date
                  </label>
                  <input
                    required
                    type="date"
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-6">
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <MapPin size={16} /> Location Details
                </label>
                
                <div className="space-y-4">
                  {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3">
                      <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={18} />
                      <div>
                        <p className="text-sm font-bold text-amber-900">Google Maps API Key Required</p>
                        <p className="text-xs text-amber-700 mt-1">
                          To enable the map and location search, please add your API key in the **Settings** menu under **Environment Variables**.
                        </p>
                        <p className="text-[10px] font-mono text-amber-600 mt-2 bg-white/50 p-1 rounded border border-amber-100">
                          Variable Name: VITE_GOOGLE_MAPS_API_KEY
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100">
                    <div className="mb-4">
                      {isLoaded && (
                        <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                            <input
                              type="text"
                              placeholder="Search for a location on campus..."
                              className="w-full pl-9 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                              onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                            />
                          </div>
                        </Autocomplete>
                      )}
                    </div>

                    <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
                      <Navigation size={12} /> Tap on the map to pin the exact location
                    </p>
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
                      <div className="w-full h-[300px] bg-gray-100 rounded-3xl flex flex-col items-center justify-center text-gray-400 p-6 text-center">
                        <Loader2 className="animate-spin mb-2" />
                        <p className="text-sm font-medium">Loading Map...</p>
                        {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && (
                          <p className="text-[10px] text-red-500 mt-2 font-bold uppercase tracking-wider">
                            Missing API Key: Please add VITE_GOOGLE_MAPS_API_KEY to your environment variables.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Area/Building</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g., TT Library, Food Court 2"
                        className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                        <Building2 size={12} /> Room / Floor
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Room 402, 4th Floor"
                        className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all"
                        value={formData.roomFloor}
                        onChange={(e) => setFormData({ ...formData, roomFloor: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <FileText size={16} /> Description
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe the item in detail (color, brand, unique marks)..."
                  className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all resize-none"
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
                      className={`mt-3 p-4 rounded-2xl flex items-start gap-3 ${
                        validating ? "bg-blue-50 text-blue-700" : 
                        aiFeedback?.isValid ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {validating ? (
                        <Loader2 size={18} className="animate-spin mt-0.5" />
                      ) : aiFeedback?.isValid ? (
                        <CheckCircle2 size={18} className="mt-0.5" />
                      ) : (
                        <AlertCircle size={18} className="mt-0.5" />
                      )}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-sm flex items-center gap-1">
                            <Sparkles size={14} /> AI Verification
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed">
                          {validating ? "Analyzing your description for clarity..." : aiFeedback?.feedback}
                        </p>
                        {aiFeedback?.suggestedCategory && aiFeedback.suggestedCategory !== formData.category && (
                          <button 
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, category: aiFeedback.suggestedCategory! }));
                              setAiFeedback(prev => prev ? ({ ...prev, suggestedCategory: undefined }) : null);
                            }}
                            className="mt-2 text-xs font-bold underline"
                          >
                            Switch to suggested category: {aiFeedback.suggestedCategory}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

            <button
              type="submit"
              disabled={loading || validating}
              className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Report"
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
