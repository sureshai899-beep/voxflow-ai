import React, { useRef } from 'react';
import { Card, Button, Badge } from '../ui';
import { Globe, UploadCloud, Loader2, RefreshCw, Mail, Cpu, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

interface ProfileData {
    companyName: string;
    website: string;
    supportEmail: string;
    logo: string;
}

interface ProfileSettingsProps {
    profile: ProfileData;
    setProfile: React.Dispatch<React.SetStateAction<ProfileData>>;
    isSaving: boolean;
    isUploading: boolean;
    onSave: () => void;
    onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({
    profile, setProfile, isSaving, isUploading, onSave, onLogoUpload,
}) => {
    const logoInputRef = useRef<HTMLInputElement>(null);

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
            <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
                <div className="flex items-center gap-4 mb-16">
                    <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-inner group-hover:text-primary transition-all duration-500"><Globe size={20} /></div>
                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Corporate Entity Substrate</h3>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-12 mb-16">
                    <div className="relative group/logo">
                        <div className="size-32 rounded-[2.5rem] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden transition-all group-hover/logo:border-primary/20 shadow-inner">
                            {profile.logo
                                ? <img src={profile.logo} className="size-full object-contain p-4 transition-transform group-hover/logo:scale-110" alt="Company Logo" />
                                : <Cpu size={48} className="text-slate-200" />
                            }
                            {isUploading && (
                                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                                    <Loader2 className="animate-spin text-primary" size={32} />
                                </div>
                            )}
                        </div>
                        <button
                            aria-label="Upload company logo"
                            onClick={() => logoInputRef.current?.click()}
                            className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-2xl hover:scale-110 transition-transform disabled:opacity-50"
                            disabled={isUploading}
                        >
                            <UploadCloud size={18} />
                        </button>
                        <input type="file" ref={logoInputRef} className="hidden" onChange={onLogoUpload} accept="image/*" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h4 className="font-[950] text-2xl text-slate-900 uppercase tracking-tighter leading-none mb-3">Brand Identity.</h4>
                        <p className="text-sm text-textMuted font-medium italic mb-6">"Synchronize your organizational insignia across all customer-facing neural gateways."</p>
                        <div className="flex gap-4 justify-center md:justify-start">
                            <Badge variant="neutral" className="bg-slate-100 text-slate-400 border-none font-black text-[9px] px-3 tracking-widest uppercase">SVG / PNG</Badge>
                            <Badge variant="neutral" className="bg-slate-100 text-slate-400 border-none font-black text-[9px] px-3 tracking-widest uppercase">Max 2MB</Badge>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
                    <div className="space-y-4">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Entity Name</label>
                        <input type="text" value={profile.companyName} onChange={e => setProfile(p => ({ ...p, companyName: e.target.value }))} className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-5 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner" />
                    </div>
                    <div className="space-y-4">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Universal Asset Identifier (URL)</label>
                        <input type="text" value={profile.website} onChange={e => setProfile(p => ({ ...p, website: e.target.value }))} className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-5 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner" />
                    </div>
                    <div className="space-y-4 md:col-span-2">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Master Support Node (Email)</label>
                        <div className="relative">
                            <Mail className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                            <input type="email" value={profile.supportEmail} onChange={e => setProfile(p => ({ ...p, supportEmail: e.target.value }))} className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] pl-16 pr-8 py-5 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner" />
                        </div>
                    </div>
                </div>

                <div className="pt-10 border-t border-slate-50 flex justify-end">
                    <Button onClick={onSave} isLoading={isSaving} className="h-20 px-16 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary/20 gap-3 border-none hover:scale-105 transition-transform">
                        <RefreshCw size={20} /> Synchronize Profile
                    </Button>
                </div>
            </Card>

            <Card className="p-10 bg-slate-950 border-none rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group flex flex-col items-center justify-center text-center">
                <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
                <Activity size={64} className="text-primary mb-8 animate-pulse opacity-40" />
                <h4 className="text-2xl font-[950] tracking-tighter uppercase mb-4 leading-none">Substrate <br />Performance.</h4>
                <p className="text-slate-400 text-xs font-medium mb-8 italic px-8">"Your organizational identity is currently propagating across 42 global nodes."</p>
                <Badge variant="primary" className="border-none font-black uppercase text-[9px] tracking-widest px-4 py-1.5">High Stability</Badge>
            </Card>
        </motion.div>
    );
};

export default ProfileSettings;
