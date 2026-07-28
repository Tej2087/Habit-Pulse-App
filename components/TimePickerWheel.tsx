import React, { useRef, useEffect } from 'react';
import { ChevronUp, ChevronDown, Clock, Sparkles } from 'lucide-react';

interface TimePickerWheelProps {
  value: string; // "HH:mm" format (24h)
  onChange: (time: string) => void;
}

export const TimePickerWheel: React.FC<TimePickerWheelProps> = ({ value, onChange }) => {
  const [hoursStr, minutesStr] = (value || '08:00').split(':');
  const hours = parseInt(hoursStr || '8', 10);
  const minutes = parseInt(minutesStr || '0', 10);

  const updateTime = (newH: number, newM: number) => {
    const h = (newH + 24) % 24;
    const m = (newM + 60) % 60;
    const formatted = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    onChange(formatted);
  };

  const handleHourWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) updateTime(hours + 1, minutes);
    else if (e.deltaY > 0) updateTime(hours - 1, minutes);
  };

  const handleMinuteWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) updateTime(hours, minutes + 5);
    else if (e.deltaY > 0) updateTime(hours - 5, minutes);
  };

  const presets = [
    { label: '06:00 AM', time: '06:00' },
    { label: '08:00 AM', time: '08:00' },
    { label: '12:00 PM', time: '12:00' },
    { label: '06:00 PM', time: '18:00' },
    { label: '09:00 PM', time: '21:00' },
  ];

  return (
    <div className="space-y-4">
      {/* Scroll Wheel Controls */}
      <div className="bg-rich-black p-4 rounded-3xl border border-white/10 flex flex-col items-center justify-center gap-3 shadow-inner">
        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-bronze-taupe flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          <span>Interactive Time Spinner</span>
        </div>

        <div className="flex items-center justify-center gap-4 sm:gap-6 py-2 select-none">
          {/* Hours Spinner Column */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => updateTime(hours + 1, minutes)}
              className="p-2 text-off-white/40 hover:text-bronze-taupe transition-colors active:scale-90"
              title="Increase Hour"
            >
              <ChevronUp className="w-6 h-6" />
            </button>

            <div
              onWheel={handleHourWheel}
              className="w-16 h-16 sm:w-20 sm:h-20 bg-gunmetal rounded-2xl border border-white/10 flex items-center justify-center text-2xl sm:text-3xl font-black text-off-white shadow-lg cursor-ns-resize hover:border-bronze-taupe/40 transition-all"
            >
              {hours.toString().padStart(2, '0')}
            </div>

            <button
              type="button"
              onClick={() => updateTime(hours - 1, minutes)}
              className="p-2 text-off-white/40 hover:text-bronze-taupe transition-colors active:scale-90"
              title="Decrease Hour"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
            <span className="text-[8px] font-bold uppercase tracking-widest text-off-white/30 mt-1">Hours</span>
          </div>

          <span className="text-3xl font-black text-bronze-taupe animate-pulse mb-6">:</span>

          {/* Minutes Spinner Column */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => updateTime(hours, minutes + 5)}
              className="p-2 text-off-white/40 hover:text-bronze-taupe transition-colors active:scale-90"
              title="Increase Minutes (+5)"
            >
              <ChevronUp className="w-6 h-6" />
            </button>

            <div
              onWheel={handleMinuteWheel}
              className="w-16 h-16 sm:w-20 sm:h-20 bg-gunmetal rounded-2xl border border-white/10 flex items-center justify-center text-2xl sm:text-3xl font-black text-off-white shadow-lg cursor-ns-resize hover:border-bronze-taupe/40 transition-all"
            >
              {minutes.toString().padStart(2, '0')}
            </div>

            <button
              type="button"
              onClick={() => updateTime(hours, minutes - 5)}
              className="p-2 text-off-white/40 hover:text-bronze-taupe transition-colors active:scale-90"
              title="Decrease Minutes (-5)"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
            <span className="text-[8px] font-bold uppercase tracking-widest text-off-white/30 mt-1">Mins</span>
          </div>

          {/* AM / PM or Format indicator */}
          <div className="flex flex-col justify-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => updateTime(hours < 12 ? hours + 12 : hours - 12, minutes)}
              className="px-3 py-2 bg-gunmetal border border-white/10 rounded-xl text-[10px] font-black uppercase text-bronze-taupe hover:border-bronze-taupe/50 transition-all active:scale-95"
            >
              {hours >= 12 ? 'PM' : 'AM'}
            </button>
          </div>
        </div>

        {/* Native fallback input */}
        <div className="flex items-center gap-2 pt-2 border-t border-white/5 w-full justify-between px-2">
          <span className="text-[8px] font-bold uppercase tracking-widest text-off-white/30">Manual Input</span>
          <input
            type="time"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="bg-gunmetal text-off-white text-xs font-bold px-3 py-1.5 rounded-lg border border-white/10 outline-none focus:border-bronze-taupe"
          />
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2 justify-center">
        {presets.map((p) => (
          <button
            key={p.time}
            type="button"
            onClick={() => onChange(p.time)}
            className={`px-3 py-1.5 rounded-xl border text-[8px] font-black uppercase tracking-wider transition-all ${
              value === p.time
                ? 'bg-bronze-taupe text-rich-black border-bronze-taupe shadow-md'
                : 'bg-rich-black text-off-white/40 border-white/5 hover:border-white/20'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TimePickerWheel;
