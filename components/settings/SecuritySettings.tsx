import React from 'react';
import { Card, Button, Toggle } from '../ui';
import { Shield, ShieldCheck, Database, ChevronRight, Terminal } from 'lucide-react';
import { motion } from 'framer-motion';

interface MetaSettings {
    timezone: string;
    retention: string;
    gdpr: boolean;
}

interface SecuritySettingsProps {
    metaSettings: MetaSettings;
    setMetaSettings: React.Dispatch<React.SetStateAction<MetaSettings>>;
    isSaving: boolean;
    onSave: () => void;
}

const SecuritySettings: React.FC<SecuritySettingsProps> = ({
    metaSettings, setMetaSettings, isSaving, onSave,
}) => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
        <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
            <div className="flex items-center gap-4 mb-16">
                <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner group-hover:text-primary transition-all duration-500"><Shield size={20} /></div>
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Governance &amp; Data Sovereignty</h3>
            </div>

            <div className="space-y-12">
                <div className="flex items-start justify-between gap-12 group/item">
                    <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                            <div className="size-10 bg-success/10 rounded-xl text-success flex items-center justify-center group-hover/item:bg-success group-hover/item:text-white transition-all"><ShieldCheck size={20} /></div>
                            <h4 className="font-[950] text-xl text-slate-900 uppercase tracking-tighter">Privacy Protocol (GDPR)</h4>
                        </div>
                        <p className="text-sm text-textMuted font-medium leading-relaxed italic ml-14">"Enable automatic consent recording, PII masking, and autonomous data erasure request fulfillment nodes."</p>
                    </div>
                    <div className="pt-4">
                        <Toggle enabled={metaSettings.gdpr} onChange={(v) => setMetaSettings(m => ({ ...m, gdpr: v }))} />
                    </div>
                </div>

                <div className="h-px bg-slate-50" />

                <div className="space-y-6">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-3">
                        <Database size={14} /> Data Retention Substrate
                    </label>
                    <div className="relative w-full">
                        <select
                            aria-label="Data retention period"
                            value={metaSettings.retention}
                            onChange={(e) => setMetaSettings(m => ({ ...m, retention: e.target.value }))}
                            className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] px-10 py-8 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all appearance-none cursor-pointer shadow-inner"
                        >
                            <option value="30 Days">30 Days (Ephemeral)</option>
                            <option value="90 Days">90 Days (Persistent)</option>
                            <option value="1 Year">1 Year (Archival)</option>
                            <option value="Indefinite">Indefinite (Siloed)</option>
                        </select>
                        <ChevronRight size={24} className="absolute right-10 top-1/2 -translate-y-1/2 rotate-90 text-primary pointer-events-none" />
                    </div>
                </div>
            </div>

            <div className="mt-12 pt-10 border-t border-slate-50 flex justify-end">
                <Button onClick={onSave} isLoading={isSaving} className="h-20 px-16 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary/20 border-none hover:scale-105 transition-transform">
                    Sync Security Matrix
                </Button>
            </div>
        </Card>

        <Card className="p-12 bg-slate-950 border-none rounded-[4rem] text-white shadow-2xl relative overflow-hidden flex flex-col items-center justify-center text-center">
            <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
            <Terminal size={80} className="text-primary mb-8 opacity-40 animate-pulse" />
            <h4 className="text-2xl font-[950] tracking-tighter uppercase mb-4 leading-none">Security Auditor</h4>
            <p className="text-slate-400 text-xs font-medium mb-12 italic leading-relaxed px-8">"All organizational modifications are signed and archived in the immutable audit substrate for compliance review."</p>
            <Button variant="secondary" className="w-full h-16 rounded-[2rem] bg-white text-slate-950 font-[950] uppercase text-[10px] tracking-[0.2em] border-none hover:bg-slate-100 transition-transform hover:scale-105">
                View Audit Ledger
            </Button>
        </Card>
    </motion.div>
);

export default SecuritySettings;
