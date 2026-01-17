
import React, { useState } from 'react';
import { AnalysisResult, HealthStatus } from '../types';
import BotanistChat from './BotanistChat';

interface ResultCardProps {
  result: AnalysisResult;
  onDelete?: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onDelete }) => {
  const [showChat, setShowChat] = useState(false);

  const getStatusColor = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.HEALTHY: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case HealthStatus.DISEASE: return 'bg-red-100 text-red-700 border-red-200';
      case HealthStatus.NUTRIENT_DEFICIENCY: return 'bg-amber-100 text-amber-700 border-amber-200';
      case HealthStatus.STRESS: return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleExport = (e: React.MouseEvent) => {
    e.stopPropagation();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `plant_analysis_${result.id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const getPlantAge = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days < 7) return `${days} days old`;
    const weeks = Math.floor(days / 7);
    return `${weeks} weeks old`;
  };

  return (
    <div className="space-y-6 relative group">
      {showChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md h-[600px] animate-in zoom-in-95 duration-200">
            <BotanistChat diagnosis={result} onClose={() => setShowChat(false)} />
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3 relative overflow-hidden rounded-2xl border-4 border-white shadow-md">
          <img 
            src={result.imageUrl} 
            alt="Captured Plant" 
            className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-105" 
          />
          <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded text-[8px] font-mono tracking-tighter">
            IMG_ID: {result.id.toUpperCase()}
          </div>
          {result.plantNickname && (
            <div className="absolute bottom-2 left-2 bg-emerald-600 text-white px-3 py-1 rounded-lg text-xs font-bold shadow-lg flex items-center gap-2">
              <i className="fas fa-tag"></i>
              {result.plantNickname}
            </div>
          )}
          {result.insectCount > 0 && (
            <div className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1 shadow-lg animate-bounce">
              <i className="fas fa-bug"></i>
              {result.insectCount} PESTS FOUND
            </div>
          )}
        </div>
        <div className="md:w-2/3 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-black text-slate-800 leading-tight">{result.plantType || "Unknown Species"}</h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-xs mt-1">
                <span className="italic font-mono text-emerald-700">{result.scientificName}</span>
                <span className="font-bold text-slate-400">Family: {result.family}</span>
                <div className="flex items-center gap-1">
                  <i className="far fa-clock"></i>
                  {new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button 
                onClick={() => setShowChat(true)}
                className="px-3 py-1.5 bg-emerald-600 text-white text-[10px] font-bold uppercase rounded-lg shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-2"
              >
                <i className="fas fa-comment-dots"></i>
                Consult
              </button>
              <button 
                onClick={handleExport}
                className="p-2 bg-slate-50 text-slate-400 hover:text-emerald-600 border border-slate-100 rounded-lg transition-all active:scale-95"
                title="Export JSON"
              >
                <i className="fas fa-file-export"></i>
              </button>
              {onDelete && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="p-2 bg-red-50 text-red-400 hover:text-red-600 border border-red-100 rounded-lg transition-all active:scale-95"
                  title="Delete Record"
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              )}
              <span className={`px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wide ${getStatusColor(result.status)}`}>
                {result.status}
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-lg">
              <i className="fas fa-heart-pulse text-emerald-600 text-xs"></i>
              <span className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Vigor Index: {result.vigorScore}%</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-100 rounded-lg">
              <i className="fas fa-bug text-red-600 text-xs"></i>
              <span className="text-[10px] font-black text-red-800 uppercase tracking-widest">Pests Detected: {result.insectCount}</span>
            </div>
          </div>

          {result.growthRate !== undefined && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
               <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 flex flex-col justify-center">
                  <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Growth Rate</span>
                  <div className="text-sm font-bold text-emerald-800">{result.growthRate} <span className="text-[10px] font-medium opacity-60">cm/week</span></div>
               </div>
               <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 flex flex-col justify-center">
                  <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Plant Age</span>
                  <div className="text-sm font-bold text-emerald-800">{getPlantAge(result.plantingDate!)}</div>
               </div>
               <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 flex flex-col justify-center">
                  <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Current Stature</span>
                  <div className="text-sm font-bold text-emerald-800">{result.currentHeight} <span className="text-[10px] font-medium opacity-60">cm</span></div>
               </div>
            </div>
          )}

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <i className="fas fa-quote-right text-4xl text-slate-300"></i>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed relative z-10">
              {result.analysis}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatItem label="Vigor" value={result.vigorScore} color={result.vigorScore > 70 ? 'emerald' : result.vigorScore > 40 ? 'amber' : 'orange'} />
            <StatItem label="Yellowing" value={result.colorData.yellowingFactor} color="amber" />
            <StatItem label="Browning" value={result.colorData.browningFactor} color="orange" />
            <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
              <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Health Distribution</span>
              <div className="mt-2 h-4 w-full rounded-full flex overflow-hidden border border-slate-100">
                <div className="h-full" style={{ width: `${result.vigorScore}%`, backgroundColor: '#10b981' }}></div>
                <div className="h-full" style={{ width: `${result.colorData.yellowingFactor}%`, backgroundColor: '#f59e0b' }}></div>
                <div className="h-full" style={{ width: `${result.colorData.browningFactor}%`, backgroundColor: '#7c2d12' }}></div>
                <div className="h-full flex-1 bg-slate-100"></div>
              </div>
              <div className="flex justify-between text-[6px] font-black text-slate-300 mt-1 uppercase tracking-tighter">
                <span>VIGOR</span>
                <span>YELL</span>
                <span>BROW</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
            <i className="fas fa-bolt text-amber-500"></i>
            Actionable Remediation
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">CODE: {result.status.substring(0,3).toUpperCase()}_01</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.recommendations.map((rec, idx) => (
            <div key={idx} className="group/rec bg-slate-50/50 p-4 rounded-xl border border-slate-100 hover:bg-white hover:shadow-md hover:border-emerald-200 transition-all cursor-default">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-lg transition-all group-hover/rec:scale-110 ${
                    rec.category === 'Watering' ? 'bg-blue-50 text-blue-600' :
                    rec.category === 'Fertilization' ? 'bg-emerald-50 text-emerald-600' :
                    rec.category === 'Pest Control' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    <i className={`fas ${
                      rec.category === 'Watering' ? 'fa-tint' :
                      rec.category === 'Fertilization' ? 'fa-seedling' :
                      rec.category === 'Pest Control' ? 'fa-bug' : 'fa-sun'
                    }`}></i>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 text-sm">{rec.title}</span>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">{rec.category}</div>
                  </div>
                </div>
                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border ${
                  rec.priority === 'High' ? 'bg-red-50 text-red-500 border-red-100' : 
                  rec.priority === 'Medium' ? 'bg-amber-50 text-amber-500 border-amber-100' : 'bg-blue-50 text-blue-500 border-blue-100'
                }`}>
                  {rec.priority}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">{rec.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatItem = ({ label, value, color }: { label: string, value: number, color: string }) => {
  const colorMap: Record<string, string> = {
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-400',
    orange: 'bg-orange-700',
    blue: 'bg-blue-500'
  };
  
  return (
    <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
      <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">{label}</span>
      <div className="text-lg font-bold text-slate-800 leading-none tabular-nums">{value}%</div>
      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
        <div className={`h-full transition-all duration-1000 ${colorMap[color]}`} style={{ width: `${value}%` }}></div>
      </div>
    </div>
  );
};

export default ResultCard;
