import React from 'react';
import { Clock } from 'lucide-react';
import { cn } from '../../utils/cn';

export const OpeningHours = ({ openingHours = {}, openStatus = 'Open Now' }) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayIndex = new Date().getDay();
  const currentDayName = days[todayIndex];

  const defaultHours = {
    Monday: '8:00 AM – 11:00 PM',
    Tuesday: '8:00 AM – 11:00 PM',
    Wednesday: '8:00 AM – 11:00 PM',
    Thursday: '8:00 AM – 11:00 PM',
    Friday: '8:00 AM – 12:00 AM',
    Saturday: '9:00 AM – 12:00 AM',
    Sunday: '9:00 AM – 11:00 PM',
  };

  const schedule = Object.keys(openingHours).length > 0 ? openingHours : defaultHours;

  return (
    <div className="space-y-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xs text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-400" />
          Opening Hours
        </h3>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          ● {openStatus}
        </span>
      </div>

      <div className="space-y-1.5 text-xs">
        {days.map((day) => {
          const isToday = day === currentDayName;
          const hours = schedule[day] || '8:00 AM – 11:00 PM';

          return (
            <div
              key={day}
              className={cn(
                'flex items-center justify-between px-3 py-1.5 rounded-lg transition-colors',
                isToday
                  ? 'bg-indigo-500/20 text-indigo-200 font-bold border border-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
              )}
            >
              <div className="flex items-center gap-2">
                <span>{day}</span>
                {isToday && (
                  <span className="text-[10px] uppercase font-bold text-indigo-300 bg-indigo-500/30 px-1.5 py-0.2 rounded">
                    Today
                  </span>
                )}
              </div>
              <span className={cn(isToday ? 'text-indigo-200 font-bold' : 'text-slate-200 font-medium')}>
                {hours}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OpeningHours;
