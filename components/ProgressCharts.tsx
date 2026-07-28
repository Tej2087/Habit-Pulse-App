import React, { useMemo, useState, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line 
} from 'recharts';
import { format, eachDayOfInterval, eachMonthOfInterval, endOfWeek, startOfWeek } from 'date-fns';
import { CompletionLog, Routine, Category } from '../types';
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';

interface ProgressChartsProps {
  logs: CompletionLog[];
  routines: Routine[];
  categories: Category[];
  type: 'volume' | 'domain' | 'efficiency';
}

const ProgressCharts: React.FC<ProgressChartsProps> = ({ logs, routines, categories, type }) => {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');
  const chartRef = useRef<HTMLDivElement>(null);

  const captureGraph = async () => {
    if (!chartRef.current) return;
    try {
      const canvas = await html2canvas(chartRef.current, { backgroundColor: '#1C1E24', scale: 3, useCORS: true, logging: false });
      const link = document.createElement('a');
      link.download = `${type}-analysis-${format(new Date(), 'yyyyMMdd')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) { console.error('Failed to capture graph:', err); }
  };

  const chartData = useMemo(() => {
    const end = new Date();
    if (period === 'week') {
      const start = startOfWeek(end, { weekStartsOn: 0 });
      const intervals = eachDayOfInterval({ start, end: endOfWeek(end, { weekStartsOn: 0 }) });
      return intervals.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const completedCount = logs.filter(l => l.date === dateStr && l.completed).length;
        return { name: format(day, 'EEE'), completed: completedCount, percent: routines.length > 0 ? (completedCount / routines.length) * 100 : 0 };
      });
    } else if (period === 'month') {
      const start = new Date(end.getFullYear(), end.getMonth(), 1);
      const intervals = eachDayOfInterval({ start, end: new Date(end.getFullYear(), end.getMonth() + 1, 0) });
      return intervals.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const completedCount = logs.filter(l => l.date === dateStr && l.completed).length;
        return { name: format(day, 'd'), completed: completedCount, percent: routines.length > 0 ? (completedCount / routines.length) * 100 : 0 };
      });
    } else {
      const start = new Date(end.getFullYear(), 0, 1);
      const months = eachMonthOfInterval({ start, end: new Date(end.getFullYear(), 11, 31) });
      return months.map(m => {
        const monthPrefix = format(m, 'yyyy-MM');
        const completedCount = logs.filter(l => l.date.startsWith(monthPrefix) && l.completed).length;
        return { name: format(m, 'MMM'), completed: completedCount, percent: routines.length > 0 ? (completedCount / (routines.length * 30)) * 100 : 0 };
      });
    }
  }, [logs, routines, period]);

  const pieData = useMemo(() => {
    const data = categories.map(cat => {
      const catRoutines = routines.filter(r => r.category === cat.id);
      const completed = logs.filter(l => l.completed && catRoutines.some(r => r.id === l.routineId)).length;
      return { name: cat.label, value: completed, color: cat.color };
    }).filter(d => d.value > 0);
    
    const total = data.reduce((acc, cur) => acc + cur.value, 0);
    return data.map(d => ({ ...d, percentage: total > 0 ? parseFloat((d.value / total * 100).toFixed(1)) : 0 }));
  }, [logs, routines, categories]);

  const tickColor = getComputedStyle(document.documentElement).getPropertyValue('--off-white').trim() || '#EAEAEA';
  const tickStyle = { fill: tickColor, fontSize: 10, fontWeight: 900, fontFamily: 'Inter' };

  const renderCustomizedPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percentage }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percentage < 5) return null; // Don't render tiny slice labels

    return (
      <text 
        x={x} 
        y={y} 
        fill="#FFFFFF" 
        textAnchor="middle"
        dominantBaseline="central"
        style={{ 
          fontSize: '9px', 
          fontWeight: '900', 
          fontFamily: 'Inter',
          textShadow: '0 1px 3px rgba(0,0,0,0.6)',
          letterSpacing: '0.05em'
        }}
      >
        {`${Math.round(percentage)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-center mb-6">
        <div className="bg-off-white/5 p-1 rounded-2xl flex gap-1 border border-white/5">
          {(['week', 'month', 'year'] as const).map((p) => (
            <button key={p} onClick={() => setPeriod(p)} className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${period === p ? 'bg-bronze-taupe text-rich-black shadow-lg' : 'text-off-white/30 hover:text-off-white/60'}`}>{p}</button>
          ))}
        </div>
      </div>

      <div ref={chartRef} className="luxury-card p-4 md:p-8 relative group text-left min-h-[350px] md:min-h-[400px] overflow-hidden">
        <div className="flex justify-between items-start mb-8">
            <h3 className="text-[10px] font-black text-bronze-taupe uppercase tracking-[0.4em]">
                {type === 'volume' ? 'Volume Analysis' : type === 'domain' ? 'Domain Distribution' : 'Efficiency Curve'}
            </h3>
            <button onClick={captureGraph} className="p-2 bg-off-white/5 rounded-xl text-bronze-taupe transition-colors"><Download className="w-4 h-4" /></button>
        </div>
        
        <div className="h-[280px] md:h-[320px] w-full">
          {type === 'volume' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tickStyle} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={tickStyle} dx={-10} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.03)'}} contentStyle={{backgroundColor: '#1C1E24', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', color: '#EAEAEA', fontSize: '10px', fontWeight: '800'}} />
                <Bar dataKey="completed" fill="#BFA48F" radius={[6, 6, 0, 0]} barSize={period === 'week' ? 32 : 12} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {type === 'domain' && (
            <div className="h-full flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                    <Pie 
                      data={pieData} 
                      cx="50%" 
                      cy="42%" 
                      innerRadius={55} 
                      outerRadius={95} 
                      paddingAngle={4} 
                      dataKey="value" 
                      stroke="none"
                      labelLine={false}
                      label={renderCustomizedPieLabel}
                      animationBegin={0}
                      animationDuration={1200}
                    >
                      {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} style={{ filter: 'drop-shadow(0px 4px 8px rgba(0,0,0,0.3))' }} />)}
                    </Pie>
                    <Tooltip 
                      contentStyle={{backgroundColor: '#1C1E24', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', color: '#EAEAEA', fontSize: '10px', fontWeight: '800'}} 
                      itemStyle={{ fontSize: '10px', fontWeight: '800' }}
                    />
                    <Legend 
                      iconType="circle" 
                      verticalAlign="bottom"
                      wrapperStyle={{
                        paddingTop: '20px', 
                        fontSize: '9px', 
                        fontWeight: '900', 
                        textTransform: 'uppercase', 
                        letterSpacing: '0.15em',
                        color: '#EAEAEA'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="h-full flex items-center justify-center text-off-white/10 uppercase tracking-widest font-black text-[10px]">No Behavioral Data</div>}
            </div>
          )}

          {type === 'efficiency' && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tickStyle} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={tickStyle} dx={-10} />
                <Tooltip contentStyle={{backgroundColor: '#1C1E24', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', color: '#EAEAEA', fontSize: '10px', fontWeight: '800'}} />
                <Line type="monotone" dataKey="percent" stroke="#BFA48F" strokeWidth={4} dot={{r: 5, fill: '#BFA48F', strokeWidth: 0}} activeDot={{r: 8, fill: '#FFF'}} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressCharts;