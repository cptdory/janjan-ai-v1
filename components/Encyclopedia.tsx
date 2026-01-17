
import React from 'react';
import { PlantIssue } from '../types';

const COMMON_ISSUES: PlantIssue[] = [
  {
    id: 'n1',
    name: 'Nitrogen Deficiency',
    category: 'Nutrient',
    symptoms: ['Yellowing of older leaves', 'Stunted growth', 'Pale green color'],
    causes: 'Insufficient nitrogen in soil or pH imbalance preventing uptake.',
    treatment: 'Apply nitrogen-rich fertilizer like urea or blood meal.'
  },
  {
    id: 'd1',
    name: 'Powdery Mildew',
    category: 'Disease',
    symptoms: ['White powdery spots on leaves', 'Curling leaves', 'Premature leaf drop'],
    causes: 'High humidity and poor air circulation; fungal spores.',
    treatment: 'Improve air flow, remove infected parts, use neem oil or fungicides.'
  },
  {
    id: 's1',
    name: 'Under-watering',
    category: 'Stress',
    symptoms: ['Wilting', 'Dry, crispy leaf edges', 'Slow growth'],
    causes: 'Extended periods without water or low soil moisture retention.',
    treatment: 'Deeply saturate the soil and establish a consistent watering schedule.'
  },
  {
    id: 'p1',
    name: 'Spider Mites',
    category: 'Pests',
    symptoms: ['Tiny yellow/white speckles', 'Fine webbing on undersides', 'Dull leaf appearance'],
    causes: 'Hot, dry conditions favor mite reproduction.',
    treatment: 'Increase humidity, wash leaves with soapy water, use predatory mites.'
  }
];

const Encyclopedia: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {COMMON_ISSUES.map(issue => (
        <div key={issue.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-slate-800">{issue.name}</h3>
            <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-wider">
              {issue.category}
            </span>
          </div>
          
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Key Symptoms</span>
              <div className="flex flex-wrap gap-2">
                {issue.symptoms.map((s, idx) => (
                  <span key={idx} className="bg-emerald-50 text-emerald-700 text-xs px-2.5 py-1 rounded-lg border border-emerald-100">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Primary Cause</span>
              <p className="text-sm text-slate-600">{issue.causes}</p>
            </div>

            <div className="p-4 bg-emerald-900 rounded-2xl text-emerald-50">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block mb-1">Remediation Protocol</span>
              <p className="text-sm italic">{issue.treatment}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Encyclopedia;
