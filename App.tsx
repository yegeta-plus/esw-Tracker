
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Task, TaskStatus } from './types';
import { STATUS_ORDER, COLUMN_BGS, STATUS_ACCENTS, APPLICATION_TYPES as DEFAULT_AGENCIES } from './constants';
import TaskCard from './components/TaskCard';
import TaskListView from './components/TaskListView';
import TaskModal from './components/TaskModal';
import SettingsModal from './components/SettingsModal';
import DeploymentGuide from './components/DeploymentGuide';
import { analyzeTasks } from './services/geminiService';
import { syncToGoogleSheets } from './services/sheetsService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const generateId = () => `task-${Math.random().toString(36).substr(2, 9)}-${Date.now()}`;

const CHART_COLORS: Record<string, string> = {
  [TaskStatus.TO_SUBMIT]: '#6366f1',
  [TaskStatus.SUBMITTED]: '#3b82f6',
  [TaskStatus.UNDER_REVIEW]: '#f59e0b',
  [TaskStatus.APPROVED]: '#14b8a6',
  [TaskStatus.PAID]: '#10b981',
};

type ViewMode = 'board' | 'list' | 'stats' | 'deploy';
type SortOption = 'date-new' | 'date-old' | 'price-high' | 'price-low' | 'company' | 'agency' | 'status';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('esw_tasks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse tasks", e);
      }
    }
    return [];
  });

  const [agencies, setAgencies] = useState<string[]>(() => {
    const saved = localStorage.getItem('esw_agencies');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error("Failed to parse agencies", e);
      }
    }
    return DEFAULT_AGENCIES;
  });

  const [webhookUrl, setWebhookUrl] = useState(() => localStorage.getItem('esw_sheets_url') || '');
  const [spreadsheetUrl, setSpreadsheetUrl] = useState(() => localStorage.getItem('esw_spreadsheet_url') || '');
  const [autoSync, setAutoSync] = useState(() => localStorage.getItem('esw_auto_sync') === 'true');
  const [emailEnabled, setEmailEnabled] = useState(() => localStorage.getItem('esw_email_enabled') === 'true');
  const [targetEmail, setTargetEmail] = useState(() => localStorage.getItem('esw_target_email') || '');
  const [isSyncing, setIsSyncing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterAgency, setFilterAgency] = useState('All');
  const [filterCompany, setFilterCompany] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('date-new');
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState<TaskStatus | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'new') {
      setIsModalOpen(true);
      window.history.replaceState({}, document.title, "/");
    }
  }, []);

  const uniqueCompanies = useMemo(() => {
    const companies = tasks.map(t => t.company).filter(Boolean);
    return Array.from(new Set(companies)).sort();
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('esw_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (agencies.length > 0) {
      localStorage.setItem('esw_agencies', JSON.stringify(agencies));
    }
  }, [agencies]);

  useEffect(() => {
    localStorage.setItem('esw_sheets_url', webhookUrl);
    localStorage.setItem('esw_spreadsheet_url', spreadsheetUrl);
    localStorage.setItem('esw_auto_sync', String(autoSync));
    localStorage.setItem('esw_email_enabled', String(emailEnabled));
    localStorage.setItem('esw_target_email', targetEmail);
  }, [webhookUrl, spreadsheetUrl, autoSync, emailEnabled, targetEmail]);

  const performSync = useCallback(async (currentTasks: Task[], force = false) => {
    if ((force || autoSync) && webhookUrl) {
      setIsSyncing(true);
      try {
        await syncToGoogleSheets(webhookUrl, {
          tasks: currentTasks,
          emailEnabled: emailEnabled,
          targetEmail: targetEmail
        });
      } catch (err) {
        console.error("Sync failed", err);
      } finally {
        setTimeout(() => setIsSyncing(false), 1200);
      }
    }
  }, [autoSync, webhookUrl, emailEnabled, targetEmail]);

  const filteredTasks = useMemo(() => {
    let result = tasks.filter(task => {
      const matchesSearch = 
        task.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.applicationNumber && task.applicationNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        task.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesAgency = filterAgency === 'All' || task.applicationName === filterAgency;
      const matchesCompany = filterCompany === 'All' || task.company === filterCompany;
      const matchesStatus = filterStatus === 'All' || task.status === filterStatus;
      
      return matchesSearch && matchesAgency && matchesCompany && matchesStatus;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case 'date-new': return new Date(b.referenceDate).getTime() - new Date(a.referenceDate).getTime();
        case 'date-old': return new Date(a.referenceDate).getTime() - new Date(b.referenceDate).getTime();
        case 'price-high': return b.totalPrice - a.totalPrice;
        case 'price-low': return a.totalPrice - b.totalPrice;
        case 'company': return a.company.localeCompare(b.company);
        case 'agency': return a.applicationName.localeCompare(b.applicationName);
        case 'status': 
          return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
        default: return 0;
      }
    });

    return result;
  }, [tasks, searchQuery, filterAgency, filterCompany, filterStatus, sortBy]);

  const stats = useMemo(() => {
    const totalValue = filteredTasks.reduce((acc, t) => acc + t.totalPrice, 0);
    return { totalValue, count: filteredTasks.length };
  }, [filteredTasks]);

  const chartData = useMemo(() => {
    return STATUS_ORDER.map(status => ({
      name: status,
      count: filteredTasks.filter(t => t.status === status).length
    }));
  }, [filteredTasks]);

  const handleSaveTask = (taskData: Partial<Task>) => {
    let newTasks: Task[];
    if (taskToEdit) {
      newTasks = tasks.map(t => t.id === taskToEdit.id ? { ...t, ...taskData } as Task : t);
    } else {
      const newTask: Task = {
        name: taskData.name || 'Untitled',
        company: taskData.company || 'Unknown Company',
        applicationNumber: taskData.applicationNumber || '', 
        applicationName: taskData.applicationName || agencies[0] || 'MOT',
        referenceDate: taskData.referenceDate || new Date().toISOString().split('T')[0],
        referenceNumber: taskData.referenceNumber || 'N/A',
        totalPrice: taskData.totalPrice || 0,
        status: taskData.status || TaskStatus.TO_SUBMIT,
        id: generateId(),
        createdAt: new Date().toISOString()
      };
      newTasks = [...tasks, newTask];
    }
    setTasks(newTasks);
    performSync(newTasks);
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  const handleMoveTask = (taskId: string, newStatus: TaskStatus) => {
    const newTasks = tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
    setTasks(newTasks);
    performSync(newTasks);
  };

  const handleDeleteTask = (taskId: string) => {
    const newTasks = tasks.filter(t => t.id !== taskId);
    setTasks(newTasks);
    performSync(newTasks);
  };

  const manualSync = () => {
    if (!webhookUrl) {
      alert("Please set a Google Apps Script Webhook URL in Settings first.");
      setIsSettingsOpen(true);
      return;
    }
    performSync(tasks, true);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setDraggedOverColumn(status);
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      handleMoveTask(taskId, status);
    }
    setDraggedOverColumn(null);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterAgency('All');
    setFilterCompany('All');
    setFilterStatus('All');
    setSortBy('date-new');
  };

  const isFilterActive = searchQuery || filterAgency !== 'All' || filterCompany !== 'All' || filterStatus !== 'All';

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] page-transition">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm backdrop-blur-md bg-white/90">
        <div className="max-w-[1800px] mx-auto px-4 md:px-6 py-4">
          <div className="flex flex-col xl:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-4 shrink-0 w-full xl:w-auto">
              <div 
                className="w-12 h-12 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200 relative overflow-hidden group cursor-pointer"
                onClick={() => setViewMode('board')}
              >
                <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white drop-shadow-md transition-transform group-hover:scale-110 duration-300" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7v-7zm4-3h2v10h-2V7zm4 6h2v4h-2v-4z"/>
                </svg>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight leading-none">eSW Tracker <span className="text-blue-600">Pro</span></h1>
                  {webhookUrl && (
                     <div className={`hidden md:flex text-[9px] px-2 py-0.5 rounded-full font-black items-center ${isSyncing ? 'bg-emerald-100 text-emerald-700 shadow-sm' : 'bg-slate-100 text-slate-500'}`}>
                        <i className={`fa-solid ${isSyncing ? 'fa-sync fa-spin' : 'fa-check'} mr-1`}></i>
                        {isSyncing ? 'Syncing...' : 'Connected'}
                     </div>
                  )}
                </div>
                <p className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 flex items-center">
                  Ethiopia Single Window Pipeline
                  <span className="mx-2 text-slate-200">|</span>
                  <span className="text-blue-500">v2.3 Deploy-Ready</span>
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-wrap items-center gap-3 w-full">
              <div className="relative flex-1 min-w-[200px]">
                <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input 
                  type="text" 
                  placeholder="Global Search..."
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-100/60 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-300 border rounded-2xl outline-none transition-all text-sm font-semibold text-slate-700"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center bg-slate-100/60 rounded-2xl p-1 gap-1 border border-slate-200/50 overflow-x-auto no-scrollbar">
                {(['board', 'list', 'stats', 'deploy'] as ViewMode[]).map((mode) => (
                  <button 
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${viewMode === mode ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {mode === 'deploy' ? 'Deploy App' : mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3 shrink-0 w-full md:w-auto">
              <div className="flex flex-1 md:flex-none gap-2">
                <button 
                  onClick={() => setIsSettingsOpen(true)}
                  className="flex-1 md:w-10 md:h-10 h-10 flex items-center justify-center bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl transition-all shadow-sm active:scale-95"
                  title="System Settings"
                >
                  <i className="fa-solid fa-gear text-sm"></i>
                </button>
                <button 
                  onClick={manualSync}
                  className={`flex-1 md:w-10 md:h-10 h-10 flex items-center justify-center rounded-xl transition-all border shadow-sm active:scale-95 ${isSyncing ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  title="Refresh & Sync Data"
                >
                  <i className={`fa-solid fa-arrows-rotate text-sm ${isSyncing ? 'fa-spin' : ''}`}></i>
                </button>
              </div>
              <button 
                onClick={() => {
                  setTaskToEdit(null);
                  setIsModalOpen(true);
                }}
                className="flex-1 md:flex-none flex items-center justify-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black shadow-lg shadow-blue-200/60 transition-all active:scale-[0.98]"
              >
                <i className="fa-solid fa-plus text-xs"></i>
                <span className="text-sm">Create Entry</span>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4">
             <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">
               <i className="fa-solid fa-filter"></i>
               <span>Refine View</span>
             </div>

             <select 
               className="bg-slate-100/50 border border-slate-200 rounded-xl px-4 py-1.5 text-[11px] font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer"
               value={filterCompany}
               onChange={(e) => setFilterCompany(e.target.value)}
             >
               <option value="All">All Companies</option>
               {uniqueCompanies.map(c => <option key={c} value={c}>{c}</option>)}
             </select>

             <select 
               className="bg-slate-100/50 border border-slate-200 rounded-xl px-4 py-1.5 text-[11px] font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer"
               value={filterAgency}
               onChange={(e) => setFilterAgency(e.target.value)}
             >
               <option value="All">All Agencies</option>
               {agencies.map(a => <option key={a} value={a}>{a}</option>)}
             </select>

             <select 
               className="bg-slate-100/50 border border-slate-200 rounded-xl px-4 py-1.5 text-[11px] font-bold text-slate-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer"
               value={filterStatus}
               onChange={(e) => setFilterStatus(e.target.value)}
             >
               <option value="All">All Statuses</option>
               {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
             </select>

             <div className="flex items-center space-x-2 ml-auto">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By</span>
               <select 
                 className="bg-white border border-slate-200 rounded-xl px-4 py-1.5 text-[11px] font-black text-blue-600 outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer shadow-sm"
                 value={sortBy}
                 onChange={(e) => setSortBy(e.target.value as SortOption)}
               >
                 <option value="date-new">Newest First</option>
                 <option value="date-old">Oldest First</option>
                 <option value="price-high">Price: High to Low</option>
                 <option value="price-low">Price: Low to High</option>
                 <option value="company">Company (A-Z)</option>
                 <option value="agency">Agency (A-Z)</option>
                 <option value="status">Pipeline Stage</option>
               </select>
             </div>

             {isFilterActive && (
               <button 
                 onClick={clearFilters}
                 className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-600 transition-colors flex items-center bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100 shadow-sm"
               >
                 <i className="fa-solid fa-circle-xmark mr-1.5"></i>
                 Clear Filters
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-x-auto p-4 md:p-6 custom-scrollbar scroll-smooth-native">
        {viewMode === 'deploy' ? (
          <DeploymentGuide />
        ) : viewMode === 'stats' ? (
          <div className="max-w-[1400px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
                  <div className="relative z-10">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Portfolio Value</p>
                    <p className="text-2xl md:text-3xl font-extrabold text-slate-900">{new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB' }).format(stats.totalValue)}</p>
                  </div>
                  <i className="fa-solid fa-vault absolute -right-4 -bottom-4 text-slate-50 text-6xl group-hover:scale-110 transition-transform duration-500"></i>
                </div>
                <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
                  <div className="relative z-10">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Pipeline</p>
                    <p className="text-2xl md:text-3xl font-extrabold text-slate-900">{stats.count} Applications</p>
                  </div>
                  <i className="fa-solid fa-folder-tree absolute -right-4 -bottom-4 text-slate-50 text-6xl group-hover:scale-110 transition-transform duration-500"></i>
                </div>
                <div className="bg-slate-900 p-6 rounded-[32px] shadow-2xl shadow-slate-200 lg:col-span-2 relative overflow-hidden group">
                  <div className="relative z-10 flex flex-col md:flex-row items-center justify-between h-full gap-4">
                    <div className="text-center md:text-left">
                      <h3 className="text-white text-lg font-black tracking-tight mb-1 flex items-center justify-center md:justify-start">
                        <i className="fa-solid fa-wand-magic-sparkles mr-2 text-blue-400"></i>
                        AI Insights Engine
                      </h3>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Strategic Pipeline Audit</p>
                    </div>
                    <button 
                      onClick={async () => {
                        setIsAiLoading(true);
                        const analysis = await analyzeTasks(filteredTasks);
                        setAiAnalysis(analysis);
                        setIsAiLoading(false);
                      }}
                      disabled={isAiLoading}
                      className="w-full md:w-auto bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-xl shadow-blue-500/30 hover:bg-blue-500 transition-all disabled:opacity-50 active:scale-95"
                    >
                      {isAiLoading ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : <i className="fa-solid fa-chart-pie mr-2"></i>}
                      Generate Report
                    </button>
                  </div>
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm min-h-[400px]">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Global Status Health</h3>
                  </div>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: '800', fill: '#94a3b8'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: '800', fill: '#94a3b8'}} />
                        <Tooltip 
                          cursor={{fill: 'rgba(241, 245, 249, 0.4)'}}
                          contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)', padding: '12px 16px'}}
                        />
                        <Bar dataKey="count" radius={[12, 12, 4, 4]}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[entry.name]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
               </div>

               {aiAnalysis && (
                  <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/50 animate-in zoom-in-95 duration-500 overflow-y-auto max-h-[400px] custom-scrollbar border-t-4 border-t-blue-600">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                        <i className="fa-solid fa-microchip"></i>
                      </div>
                      <div>
                        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Expert Recommendations</h3>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Generated by eSW Intelligence</p>
                      </div>
                    </div>
                    <div className="prose prose-sm text-slate-600 font-medium whitespace-pre-wrap leading-relaxed text-sm">
                      {aiAnalysis}
                    </div>
                  </div>
               )}
             </div>
          </div>
        ) : viewMode === 'list' ? (
          <div className="max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <TaskListView 
              tasks={filteredTasks}
              onEdit={(t) => {
                setTaskToEdit(t);
                setIsModalOpen(true);
              }}
              onDelete={handleDeleteTask}
              onMove={handleMoveTask}
            />
          </div>
        ) : (
          <div className="flex gap-4 md:gap-6 min-h-full pb-8">
            {STATUS_ORDER.map((status) => (
              <div 
                key={status} 
                className="flex-1 min-w-[320px] max-w-[420px] flex flex-col"
                onDragOver={(e) => handleDragOver(e, status)}
                onDragLeave={() => setDraggedOverColumn(null)}
                onDrop={(e) => handleDrop(e, status)}
              >
                <div className="flex items-center justify-between mb-4 px-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3.5 h-3.5 rounded-full ring-4 ring-white shadow-sm ${STATUS_ACCENTS[status]}`}></div>
                    <h2 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">{status}</h2>
                    <span className="bg-white border border-slate-200 text-slate-500 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm">
                      {filteredTasks.filter(t => t.status === status).length}
                    </span>
                  </div>
                </div>
                
                <div className={`flex-1 rounded-[32px] p-3 ${COLUMN_BGS[status]} border-2 ${draggedOverColumn === status ? 'border-blue-400 border-dashed bg-blue-50/30' : 'border-transparent'} min-h-[500px] transition-all shadow-inner`}>
                  {filteredTasks
                    .filter(t => t.status === status)
                    .map(task => (
                      <TaskCard 
                        key={task.id} 
                        task={task} 
                        onEdit={(t) => {
                          setTaskToEdit(t);
                          setIsModalOpen(true);
                        }} 
                        onMove={handleMoveTask}
                        onDelete={handleDeleteTask}
                      />
                    ))
                  }
                  
                  {filteredTasks.filter(t => t.status === status).length === 0 && (
                    <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-slate-200/50 rounded-3xl opacity-30 grayscale">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300 mb-3">
                        <i className="fa-solid fa-parachute-box text-xl"></i>
                      </div>
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Clear Deck</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="md:hidden bg-white border-t border-slate-200 px-6 py-3 flex justify-around items-center sticky bottom-0 z-40 backdrop-blur-md bg-white/90">
         {(['board', 'list', 'stats', 'deploy'] as ViewMode[]).map((mode) => (
           <button 
             key={`mobile-nav-${mode}`}
             onClick={() => setViewMode(mode)}
             className={`flex flex-col items-center space-y-1 ${viewMode === mode ? 'text-blue-600' : 'text-slate-400'}`}
           >
             <i className={`fa-solid ${mode === 'board' ? 'fa-table-columns' : mode === 'list' ? 'fa-list-ul' : mode === 'stats' ? 'fa-chart-simple' : 'fa-rocket'} text-lg`}></i>
             <span className="text-[9px] font-black uppercase tracking-widest">{mode === 'deploy' ? 'Deploy' : mode}</span>
           </button>
         ))}
      </footer>

      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
        agencies={agencies}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        agencies={agencies}
        setAgencies={setAgencies}
        webhookUrl={webhookUrl}
        setWebhookUrl={setWebhookUrl}
        spreadsheetUrl={spreadsheetUrl}
        setSpreadsheetUrl={setSpreadsheetUrl}
        autoSync={autoSync}
        setAutoSync={setAutoSync}
        emailEnabled={emailEnabled}
        setEmailEnabled={setEmailEnabled}
        targetEmail={targetEmail}
        setTargetEmail={setTargetEmail}
      />
    </div>
  );
};

export default App;
