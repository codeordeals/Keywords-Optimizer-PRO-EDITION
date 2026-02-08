
import React, { useState, useMemo } from 'react';
import { 
  LayoutGrid, 
  Trash2, 
  Plus, 
  Sparkles, 
  Copy, 
  Search,
  CheckCircle2,
  AlertCircle,
  Hash,
  Edit2,
  Check,
  X,
  FileText,
  Zap,
  Layers,
  Settings,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { KeywordItem } from './types';
import { cleanKeywordsAI } from './services/geminiService';

const App: React.FC = () => {
  const [keywords, setKeywords] = useState<KeywordItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleImport = () => {
    if (!inputText.trim()) return;
    const rawLines = inputText.split(',').map(k => k.trim()).filter(k => k.length > 0);
    const seen = new Set(keywords.map(k => k.text.toLowerCase()));
    const uniqueNewRaw = rawLines.filter(text => {
      const lowerText = text.toLowerCase();
      if (seen.has(lowerText)) return false;
      seen.add(lowerText);
      return true;
    });

    const newItems: KeywordItem[] = uniqueNewRaw.map(text => ({
      id: crypto.randomUUID(),
      text,
      createdAt: Date.now()
    }));

    setKeywords(prev => [...prev, ...newItems]);
    setInputText('');
    
    const ignoredCount = rawLines.length - uniqueNewRaw.length;
    if (ignoredCount > 0) {
      notify(`Imported ${uniqueNewRaw.length} unique keywords. Ignored ${ignoredCount} duplicates.`);
    } else {
      notify(`Imported ${uniqueNewRaw.length} keywords.`);
    }
  };

  const handleDelete = (id: string) => {
    setKeywords(prev => prev.filter(k => k.id !== id));
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all keywords?')) {
      setKeywords([]);
      notify('All keywords cleared', 'success');
    }
  };

  const handleSmartClean = async () => {
    if (keywords.length === 0) return;
    setIsProcessing(true);
    
    try {
      const rawList = keywords.map(k => k.text);
      const cleanedList = await cleanKeywordsAI(rawList);
      const finalUniqueList: string[] = [];
      const seen = new Set();
      for (const kw of cleanedList) {
        const lower = kw.toLowerCase().trim();
        if (!seen.has(lower)) {
          seen.add(lower);
          finalUniqueList.push(kw);
        }
      }

      const cleanedItems: KeywordItem[] = finalUniqueList.map(text => ({
        id: crypto.randomUUID(),
        text,
        createdAt: Date.now()
      }));

      const removedCount = keywords.length - cleanedItems.length;
      setKeywords(cleanedItems);
      notify(`AI Optimization finished. Removed ${removedCount} duplicates/variations.`);
    } catch (error) {
      notify('AI processing failed. Falling back to local cleaning.', 'error');
      const seen = new Set();
      setKeywords(prev => prev.filter(k => {
        const lower = k.text.toLowerCase().trim();
        if (seen.has(lower)) return false;
        seen.add(lower);
        return true;
      }));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyParagraph = () => {
    const text = keywords.map(k => k.text).join(', ');
    navigator.clipboard.writeText(text);
    notify('Clean unique paragraph copied!');
  };

  const startEditing = (item: KeywordItem) => {
    setEditingId(item.id);
    setEditValue(item.text);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const trimmed = editValue.trim();
    const exists = keywords.some(k => k.id !== editingId && k.text.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      notify('This keyword already exists in the list.', 'error');
      return;
    }
    setKeywords(prev => prev.map(k => k.id === editingId ? { ...k, text: trimmed } : k));
    setEditingId(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const filteredKeywords = useMemo(() => {
    return keywords.filter(k => 
      k.text.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [keywords, searchTerm]);

  const outputParagraph = useMemo(() => {
    const seen = new Set();
    const uniqueArray = keywords.filter(k => {
      const lower = k.text.toLowerCase().trim();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    });
    return uniqueArray.map(k => k.text).join(', ');
  }, [keywords]);

  // Updated Stats logic: Prioritize Input Area for live feedback
  const stats = useMemo(() => {
    const inputRaw = inputText.split(',').map(k => k.trim()).filter(k => k.length > 0);
    
    if (inputRaw.length > 0) {
      // If user is typing in Bulk Import, show those stats
      const uniqueInput = new Set(inputRaw.map(k => k.toLowerCase()));
      return {
        total: inputRaw.length,
        uniques: uniqueInput.size,
        source: 'input'
      };
    }
    
    // Otherwise show managed list stats
    return {
      total: keywords.length,
      uniques: new Set(keywords.map(k => k.text.toLowerCase().trim())).size,
      source: 'list'
    };
  }, [inputText, keywords]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F1F5F9] font-['Inter']">
      {/* Sidebar - Modern Professional Shell */}
      <aside className="w-full md:w-72 bg-[#0F172A] text-white p-6 flex-shrink-0 shadow-2xl flex flex-col border-r border-white/5">
        <div className="flex items-center gap-3 mb-12">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-600/30">
            <Layers size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter uppercase leading-none">Optimizer</h1>
            <p className="text-[10px] text-indigo-400 font-bold tracking-[0.2em] mt-1">PRO EDITION</p>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          <button className="w-full flex items-center justify-between px-4 py-3 bg-white/10 border border-white/5 rounded-xl transition-all font-bold text-sm">
            <div className="flex items-center gap-3">
              <LayoutGrid size={18} className="text-indigo-400" />
              <span>Dashboard</span>
            </div>
            <ChevronRight size={14} className="opacity-50" />
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all font-bold text-sm">
            <ShieldCheck size={18} />
            <span>AI Filters</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all font-bold text-sm">
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </nav>

        {/* Real-time Stats Box - Now tracks Bulk Import live */}
        <div className="bg-[#1E293B]/60 rounded-3xl p-7 border border-white/5 shadow-inner mt-8">
          <div className="flex justify-between items-center mb-4">
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.15em] opacity-70">Live Statistics</p>
            {stats.source === 'input' && (
              <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full font-black uppercase border border-indigo-500/30 animate-pulse">Input Mode</span>
            )}
          </div>
          <div className="flex gap-12">
            <div>
              <p className="text-3xl font-black text-white">{stats.total}</p>
              <p className="text-[13px] text-slate-500 mt-1 font-medium">Keywords</p>
            </div>
            <div>
              <p className="text-3xl font-black text-[#818CF8]">{stats.uniques}</p>
              <p className="text-[13px] text-slate-500 mt-1 font-medium">Uniques</p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Version 2.5</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Live</span>
          </div>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto max-w-[1600px] mx-auto w-full">
        {/* Top bar with refined header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase rounded-lg tracking-widest shadow-sm">Keyword Management</span>
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Deduplication Tool</h2>
            <p className="text-slate-500 font-medium text-lg mt-1">Smart character-based analysis powered by AI.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={handleSmartClean}
              disabled={isProcessing || keywords.length === 0}
              className={`group flex items-center gap-3 px-10 py-4.5 rounded-[24px] transition-all shadow-2xl font-black text-white tracking-wide text-base ${
                isProcessing || keywords.length === 0 
                ? 'bg-indigo-300 cursor-not-allowed opacity-60' 
                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] hover:shadow-indigo-500/40 hover:-translate-y-1'
              }`}
            >
              <Sparkles size={22} className={isProcessing ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'} />
              <span>{isProcessing ? 'Optimizing List...' : 'Clean Variations'}</span>
            </button>
          </div>
        </header>

        {/* Interactive Notifications */}
        {notification && (
          <div className={`mb-10 p-6 rounded-3xl flex items-center gap-5 animate-in fade-in slide-in-from-top-4 duration-500 shadow-xl border-l-8 ${
            notification.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-500' : 'bg-rose-50 text-rose-900 border-rose-500'
          }`}>
            <div className={`p-3 rounded-2xl ${notification.type === 'success' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-rose-500 text-white shadow-lg'}`}>
              {notification.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
            </div>
            <div>
              <p className="font-black text-lg leading-none">{notification.type === 'success' ? 'Operation Successful' : 'Error Detected'}</p>
              <p className="font-semibold mt-1 opacity-80">{notification.message}</p>
            </div>
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Left Column: Action Inputs */}
          <div className="xl:col-span-4 space-y-8">
            <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-200/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <Plus size={80} strokeWidth={3} />
              </div>
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-slate-100 p-3 rounded-2xl text-slate-800">
                  <Plus size={24} strokeWidth={3} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Bulk Import</h3>
              </div>
              <p className="text-xs text-slate-400 mb-5 font-black uppercase tracking-[0.2em]">Paste Comma Separated Keywords</p>
              <textarea 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="e.g. comfrt discount code, comfrt promo code, comfrt discount code, comfrt discounts code"
                className="w-full h-48 p-7 bg-slate-50 border border-slate-200 rounded-[32px] focus:ring-8 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none text-slate-800 text-base mb-6 resize-none font-bold leading-relaxed shadow-inner"
              />
              <button 
                onClick={handleImport}
                disabled={!inputText.trim()}
                className="w-full py-5.5 bg-[#0F172A] text-white rounded-[24px] font-black text-lg hover:bg-black transition-all disabled:opacity-20 disabled:grayscale shadow-xl active:scale-[0.98] flex items-center justify-center gap-3"
              >
                <Plus size={20} strokeWidth={3} />
                Add to Manager
              </button>
            </div>

            <div className="bg-indigo-600 p-10 rounded-[40px] shadow-2xl text-white relative overflow-hidden group">
               <div className="absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
                 <FileText size={160} />
               </div>
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-white/20 p-3 rounded-2xl text-white backdrop-blur-md">
                  <FileText size={24} strokeWidth={2.5} />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Final Result</h3>
              </div>
              <p className="text-[11px] text-white/50 mb-4 font-black uppercase tracking-[0.2em]">Live Cleaned Paragraph</p>
              <div className="p-8 bg-black/20 backdrop-blur-sm border border-white/10 rounded-[32px] min-h-[180px] max-h-[400px] overflow-y-auto text-lg text-white leading-9 font-black break-words mb-8 custom-scrollbar">
                {outputParagraph ? (
                  <span>{outputParagraph}</span>
                ) : (
                  <span className="text-white/30 italic font-medium">Add keywords to start generating your unique paragraph...</span>
                )}
              </div>
              <button 
                onClick={handleCopyParagraph}
                disabled={keywords.length === 0}
                className="w-full flex items-center justify-center gap-3 py-5 bg-white text-indigo-700 rounded-[24px] font-black text-lg hover:bg-slate-100 transition-all disabled:opacity-30 shadow-2xl active:scale-[0.98]"
              >
                <Copy size={22} />
                Copy Paragraph
              </button>
            </div>
          </div>

          {/* Right Column: Keyword Management Table */}
          <div className="xl:col-span-8 space-y-4 h-full">
            <div className="bg-white rounded-[50px] shadow-sm border border-slate-200/60 overflow-hidden flex flex-col h-full border-b-8 border-indigo-50">
              <div className="px-12 py-10 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center gap-8 justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
                <div className="relative flex-1">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                  <input 
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search manage list..."
                    className="w-full pl-16 pr-8 py-5 bg-slate-50 border border-slate-200 rounded-3xl focus:ring-8 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-lg font-black placeholder:text-slate-300"
                  />
                </div>
                <div className="flex items-center gap-6">
                  <div className="h-12 w-px bg-slate-200 hidden sm:block"></div>
                  <button 
                    onClick={handleClearAll}
                    className="p-4.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-3xl transition-all shadow-sm group"
                    title="Clear Everything"
                  >
                    <Trash2 size={28} className="group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto px-8 pb-10 pt-4 flex-1 max-h-[900px] custom-scrollbar">
                <table className="w-full text-left border-separate border-spacing-y-3">
                  <thead>
                    <tr>
                      <th className="px-10 pb-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Active Keyword Phrase</th>
                      <th className="px-10 pb-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Controls</th>
                    </tr>
                  </thead>
                  <tbody className="">
                    {filteredKeywords.length > 0 ? (
                      filteredKeywords.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-all group bg-white">
                          <td className="px-10 py-7 first:rounded-l-[32px] last:rounded-r-[32px] border-y border-l border-slate-100 group-hover:border-indigo-200/40 shadow-sm transition-all">
                            {editingId === item.id ? (
                              <div className="flex items-center gap-4 animate-in zoom-in-95 duration-200">
                                <input 
                                  autoFocus
                                  type="text"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                                  className="w-full p-4.5 border-4 border-indigo-500 rounded-2xl outline-none text-xl font-black text-slate-900 bg-white shadow-2xl ring-12 ring-indigo-500/5"
                                />
                                <button onClick={saveEdit} className="p-4 bg-emerald-500 text-white rounded-2xl shadow-xl hover:bg-emerald-600 active:scale-90 transition-transform"><Check size={24} strokeWidth={4}/></button>
                                <button onClick={cancelEdit} className="p-4 bg-rose-500 text-white rounded-2xl shadow-xl hover:bg-rose-600 active:scale-90 transition-transform"><X size={24} strokeWidth={4}/></button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-4">
                                <div className="w-2 h-2 rounded-full bg-indigo-500 opacity-20 group-hover:opacity-100 transition-opacity"></div>
                                <span 
                                  onClick={() => startEditing(item)}
                                  className="text-slate-800 font-black cursor-pointer hover:text-indigo-600 transition-colors block w-full text-xl tracking-tight"
                                >
                                  {item.text}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-10 py-7 text-right first:rounded-l-[32px] last:rounded-r-[32px] border-y border-r border-slate-100 group-hover:border-indigo-200/40 shadow-sm transition-all">
                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                              <button 
                                onClick={() => startEditing(item)}
                                className="text-slate-400 hover:text-indigo-600 p-3.5 rounded-2xl hover:bg-white border border-transparent hover:border-slate-100 shadow-none hover:shadow-md transition-all"
                              >
                                <Edit2 size={20} strokeWidth={2.5}/>
                              </button>
                              <button 
                                onClick={() => handleDelete(item.id)}
                                className="text-slate-400 hover:text-rose-600 p-3.5 rounded-2xl hover:bg-white border border-transparent hover:border-slate-100 shadow-none hover:shadow-md transition-all"
                              >
                                <Trash2 size={20} strokeWidth={2.5}/>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="py-32 text-center text-slate-200">
                          <div className="flex flex-col items-center gap-6">
                            <div className="bg-slate-50 p-12 rounded-[50px] border border-slate-100 shadow-inner">
                              <Hash size={80} className="opacity-5" strokeWidth={3} />
                            </div>
                            <div>
                              <p className="font-black text-slate-400 text-2xl tracking-tighter">No Managed Keywords</p>
                              <p className="text-base text-slate-400 font-bold italic opacity-60 mt-1">Ready for your bulk input data.</p>
                            </div>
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
      </main>

      {/* Global CSS for tool-like feeling */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CBD5E1;
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in-up 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
