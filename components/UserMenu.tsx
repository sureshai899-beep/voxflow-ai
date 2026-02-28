import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Settings, LogOut, ChevronUp, Shield, Bell, UserCircle } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { setAuth } from '../store/slices';
import { authService } from '../services/auth';
import { useNavigate, Link } from 'react-router-dom';

const UserMenu = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await authService.signOut();
        dispatch(setAuth(null));
        navigate('/');
    };

    if (!user) return null;

    return (
        <div className="relative px-2 mt-auto pt-6 border-t border-white/5">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all group ${isOpen ? 'bg-white/10' : 'hover:bg-white/5'}`}
            >
                <div className="size-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-white transition-colors overflow-hidden">
                    {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                        <User size={20} />
                    )}
                </div>
                <div className="flex-1 text-left min-w-0">
                    <p className="text-xs font-[950] text-white truncate uppercase tracking-tighter">{user.name || 'Anonymous User'}</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mt-1 truncate">{user.email}</p>
                </div>
                <ChevronUp size={16} className={`text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute bottom-full left-2 right-2 mb-2 bg-[#020617] border border-white/10 rounded-3xl shadow-2xl z-50 overflow-hidden p-2 backdrop-blur-2xl"
                        >
                            <div className="p-4 border-b border-white/5 mb-2">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">Identity Node</p>
                                <p className="text-xs font-bold text-white uppercase">{user.role || 'Guest'}</p>
                            </div>

                            <div className="space-y-1">
                                <Link
                                    to="/app/settings"
                                    onClick={() => setIsOpen(false)}
                                    className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all"
                                >
                                    <UserCircle size={18} />
                                    <span className="text-[11px] font-[950] uppercase tracking-widest">Profile Matrix</span>
                                </Link>
                                <Link
                                    to="/app/settings"
                                    onClick={() => setIsOpen(false)}
                                    className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all"
                                >
                                    <Settings size={18} />
                                    <span className="text-[11px] font-[950] uppercase tracking-widest">Calibrate Center</span>
                                </Link>
                                <button className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all">
                                    <Bell size={18} />
                                    <span className="text-[11px] font-[950] uppercase tracking-widest">Neural Alerts</span>
                                </button>
                            </div>

                            <div className="h-px bg-white/5 my-2 mx-2" />

                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 p-3 rounded-xl text-error/60 hover:bg-error/10 hover:text-error transition-all"
                            >
                                <LogOut size={18} />
                                <span className="text-[11px] font-[950] uppercase tracking-widest">Sever Connection</span>
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserMenu;
