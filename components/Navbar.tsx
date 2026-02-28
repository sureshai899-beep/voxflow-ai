import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, LogOut, LayoutDashboard, Rocket } from 'lucide-react';
import { Button, BrandLogo } from './ui';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { setAuth } from '../store/slices';
import { authService } from '../services/auth';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await authService.signOut();
    dispatch(setAuth(null));
    navigate('/');
  };

  const navLinks = [
    { name: 'Platform', path: '/features' },
    { name: 'Solutions', path: '/use-cases' },
    { name: 'Pricing', path: '/pricing' },
    { name: 'About', path: '/about' },
  ];

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-[100] transition-all duration-1000 flex justify-center px-6 ${scrolled ? 'pb-6' : 'pb-10'
      }`}>
      <nav className={`transition-all duration-1000 flex items-center justify-between gap-12 ${scrolled
          ? 'bg-slate-900/80 backdrop-blur-3xl px-10 py-4 rounded-full border border-white/10 shadow-[0_-30px_60px_-15px_rgba(0,0,0,0.5)] max-w-[1200px] w-full'
          : 'bg-slate-900/40 backdrop-blur-xl px-12 py-5 max-w-[1400px] w-full rounded-[3rem] border border-white/5 shadow-2xl'
        }`}>
        <BrandLogo className="z-50 shrink-0" size={scrolled ? 'sm' : 'md'} />

        <div className="hidden md:flex gap-10 items-center">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-[10px] font-black uppercase tracking-[0.4em] transition-all relative group ${location.pathname === link.path ? 'text-white' : 'text-slate-500 hover:text-white'
                }`}
            >
              {link.name}
              <span className={`absolute -top-2 left-1/2 -translate-x-1/2 h-0.5 bg-primary transition-all duration-500 ${location.pathname === link.path ? 'w-4' : 'w-0 group-hover:w-2'}`} />
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-6">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="text-[10px] font-black text-slate-400 hover:text-white uppercase tracking-widest transition-colors flex items-center gap-2">
                <LogIn size={14} /> Sign In
              </Link>
              <Link to="/signup">
                <Button size="sm" className="h-11 px-10 bg-primary hover:bg-primary-hover text-white border-none font-black text-[10px] uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
                  <Rocket size={14} /> Get Started
                </Button>
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-6">
              <Link to="/app/dashboard">
                <Button size="sm" className="h-11 px-8 bg-white text-slate-950 border-none font-black text-[10px] uppercase tracking-widest gap-3 shadow-2xl hover:scale-105 transition-all">
                  <LayoutDashboard size={14} /> Console
                </Button>
              </Link>
              <button
                onClick={handleLogout}
                className="text-[10px] font-black text-slate-500 hover:text-error uppercase tracking-widest transition-all flex items-center gap-2"
              >
                <LogOut size={14} /> Disconnect
              </button>
            </div>
          )}
        </div>

        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden z-50 p-2 text-white hover:bg-white/5 rounded-xl">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 w-full h-full bg-[#020617]/95 backdrop-blur-2xl z-40 md:hidden flex flex-col items-center justify-center gap-10 px-8"
          >
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path} className="text-4xl font-[950] text-white uppercase tracking-tighter" onClick={() => setIsOpen(false)}>
                {link.name}
              </Link>
            ))}

            {!isAuthenticated ? (
              <div className="flex flex-col gap-4 w-full mt-10">
                <Link to="/login" className="w-full" onClick={() => setIsOpen(false)}>
                  <Button variant="secondary" className="w-full h-20 bg-white/5 text-white font-black uppercase tracking-widest text-xs">Sign In</Button>
                </Link>
                <Link to="/signup" className="w-full" onClick={() => setIsOpen(false)}>
                  <Button className="w-full h-20 bg-primary text-white font-black uppercase tracking-widest text-xs">Get Started</Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4 w-full mt-10">
                <Link to="/app/dashboard" className="w-full" onClick={() => setIsOpen(false)}>
                  <Button className="w-full h-20 bg-white text-slate-950 font-black uppercase tracking-widest text-xs">Open Console</Button>
                </Link>
                <button onClick={handleLogout} className="w-full h-20 text-error font-black uppercase tracking-widest text-xs">Disconnect Link</button>
              </div>
            )}

            <button onClick={() => setIsOpen(false)} className="mt-10 p-4 bg-white/5 rounded-full text-white">
              <X size={32} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Navbar;