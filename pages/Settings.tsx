import React, { useState, useEffect } from 'react';
import { PageLoader } from '../components/ui';
import { Globe, Clock, Shield, Key, Terminal, Trash, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchOrgSettings, saveOrgSettings, addNotification } from '../store/slices';
import Protect from '../components/RBACWrapper';
import { recordAction } from '../utils/audit';
import { apiService } from '../services/api';
import { AnimatePresence } from 'framer-motion';
import ProfileSettings from '../components/settings/ProfileSettings';
import TemporalSettings from '../components/settings/TemporalSettings';
import SecuritySettings from '../components/settings/SecuritySettings';

type Section = 'Profile' | 'Temporal Windows' | 'Security Vault';

const Settings = () => {
  const [activeSection, setActiveSection] = useState<Section>('Profile');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [profile, setProfile] = useState({
    companyName: 'VoxFlow Intelligence',
    website: 'https://voxflow.ai',
    supportEmail: 'support@voxflow.ai',
    logo: ''
  });

  const [metaSettings, setMetaSettings] = useState({
    timezone: 'UTC-5:00 Eastern Time',
    retention: '90 Days',
    gdpr: true
  });

  const [weeklyHours, setWeeklyHours] = useState<Record<string, { start: string; end: string; open: boolean }>>({
    Monday: { start: '09:00 AM', end: '05:00 PM', open: true },
    Tuesday: { start: '09:00 AM', end: '05:00 PM', open: true },
    Wednesday: { start: '09:00 AM', end: '05:00 PM', open: true },
    Thursday: { start: '09:00 AM', end: '05:00 PM', open: true },
    Friday: { start: '09:00 AM', end: '05:00 PM', open: true },
    Saturday: { start: '10:00 AM', end: '02:00 PM', open: false },
    Sunday: { start: '10:00 AM', end: '02:00 PM', open: false }
  });

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const data = await dispatch(fetchOrgSettings()).unwrap();
        if (data) {
          setProfile({
            companyName: data.company_name || 'VoxFlow Intelligence',
            website: data.website || 'https://voxflow.ai',
            supportEmail: data.support_email || 'support@voxflow.ai',
            logo: data.logo_url || ''
          });
          setMetaSettings({
            timezone: data.timezone || 'UTC-5:00 Eastern Time',
            retention: data.retention_period || '90 Days',
            gdpr: data.gdpr_enabled ?? true
          });
          if (data.business_hours) setWeeklyHours(data.business_hours);
        }
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const publicUrl = await apiService.uploadFile(file, 'branding');
      setProfile(p => ({ ...p, logo: publicUrl }));
      dispatch(addNotification({ message: 'Brand identity substrate updated.', type: 'success' }));
    } catch {
      dispatch(addNotification({ message: 'Logo ingestion failed.', type: 'error' }));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await dispatch(saveOrgSettings({
        company_name: profile.companyName,
        website: profile.website,
        support_email: profile.supportEmail,
        logo_url: profile.logo,
        timezone: metaSettings.timezone,
        retention_period: metaSettings.retention,
        gdpr_enabled: metaSettings.gdpr,
        business_hours: weeklyHours
      })).unwrap();
      recordAction('Organization Settings Updated', `User synchronized the profile for ${profile.companyName}`, user);
      dispatch(addNotification({ message: 'Organization profile synchronized successfully.', type: 'success' }));
    } catch {
      dispatch(addNotification({ message: 'Relational sync failure.', type: 'error' }));
    } finally {
      setIsSaving(false);
    }
  };

  const updateHours = (day: string, field: string, value: any) => {
    setWeeklyHours(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }));
  };

  if (isLoading) return <PageLoader />;

  const navItem = (id: Section, icon: React.ReactNode, label: string) => (
    <button
      key={id}
      aria-current={activeSection === id ? 'page' : undefined}
      onClick={() => setActiveSection(id)}
      className={`w-full flex items-center justify-between px-8 py-6 transition-all border-l-8 group ${activeSection === id
          ? 'bg-slate-950 border-primary text-white shadow-2xl z-10'
          : 'bg-white border-transparent text-slate-400 hover:bg-slate-50 hover:text-slate-900'
        }`}
    >
      <div className="flex items-center gap-6">
        <div className={`transition-all ${activeSection === id ? 'text-primary scale-125' : 'text-slate-300 group-hover:text-slate-900'}`}>{icon}</div>
        <span className="text-[11px] font-[950] uppercase tracking-[0.2em]">{label}</span>
      </div>
      {activeSection === id && <ChevronRight size={20} className="text-primary animate-pulse" />}
    </button>
  );

  const renderContent = () => {
    const sharedSaveProps = { isSaving, onSave: handleSaveAll };
    switch (activeSection) {
      case 'Profile':
        return <ProfileSettings profile={profile} setProfile={setProfile} isUploading={isUploading} onLogoUpload={handleLogoUpload} {...sharedSaveProps} />;
      case 'Temporal Windows':
        return <TemporalSettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} weeklyHours={weeklyHours} updateHours={updateHours} {...sharedSaveProps} />;
      case 'Security Vault':
        return <SecuritySettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} {...sharedSaveProps} />;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-16 min-h-screen">
      <div className="w-full lg:w-96 shrink-0 pt-4">
        <header className="px-8 mb-16">
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Master Node</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8]">Protocol <br />Center.</h1>
        </header>

        <nav aria-label="Settings navigation" className="flex flex-col bg-white border-2 border-slate-100 rounded-[3.5rem] overflow-hidden shadow-sm">
          {navItem('Profile', <Globe size={20} />, 'Profile')}
          {navItem('Temporal Windows', <Clock size={20} />, 'Temporal')}
          {navItem('Security Vault', <Shield size={20} />, 'Vault-00')}

          <div className="h-px bg-slate-50" />

          <Protect permission="dev_api">
            <button onClick={() => navigate('/app/api-keys')} className="w-full flex items-center gap-6 px-8 py-6 text-[10px] font-black transition-all text-slate-400 hover:bg-slate-50 hover:text-slate-900 uppercase tracking-[0.2em]">
              <Key size={20} className="text-slate-300" /> Key Matrix
            </button>
          </Protect>

          <Protect permission="dev_logs">
            <button onClick={() => navigate('/app/logs')} className="w-full flex items-center gap-6 px-8 py-6 text-[10px] font-black transition-all text-slate-400 hover:bg-slate-50 hover:text-slate-900 uppercase tracking-[0.2em]">
              <Terminal size={20} className="text-slate-300" /> System Hex
            </button>
          </Protect>

          <button onClick={() => navigate('/app/delete-account')} className="w-full flex items-center gap-6 px-8 py-8 text-[10px] font-black transition-all text-error hover:bg-error/5 uppercase tracking-[0.2em] mt-8 bg-error/[0.02]">
            <Trash size={20} /> Identity Erasure
          </button>
        </nav>
      </div>

      <div className="flex-1 pb-32">
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Settings;
