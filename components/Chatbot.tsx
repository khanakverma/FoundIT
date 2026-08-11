import React, { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, 
  X, 
  Send, 
  ShieldCheck, 
  Loader2, 
  Sparkles,
  User as UserIcon,
  Bot,
  Globe,
  ChevronDown,
  Info,
  Search,
  HelpCircle
} from "lucide-react";
import { chatWithAssistant } from "../lib/gemini";
import { Item } from "../types";

// UI Components
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { cn } from "../lib/utils";

interface Message {
  role: "bot" | "user";
  text: string;
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Hello! I'm your FoundIT AI Assistant. How can I help you find something today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("English");
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    fetch("/api/items")
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMessage }]);
    setLoading(true);

    try {
      const botResponse = await chatWithAssistant(userMessage, items, language);
      setMessages(prev => [...prev, { role: "bot", text: botResponse || "I'm sorry, I couldn't generate a response." }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: "bot", text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const languages = ["English", "Hindi", "Tamil", "Telugu", "Spanish", "French"];

  return (
    <>
      {/* Floating Button */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-brand-600 text-white rounded-2xl shadow-2xl shadow-brand-200 flex items-center justify-center z-[60] group"
      >
        <MessageSquare size={28} className="group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-4 border-white animate-pulse"></span>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="fixed bottom-28 right-8 w-[400px] max-w-[90vw] h-[600px] max-h-[75vh] bg-white rounded-[2rem] shadow-2xl z-[60] border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-slate-900 p-6 text-white flex items-center justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 -z-0">
                <Sparkles size={80} />
              </div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="bg-brand-600 p-3 rounded-2xl shadow-xl shadow-brand-900/50">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h3 className="font-black text-lg tracking-tight">FoundIT AI</h3>
                  <div className="flex items-center gap-2 text-[10px] text-brand-400 font-bold uppercase tracking-widest">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    Online Assistant
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-3 hover:bg-white/10 rounded-2xl transition-all relative z-10"
              >
                <X size={24} />
              </button>
            </div>

            {/* Language Selector */}
            <div className="bg-slate-50 border-b border-slate-100 px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Globe size={14} className="text-brand-500" /> Language
              </div>
              <div className="relative" ref={langRef}>
                <button 
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors bg-white px-3 py-1.5 rounded-xl shadow-sm border border-slate-100"
                >
                  {language} <ChevronDown size={14} className={cn("transition-transform duration-200", isLangOpen && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {isLangOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 5, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-20 w-40 overflow-hidden"
                    >
                      {languages.map(lang => (
                        <button 
                          key={lang}
                          onClick={() => {
                            setLanguage(lang);
                            setIsLangOpen(false);
                          }}
                          className={cn(
                            "w-full text-left px-5 py-3 text-xs font-bold transition-all hover:bg-slate-50",
                            language === lang ? "text-brand-600 bg-brand-50" : "text-slate-600"
                          )}
                        >
                          {lang}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 bg-slate-50/30">
              {messages.map((msg, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn("flex items-start gap-3", msg.role === 'user' && "flex-row-reverse")}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg",
                    msg.role === 'user' ? "bg-brand-600 text-white" : "bg-white border border-slate-200 text-brand-600"
                  )}>
                    {msg.role === 'user' ? <UserIcon size={20} /> : <Bot size={20} />}
                  </div>
                  <div className={cn(
                    "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-brand-600 text-white rounded-tr-none font-medium" 
                      : "bg-white border border-slate-200 text-slate-700 rounded-tl-none font-medium"
                  )}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-brand-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <Bot size={20} />
                  </div>
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                    <Loader2 size={18} className="animate-spin text-brand-600" />
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100 flex items-center gap-3">
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  placeholder="Ask about a lost item..."
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none transition-all pr-12"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                  <Search size={18} />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={!input.trim() || loading}
                className="bg-brand-600 text-white p-4 rounded-2xl hover:bg-brand-700 transition-all shadow-xl shadow-brand-100 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <Send size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </form>

            <div className="px-6 pb-4 text-center">
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1">
                <HelpCircle size={10} /> AI can make mistakes. Verify important info.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
