import React from 'react';
import { Card, Button, Toggle } from '../ui';
import { Clock, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface MetaSettings {
    timezone: string;
    retention: string;
    gdpr: boolean;
}

interface TemporalSettingsProps {
    metaSettings: MetaSettings;
    setMetaSettings: React.Dispatch<React.SetStateAction<MetaSettings>>;
    weeklyHours: Record<string, { start: string; end: string; open: boolean }>;
    updateHours: (day: string, field: string, value: any) => void;
    isSaving: boolean;
    onSave: () => void;
}

const TemporalSettings: React.FC<TemporalSettingsProps> = ({
    metaSettings, setMetaSettings, weeklyHours, updateHours, isSaving, onSave,
}) => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
        <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between mb-16">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner group-hover:text-primary transition-all duration-500"><Clock size={20} /></div>
                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Operational Availability Grid</h3>
                </div>
                <div className="relative w-72">
                    <select
                        aria-label="Select timezone"
                        value={metaSettings.timezone}
                        onChange={(e) => setMetaSettings(m => ({ ...m, timezone: e.target.value }))}
                        className="w-full bg-slate-100 border-2 border-slate-100 rounded-[2rem] px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 outline-none cursor-pointer appearance-none shadow-inner"
                    >
                        <option>UTC-5:00 Eastern Time</option>
                        <option>UTC-8:00 Pacific Time</option>
                        <option>UTC+0:00 GMT</option>
                        <option>UTC+1:00 CET</option>
                    </select>
                    <ChevronRight size={16} className="absolute right-8 top-1/2 -translate-y-1/2 rotate-90 text-primary pointer-events-none" />
                </div>
            </div>

            <div className="space-y-6">
                <div className="flex justify-between items-center mb-6 px-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temporal Day Vector</h4>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Node State &amp; Window</h4>
                </div>

                {Object.keys(weeklyHours).map(day => (
                    <div key={day} className="flex items-center justify-between p-6 rounded-[2.5rem] bg-slate-50/50 border-2 border-transparent hover:bg-white hover:border-slate-100 hover:shadow-2xl transition-all group/day">
                        <div className="w-40 text-lg font-[950] text-slate-900 uppercase tracking-tighter group-hover/day:text-primary transition-colors">{day}</div>
                        <div className="flex items-center gap-10">
                            <div className={`flex items-center gap-4 transition-opacity ${weeklyHours[day].open ? 'opacity-100' : 'opacity-20 pointer-events-none'}`}>
                                <select aria-label={`${day} start time`} value={weeklyHours[day].start} onChange={(e) => updateHours(day, 'start', e.target.value)} className="bg-white border-2 border-slate-100 rounded-xl px-4 py-2.5 text-[10px] font-black text-slate-900 w-32 outline-none focus:border-primary shadow-sm">
                                    <option>08:00 AM</option><option>09:00 AM</option><option>10:00 AM</option>
                                </select>
                                <span className="text-slate-300 font-bold">-</span>
                                <select aria-label={`${day} end time`} value={weeklyHours[day].end} onChange={(e) => updateHours(day, 'end', e.target.value)} className="bg-white border-2 border-slate-100 rounded-xl px-4 py-2.5 text-[10px] font-black text-slate-900 w-32 outline-none focus:border-primary shadow-sm">
                                    <option>04:00 PM</option><option>05:00 PM</option><option>06:00 PM</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-6 min-w-[140px] justify-end">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${weeklyHours[day].open ? 'text-success' : 'text-slate-300'}`}>
                                    {weeklyHours[day].open ? 'Active' : 'Closed'}
                                </span>
                                <Toggle enabled={weeklyHours[day].open} onChange={(v) => updateHours(day, 'open', v)} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-12 pt-10 border-t border-slate-50 flex justify-end">
                <Button onClick={onSave} isLoading={isSaving} className="h-20 px-16 rounded-[2.5rem] bg-slate-950 text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl border-none hover:scale-105 transition-transform">
                    Commit Operational Hub
                </Button>
            </div>
        </Card>
    </motion.div>
);

export default TemporalSettings;
