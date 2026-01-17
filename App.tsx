
import React, { useState, useEffect } from 'react';
import CameraView from './components/CameraView';
import ResultCard from './components/ResultCard';
import AnalysisDashboard from './components/AnalysisDashboard';
import Encyclopedia from './components/Encyclopedia';
import SensorPanel from './components/SensorPanel';
import { analyzePlantImage } from './geminiService';
import { AnalysisResult, HealthStatus } from './types';

const INITIAL_HISTORY: AnalysisResult[] = [
  {
    id: 'h1',
    timestamp: Date.now() - 86400000 * 3,
    imageUrl: 'https://picsum.photos/seed/plant1/400/400',
    status: HealthStatus.HEALTHY,
    confidence: 0.98,
    plantType: 'Monstera Deliciosa',
    scientificName: 'Monstera deliciosa',
    family: 'Araceae',
    plantNickname: 'Living Room King',
    analysis: 'The plant appears healthy with consistent chlorophyll levels and robust leaf structure.',
    colorData: { dominantColor: '#2d5a27', chlorophyllEstimate: 85, yellowingFactor: 5, browningFactor: 2 },
    recommendations: [{ title: 'Maintain Schedule', description: 'Continue current watering and lighting routine.', priority: 'Low', category: 'Environment' }],
    vigorScore: 92,
    insectCount: 0,
    plantingDate: Date.now() - 86400000 * 60, // 2 months ago
    currentHeight: 45,
    growthRate: 5.25
  },
  {
    id: 'h2',
    timestamp: Date.now() - 86400000 * 2,
    imageUrl: 'https://picsum.photos/seed/plant2/400/400',
    status: HealthStatus.NUTRIENT_DEFICIENCY,
    confidence: 0.88,
    plantType: 'Snake Plant',
    scientificName: 'Dracaena trifasciata',
    family: 'Asparagaceae',
    plantNickname: 'Bedroom Sentinel',
    analysis: 'Interveinal chlorosis observed on younger leaves, suggesting iron or nitrogen deficiency.',
    colorData: { dominantColor: '#8a9a5b', chlorophyllEstimate: 55, yellowingFactor: 35, browningFactor: 5 },
    recommendations: [{ title: 'Iron Supplement', description: 'Apply a chelated iron foliar spray.', priority: 'High', category: 'Fertilization' }],
    vigorScore: 64,
    insectCount: 0,
    plantingDate: Date.now() - 86400000 * 120, // 4 months ago
    currentHeight: 30,
    growthRate: 1.75
  }
];

const App: React.FC = () => {
  const [history, setHistory] = useState<AnalysisResult[]>(() => {
    const saved = localStorage.getItem('flora_history');
    return saved ? JSON.parse(saved) : INITIAL_HISTORY;
  });
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [view, setView] = useState<'scan' | 'dashboard' | 'history' | 'encyclopedia'>('scan');
  
  // Growth tracking inputs
  const [nicknameInput, setNicknameInput] = useState('');
  const [plantingDateInput, setPlantingDateInput] = useState('');
  const [heightInput, setHeightInput] = useState('');

  const [filterNickname, setFilterNickname] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('flora_history', JSON.stringify(history));
  }, [history]);

  const handleCapture = async (base64: string) => {
    setIsProcessing(true);
    setCurrentResult(null);
    try {
      const result = await analyzePlantImage(base64);
      setCurrentResult(result);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("AI analysis failed. Please check your internet connection or try a clearer image.");
    } finally {
      setIsProcessing(false);
    }
  };

  const calculateGrowthRate = (plantingDateStr: string, currentHeightVal: number) => {
    if (!plantingDateStr || !currentHeightVal) return 0;
    const plantingDate = new Date(plantingDateStr).getTime();
    const now = Date.now();
    const diffInMs = now - plantingDate;
    if (diffInMs <= 0) return 0;
    
    const weeks = diffInMs / (1000 * 60 * 60 * 24 * 7);
    return parseFloat((currentHeightVal / weeks).toFixed(2));
  };

  const finalizeResult = () => {
    if (!currentResult) return;
    
    const height = parseFloat(heightInput);
    const growthRate = plantingDateInput ? calculateGrowthRate(plantingDateInput, height) : undefined;
    
    const finalResult: AnalysisResult = { 
      ...currentResult, 
      plantNickname: nicknameInput || 'Unnamed Plant',
      plantingDate: plantingDateInput ? new Date(plantingDateInput).getTime() : undefined,
      currentHeight: isNaN(height) ? undefined : height,
      growthRate: growthRate
    };

    setHistory(prev => [finalResult, ...prev]);
    setCurrentResult(null);
    setNicknameInput('');
    setPlantingDateInput('');
    setHeightInput('');
    setFilterNickname(null);
    setView('history');
  };

  const handleDeleteRecord = (id: string) => {
    if (window.confirm("Are you sure you want to delete this diagnostic record?")) {
      setHistory(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        handleCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to permanently clear all analysis history? This cannot be undone.")) {
      setHistory([]);
      setCurrentResult(null);
      setFilterNickname(null);
      if (view === 'history' || view === 'dashboard') {
        setView('scan');
      }
    }
  };

  const uniquePlantNicknames = Array.from(new Set(history.map(h => h.plantNickname).filter(Boolean))) as string[];

  const filteredHistory = filterNickname 
    ? history.filter(item => item.plantNickname === filterNickname)
    : history;

  const navigateAndFilter = (name: string) => {
    setFilterNickname(name);
    setView('history');
  };

  const resetFilterAndSwitchView = (newView: 'scan' | 'dashboard' | 'history' | 'encyclopedia') => {
    setFilterNickname(null);
    setView(newView);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 z-10 flex flex-col h-screen sticky top-0 shadow-sm">
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex items-center gap-3 mb-8 cursor-pointer group" onClick={() => resetFilterAndSwitchView('scan')}>
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-emerald-200 group-hover:scale-110 transition-transform">
              <i className="fas fa-leaf"></i>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight">FloraGuard AI</h1>
          </div>

          <nav className="space-y-2">
            <NavItem active={view === 'scan'} onClick={() => resetFilterAndSwitchView('scan')} icon="fa-camera" label="Live Analysis" />
            <NavItem active={view === 'dashboard'} onClick={() => resetFilterAndSwitchView('dashboard')} icon="fa-chart-pie" label="Insights" />
            <NavItem active={view === 'history' && !filterNickname} onClick={() => resetFilterAndSwitchView('history')} icon="fa-history" label="All History" />
            <NavItem active={view === 'encyclopedia'} onClick={() => resetFilterAndSwitchView('encyclopedia')} icon="fa-book-open" label="Knowledge" />
          </nav>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-3 px-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">My Collection</h4>
              {uniquePlantNicknames.length > 0 && (
                <button 
                  onClick={clearHistory}
                  className="text-[8px] font-black text-red-400 hover:text-red-600 uppercase tracking-tighter transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>
            <div className="space-y-1">
              {uniquePlantNicknames.length === 0 && <div className="px-4 text-[10px] text-slate-400 italic">No plants tracked yet</div>}
              {uniquePlantNicknames.map(name => (
                <button 
                  key={name} 
                  onClick={() => navigateAndFilter(name)}
                  className={`w-full text-left px-4 py-2 text-xs font-medium rounded-lg truncate transition-all active:scale-95 ${filterNickname === name ? 'bg-emerald-50 text-emerald-700 font-bold shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <i className={`fas fa-tag mr-2 ${filterNickname === name ? 'text-emerald-600' : 'text-emerald-500 opacity-50'}`}></i>
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 space-y-6">
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
               <h4 className="text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">Environmental Context</h4>
               <SensorPanel />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100">
           <div className="bg-emerald-900 rounded-2xl p-4 text-white shadow-xl shadow-emerald-900/20">
              <div className="text-[10px] opacity-60 mb-1 uppercase font-bold tracking-widest">Edge Node Status</div>
              <div className="flex items-center gap-2 font-medium text-sm">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                Vitals Synchronized
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          
          {view === 'scan' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Plant Health Monitor</h2>
                  <p className="text-slate-500 mt-1">Computer vision powered leaf diagnostics and growth velocity tracking.</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-slate-600 text-xs font-bold uppercase tracking-wide hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm active:scale-95">
                    <i className="fas fa-upload text-emerald-600"></i>
                    Upload
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <div className="xl:col-span-7">
                  <CameraView onCapture={handleCapture} isProcessing={isProcessing} />
                  
                  <div className="mt-6 flex flex-wrap gap-3">
                    {['Growth Tracking', 'Chlorophyll Mapping', 'Spatial Pattern Analysis', 'Multispectral Simulation'].map(feat => (
                      <div key={feat} className="px-3 py-1.5 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 shadow-sm">
                        <i className="fas fa-microscope text-emerald-500"></i>
                        {feat}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="xl:col-span-5">
                  {!currentResult && !isProcessing && (
                    <div className="h-full flex flex-col justify-center text-center p-12 bg-white rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
                      <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-6 text-3xl shadow-inner">
                        <i className="fas fa-camera-retro"></i>
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">Initialize Inference</h3>
                      <p className="text-slate-500 text-sm mb-8 leading-relaxed">Capture a high-resolution frame of a leaf to begin the neural processing pipeline.</p>
                      <div className="grid grid-cols-2 gap-3 text-left">
                        <InferenceStep number="01" label="Frame Capture" />
                        <InferenceStep number="02" label="Color Analysis" />
                        <InferenceStep number="03" label="Pattern Match" />
                        <InferenceStep number="04" label="Diagnosis" />
                      </div>
                    </div>
                  )}

                  {isProcessing && (
                    <div className="h-full flex flex-col justify-center p-10 bg-white rounded-3xl border border-slate-100 shadow-sm text-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-emerald-500/5 animate-pulse"></div>
                      <div className="mb-8">
                        <div className="relative w-28 h-28 mx-auto">
                           <div className="absolute inset-0 border-[6px] border-slate-100 rounded-full"></div>
                           <div className="absolute inset-0 border-[6px] border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                           <div className="absolute inset-0 flex items-center justify-center text-emerald-600">
                              <i className="fas fa-brain text-3xl animate-bounce"></i>
                           </div>
                        </div>
                      </div>
                      <h3 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tighter">Inference Processing</h3>
                      <div className="space-y-2 mt-6 text-left">
                        <ProcessingBar label="IMAGE_PREPRO" progress={100} />
                        <ProcessingBar label="TENSOR_MAP" progress={65} active />
                        <ProcessingBar label="SOFTMAX_CLASS" progress={0} />
                      </div>
                    </div>
                  )}

                  {currentResult && !isProcessing && (
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl animate-in zoom-in-95 duration-300 ring-4 ring-emerald-500/10">
                      <div className="flex items-center justify-between mb-6">
                        <div className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]">Diagnosis Ready</div>
                        <button onClick={() => setCurrentResult(null)} className="text-slate-300 hover:text-red-500 transition-colors active:scale-95">
                          <i className="fas fa-times-circle text-xl"></i>
                        </button>
                      </div>
                      <div className="space-y-5">
                        <div className="flex items-center gap-4">
                           <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-md ${
                              currentResult.status === HealthStatus.HEALTHY ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-red-500 text-white shadow-red-200'
                           }`}>
                              <i className={`fas ${currentResult.status === HealthStatus.HEALTHY ? 'fa-check' : 'fa-exclamation'}`}></i>
                           </div>
                           <div>
                              <div className="text-xs text-slate-400 font-bold uppercase tracking-tight">Status</div>
                              <div className="text-xl font-black text-slate-800 leading-none">{currentResult.status}</div>
                           </div>
                        </div>

                        <div className="space-y-4 pt-2 border-t border-slate-100">
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest px-1 flex items-center gap-2">
                              <i className="fas fa-tag"></i> Plant Tag / Nickname
                            </label>
                            <input 
                              type="text" 
                              placeholder="e.g. Balcony Fern" 
                              value={nicknameInput}
                              onChange={(e) => setNicknameInput(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest px-1 flex items-center gap-2">
                                <i className="fas fa-calendar-plus"></i> Planting Date
                              </label>
                              <input 
                                type="date" 
                                value={plantingDateInput}
                                onChange={(e) => setPlantingDateInput(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 outline-none"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest px-1 flex items-center gap-2">
                                <i className="fas fa-ruler-vertical"></i> Height (cm)
                              </label>
                              <input 
                                type="number" 
                                placeholder="0.0"
                                value={heightInput}
                                onChange={(e) => setHeightInput(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500/20 outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={finalizeResult}
                          className="w-full bg-emerald-600 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
                        >
                          Save to Profile
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {view === 'dashboard' && (
            <div className="animate-in fade-in duration-500">
              <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Environmental Metrics</h2>
                  <p className="text-slate-500">Aggregate health data from the sensor network.</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 shadow-sm">
                  REFRESHED: JUST NOW
                </div>
              </header>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                 <DashboardStat label="Total Assessments" value={history.length} trend="+2 today" icon="fa-fingerprint" />
                 <DashboardStat 
                    label="Ecosystem Vitality" 
                    value={history.length > 0 ? `${(history.filter(h => h.status === HealthStatus.HEALTHY).length / history.length * 100).toFixed(0)}%` : '0%'} 
                    trend="Stable"
                    icon="fa-heartbeat"
                 />
                 <DashboardStat label="Model Certainty" value="94.2%" trend="Optimal" icon="fa-bullseye" />
              </div>

              <AnalysisDashboard history={history} />
            </div>
          )}

          {view === 'history' && (
            <div className="animate-in fade-in duration-500 space-y-8">
              <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                    {filterNickname ? `Profile: ${filterNickname}` : 'Diagnostic Logs'}
                  </h2>
                  <p className="text-slate-500">
                    {filterNickname 
                      ? `Viewing all ${filteredHistory.length} assessments for ${filterNickname}.` 
                      : 'Historical record of all plant health assessments.'
                    }
                  </p>
                </div>
                <div className="flex gap-2">
                  {filterNickname && (
                    <button 
                      onClick={() => setFilterNickname(null)}
                      className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg transition-all border border-emerald-100 shadow-sm active:scale-95"
                    >
                      SHOW ALL
                    </button>
                  )}
                  {history.length > 0 && (
                    <button 
                      onClick={clearHistory}
                      className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-4 py-2 rounded-lg transition-all border border-red-100 shadow-sm active:scale-95"
                    >
                      CLEAR LOGS
                    </button>
                  )}
                </div>
              </header>

              <div className="space-y-8">
                {filteredHistory.length === 0 ? (
                  <div className="text-center p-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <i className="fas fa-folder-open text-4xl text-slate-200 mb-4"></i>
                    <p className="text-slate-500 font-medium">No diagnostic history found for this view.</p>
                    <button 
                      onClick={() => resetFilterAndSwitchView('scan')}
                      className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold shadow-md hover:bg-emerald-700 transition-all active:scale-95"
                    >
                      Start New Scan
                    </button>
                  </div>
                ) : (
                  filteredHistory.map((item) => (
                    <div key={item.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-300">
                      <ResultCard 
                        result={item} 
                        onDelete={() => handleDeleteRecord(item.id)}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {view === 'encyclopedia' && (
            <div className="animate-in fade-in duration-500 space-y-8">
              <header>
                <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Botanical Encyclopedia</h2>
                <p className="text-slate-500">A guide to common plant issues detected by the FloraGuard AI system.</p>
              </header>
              <Encyclopedia />
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-300 group active:scale-95 ${active ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-200 scale-105' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
  >
    <i className={`fas ${icon} ${active ? 'text-white' : 'text-slate-400 group-hover:text-emerald-500'}`}></i>
    <span className="text-sm tracking-tight">{label}</span>
  </button>
);

const InferenceStep = ({ number, label }: { number: string, label: string }) => (
  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 shadow-sm">
    <span className="text-[10px] font-black text-emerald-600 bg-emerald-100 w-6 h-6 rounded-md flex items-center justify-center">{number}</span>
    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">{label}</span>
  </div>
);

const ProcessingBar = ({ label, progress, active }: { label: string, progress: number, active?: boolean }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[8px] font-black text-slate-400 tracking-widest uppercase">
      <span>{label}</span>
      <span>{progress}%</span>
    </div>
    <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
      <div 
        className={`h-full transition-all duration-500 ${active ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`} 
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  </div>
);

const DashboardStat = ({ label, value, trend, icon }: { label: string, value: any, trend: string, icon: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow cursor-default">
    <div className="absolute -right-2 -bottom-2 opacity-5 transition-transform group-hover:scale-150 duration-700 text-emerald-900">
      <i className={`fas ${icon} text-6xl`}></i>
    </div>
    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</div>
    <div className="text-3xl font-black text-slate-800 mb-2">{value}</div>
    <div className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-wider border border-emerald-100">
      {trend}
    </div>
  </div>
);

export default App;
