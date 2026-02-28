
import React, { useEffect, useState } from 'react';
import { Card, Button, Badge, PageLoader } from '../components/ui';
import {
  Users, Activity, Server, AlertTriangle,
  ArrowUp, ShieldCheck, Database, HardDrive, Cpu
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchUsers, fetchLeads, fetchTickets, selectAllLeads, selectAllTickets } from '../store/slices';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, Legend } from 'recharts';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(true);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [rebootProgress, setRebootProgress] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const users = useSelector((state: RootState) => state.users);
  // Fix: use selectAll selectors to get entities as arrays
  const leads = useSelector(selectAllLeads);
  const tickets = useSelector(selectAllTickets);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          dispatch(fetchUsers()),
          // Fix: fetchLeads can now be called without arguments
          dispatch(fetchLeads()),
          dispatch(fetchTickets())
        ]);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handleMaintenanceToggle = () => {
    const newState = !isMaintenanceMode;
    setIsMaintenanceMode(newState);
    dispatch({
      type: 'notifications/addNotification', payload: {
        message: newState ? 'Platform entering MAINTENANCE MODE. All non-admin traffic throttled.' : 'Platform restored to ACTIVE state.',
        type: newState ? 'warning' : 'success'
      }
    });
  };

  const handleRebootNode = async () => {
    if (!window.confirm('Initialize Primary Node Reboot? This will momentarily sever neural links.')) return;

    setRebootProgress(0);
    const intervals = [15, 45, 70, 95, 100];
    for (const step of intervals) {
      await new Promise(r => setTimeout(r, 800));
      setRebootProgress(step);
    }

    setTimeout(() => {
      setRebootProgress(null);
      dispatch({ type: 'notifications/addNotification', payload: { message: 'Primary Node reboot complete. Calibration optimal.', type: 'success' } });
    }, 500);
  };

  const systemHealth = [
    { name: 'API Latency', value: '45ms', status: 'Healthy', color: 'text-success' },
    { name: 'Error Rate', value: '0.02%', status: 'Healthy', color: 'text-success' },
    { name: 'CPU Usage', value: '42%', status: 'Moderate', color: 'text-warning' },
    { name: 'Memory', value: '2.4GB', status: 'Healthy', color: 'text-success' },
  ];

  const userActivityData = [
    { name: '00:00', users: 120 },
    { name: '04:00', users: 80 },
    { name: '08:00', users: 450 },
    { name: '12:00', users: 980 },
    { name: '16:00', users: 850 },
    { name: '20:00', users: 340 },
  ];

  // Mock data for new charts
  const sipQualityData = [
    { time: '10:00', jitter: 12, packetLoss: 0.1 },
    { time: '10:15', jitter: 15, packetLoss: 0.2 },
    { time: '10:30', jitter: 45, packetLoss: 1.5 },
    { time: '10:45', jitter: 14, packetLoss: 0.1 },
    { time: '11:00', jitter: 11, packetLoss: 0.0 },
    { time: '11:15', jitter: 18, packetLoss: 0.3 },
  ];

  const intentConfidenceData = [
    { intent: 'Booking', confidence: 0.95, count: 120 },
    { intent: 'Support', confidence: 0.88, count: 95 },
    { intent: 'Billing', confidence: 0.82, count: 60 },
    { intent: 'Sales', confidence: 0.91, count: 150 },
    { intent: 'Unknown', confidence: 0.45, count: 12 },
  ];

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Platform Substrate</p>
          <h1 className="text-3xl font-[900] text-slate-900 tracking-tighter flex items-center gap-4">
            <ShieldCheck className="text-primary" /> System Ledger
          </h1>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="bg-white border-slate-200 font-bold px-6 h-12 rounded-xl" onClick={() => navigate('/app/logs')}>Inspect Logs</Button>
          <Button className="font-black uppercase text-[10px] tracking-widest px-8 h-12 rounded-xl shadow-xl shadow-primary/20" onClick={() => navigate('/admin/users')}>Active Roster</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 bg-white border-slate-100 rounded-[2rem] flex flex-col justify-between hover:shadow-xl transition-all group shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Identities</p>
              <h3 className="text-3xl font-[900] text-slate-900 mt-2 tracking-tighter">{users.length}</h3>
            </div>
            <div className="p-3 bg-primary/5 rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-all"><Users size={20} /></div>
          </div>
          <div className="mt-6 flex items-center text-success text-[10px] font-black uppercase tracking-widest">
            Cloud Persistent
          </div>
        </Card>

        <Card className="p-6 bg-white border-slate-100 rounded-[2rem] flex flex-col justify-between hover:shadow-xl transition-all group shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">CRM Capture</p>
              {/* Fix: leads is now an array, length works */}
              <h3 className="text-3xl font-[900] text-slate-900 mt-2 tracking-tighter">{leads.length}</h3>
            </div>
            <div className="p-3 bg-success/5 rounded-2xl text-success group-hover:bg-success group-hover:text-white transition-all"><Activity size={20} /></div>
          </div>
          <div className="mt-6 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Neural Database</div>
        </Card>

        <Card className="p-6 bg-white border-slate-100 rounded-[2rem] flex flex-col justify-between hover:shadow-xl transition-all group shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Incidents</p>
              {/* Fix: tickets is now an array, length works */}
              <h3 className="text-3xl font-[900] text-slate-900 mt-2 tracking-tighter">{tickets.length}</h3>
            </div>
            <div className="p-3 bg-accent/5 rounded-2xl text-accent group-hover:bg-accent group-hover:text-white transition-all"><Server size={20} /></div>
          </div>
          <div className="mt-6 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Resolution Queue</div>
        </Card>

        <Card className="p-6 bg-white border-slate-100 rounded-[2rem] flex flex-col justify-between hover:shadow-xl transition-all group shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Integrity</p>
              <h3 className="text-2xl font-[900] text-slate-900 mt-2 tracking-tight">OPTIMAL</h3>
            </div>
            <div className="p-3 bg-warning/5 rounded-2xl text-warning group-hover:bg-warning group-hover:text-white transition-all"><Database size={20} /></div>
          </div>
          <div className="mt-6 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Replica Sync: 0ms</div>
        </Card>

        <Card className="p-8 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] lg:col-span-1 shadow-sm relative overflow-hidden flex flex-col justify-between group">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Command Center</h4>
              <h5 className="text-xl font-black text-slate-900 tracking-tighter uppercase mt-1">Platform Control</h5>
            </div>
            <Activity size={20} className={isMaintenanceMode ? "text-warning animate-pulse" : "text-primary"} />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 shadow-sm transition-colors hover:bg-slate-50">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Maintenance Mode</span>
              <div
                onClick={handleMaintenanceToggle}
                className={`w-12 h-6 rounded-full transition-all cursor-pointer relative p-1 ${isMaintenanceMode ? 'bg-warning' : 'bg-slate-200'}`}
              >
                <motion.div
                  className="size-4 bg-white rounded-full shadow-md"
                  animate={{ x: isMaintenanceMode ? 24 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </div>
            </div>

            <Button
              variant="secondary"
              className="w-full h-14 rounded-2xl border-none bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest gap-3 relative overflow-hidden"
              onClick={handleRebootNode}
              disabled={rebootProgress !== null}
            >
              {rebootProgress !== null ? (
                <>
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-primary/20"
                    initial={{ width: 0 }}
                    animate={{ width: `${rebootProgress}%` }}
                  />
                  <span className="relative z-10">Rebooting {rebootProgress}%</span>
                </>
              ) : (
                <>
                  <Server size={14} /> Reboot Primary Node
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-8 bg-slateDeep border-none rounded-[2.5rem] shadow-2xl relative overflow-hidden text-white">
          <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
          <h3 className="text-sm font-black uppercase tracking-[0.3em] text-primary mb-10 relative z-10">System Internals</h3>
          <div className="space-y-8 relative z-10">
            {systemHealth.map((metric, i) => (
              <div key={i} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-white/5 rounded-xl text-slate-400 group-hover:text-primary transition-colors">
                    {i === 2 ? <Cpu size={18} /> : <Activity size={18} />}
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-300">{metric.name}</span>
                </div>
                <div className="text-right">
                  <span className="block font-black text-white text-lg tracking-tight">{metric.value}</span>
                  <span className={`text-[9px] font-black uppercase tracking-widest ${metric.color}`}>{metric.status}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-10 bg-white border-slate-100 rounded-[2.5rem] lg:col-span-2 shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-12">Compute Activity (24h)</h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userActivityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} fontStyle="bold" />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', border: 'none', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="users" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card className="p-10 bg-white border-slate-100 rounded-[2.5rem] shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">SIP Quality Metrics</h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sipQualityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} fontStyle="bold" />
                <YAxis yAxisId="left" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} />
                <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                <Line yAxisId="left" type="monotone" dataKey="jitter" name="Jitter (ms)" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line yAxisId="right" type="monotone" dataKey="packetLoss" name="Packet Loss (%)" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-10 bg-white border-slate-100 rounded-[2.5rem] shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Intent Confidence Distribution</h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intentConfidenceData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} domain={[0, 1]} />
                <YAxis dataKey="intent" type="category" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={10} fontStyle="bold" width={80} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} cursor={{ fill: '#f8fafc' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                <Bar dataKey="confidence" name="Avg Confidence Score" fill="#14b8a6" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <Card className="p-8 bg-white border-slate-100 rounded-[2rem] hover:border-primary/40 transition-all cursor-pointer group shadow-sm" onClick={() => navigate('/admin/roles')}>
          <div className="flex items-center gap-6">
            <div className="p-4 bg-primary/5 rounded-2xl text-primary group-hover:scale-110 transition-transform"><ShieldCheck size={28} /></div>
            <div>
              <h4 className="font-black text-slate-900 text-sm uppercase tracking-widest">Access Matrix</h4>
              <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-tight">RBAC Permissions</p>
            </div>
          </div>
        </Card>

        <Card className="p-8 bg-white border-slate-100 rounded-[2rem] hover:border-primary/40 transition-all cursor-pointer group shadow-sm" onClick={() => navigate('/app/logs')}>
          <div className="flex items-center gap-6">
            <div className="p-4 bg-accent/5 rounded-2xl text-accent group-hover:scale-110 transition-transform"><HardDrive size={28} /></div>
            <div>
              <h4 className="font-black text-slate-900 text-sm uppercase tracking-widest">Telemetry</h4>
              <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-tight">System Logs</p>
            </div>
          </div>
        </Card>

        <Card className="p-8 bg-white border-slate-100 rounded-[2rem] hover:border-primary/40 transition-all cursor-pointer group shadow-sm" onClick={() => navigate('/admin/plans')}>
          <div className="flex items-center gap-6">
            <div className="p-4 bg-success/5 rounded-2xl text-success group-hover:scale-110 transition-transform"><Database size={28} /></div>
            <div>
              <h4 className="font-black text-slate-900 text-sm uppercase tracking-widest">Fiscal Tiers</h4>
              <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-tight">Subscription Engine</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
