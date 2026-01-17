
import React, { useState, useEffect } from 'react';
import { SensorData } from '../types';

const SensorPanel: React.FC = () => {
  const [sensors, setSensors] = useState<SensorData>({
    temperature: 24.2,
    humidity: 58,
    lux: 12400,
    soilMoisture: 42
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => ({
        temperature: prev.temperature + (Math.random() - 0.5) * 0.1,
        humidity: Math.min(100, Math.max(0, prev.humidity + (Math.random() - 0.5))),
        lux: Math.max(0, prev.lux + (Math.random() - 0.5) * 50),
        soilMoisture: Math.min(100, Math.max(0, prev.soilMoisture + (Math.random() - 0.5) * 0.2))
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-2 gap-2 mt-4">
      <SensorItem 
        icon="fa-thermometer-half" 
        value={`${sensors.temperature.toFixed(1)}°C`} 
        label="Ambient Temp" 
        color="text-orange-500"
      />
      <SensorItem 
        icon="fa-tint" 
        value={`${sensors.humidity.toFixed(0)}%`} 
        label="Humidity" 
        color="text-blue-500"
      />
      <SensorItem 
        icon="fa-sun" 
        value={`${(sensors.lux / 1000).toFixed(1)}k lx`} 
        label="Luminance" 
        color="text-amber-500"
      />
      <SensorItem 
        icon="fa-water" 
        value={`${sensors.soilMoisture.toFixed(0)}%`} 
        label="Soil Moisture" 
        color="text-indigo-500"
      />
    </div>
  );
};

const SensorItem = ({ icon, value, label, color }: { icon: string, value: string, label: string, color: string }) => (
  <div className="bg-white/50 border border-slate-100 p-2 rounded-xl flex items-center gap-2">
    <div className={`${color} w-6 h-6 rounded-lg bg-white shadow-sm flex items-center justify-center text-[10px]`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <div className="flex flex-col">
      <span className="text-[10px] font-bold text-slate-800 tabular-nums">{value}</span>
      <span className="text-[8px] text-slate-400 uppercase font-bold tracking-tighter">{label}</span>
    </div>
  </div>
);

export default SensorPanel;
