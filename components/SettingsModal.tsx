
import React, { useState } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  agencies: string[];
  setAgencies: React.Dispatch<React.SetStateAction<string[]>>;
  webhookUrl: string;
  setWebhookUrl: (url: string) => void;
  spreadsheetUrl: string;
  setSpreadsheetUrl: (url: string) => void;
  autoSync: boolean;
  setAutoSync: (val: boolean) => void;
  emailEnabled: boolean;
  setEmailEnabled: (val: boolean) => void;
  targetEmail: string;
  setTargetEmail: (email: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, onClose, agencies, setAgencies, 
  webhookUrl, setWebhookUrl, 
  spreadsheetUrl, setSpreadsheetUrl,
  autoSync, setAutoSync,
  emailEnabled, setEmailEnabled, targetEmail, setTargetEmail
}) => {
  const [newAgencyName, setNewAgencyName] = useState('');

  if (!isOpen) return null;

  const scriptCode = `function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Tasks") || ss.insertSheet("Tasks");
  sheet.clear();
  var headers = ["Company", "Agency", "App No", "Name", "Ref No", "Ref Date", "Price", "Status"];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
  var data = JSON.parse(e.postData.contents);
  var rows = data.tasks.map(t => [t.company, t.applicationName, t.applicationNumber || "N/A", t.name, t.referenceNumber, t.referenceDate, t.totalPrice, t.status]);
  if (rows.length > 0) sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  return ContentService.createTextOutput("Success");
}`;

  const copyScript = () => {
    navigator.clipboard.writeText(scriptCode);
    alert("Script copied to clipboard! Paste this into Google Sheets > Extensions > Apps Script.");
  };

  const handleAddAgency = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newAgencyName.trim();
    if (!val) return;
    
    if (agencies.some(a => a.toLowerCase() === val.toLowerCase())) {
      alert(`The agency "${val}" already exists in the system.`);
      return;
    }

    setAgencies(prev => [...prev, val]);
    setNewAgencyName('');
  };

  const handleRemoveAgency = (agencyToRemove: string) => {
    if (agencies.length <= 1) {
      alert("At least one agency is required for the system to function.");
      return;
    }
    setAgencies(prev => prev.filter(a => a !== agencyToRemove));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col animate-in zoom-in duration-200 max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
               <i className="fa-solid fa-gear text-lg"></i>
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">System Settings</h2>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.15em] mt-1">Configure your tracker environment</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-rose-500 transition-colors p-2 rounded-full hover:bg-rose-50">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar space-y-10">
          
          <section className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-200">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <i className="fa-solid fa-mobile-screen-button text-2xl"></i>
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest">Mobile App & URL</h3>
                <p className="text-[10px] text-blue-100 font-bold opacity-80 uppercase tracking-wider">How to get your public link</p>
              </div>
            </div>
            <div className="bg-white/10 p-4 rounded-2xl border border-white/10 text-[11px] space-y-3">
              <p>1. Host this code on <b>Netlify Drop</b> or <b>GitHub Pages</b> to get a public URL.</p>
              <p>2. Paste that URL into <b>PWABuilder.com</b> to download your <b>APK file</b>.</p>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Google Sheets Online Sync</h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={autoSync} onChange={(e) => setAutoSync(e.target.checked)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
              </label>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
              <button 
                onClick={copyScript}
                className="w-full py-3 bg-white border-2 border-dashed border-blue-200 text-blue-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center"
              >
                <i className="fa-solid fa-copy mr-2"></i>
                Copy Google Apps Script Code
              </button>
              
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Webhook URL (Paste from Google Apps Script)</label>
                <input 
                  type="text"
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-100 outline-none text-xs font-mono"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Governing Agency List</h3>
              <span className="text-[10px] font-bold text-slate-400">{agencies.length} Total</span>
            </div>
            
            <form onSubmit={handleAddAgency} className="flex space-x-2 mb-6">
              <input 
                type="text"
                placeholder="Enter Agency Name (e.g. Ministry of Mines)"
                className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold text-sm text-slate-700"
                value={newAgencyName}
                onChange={(e) => setNewAgencyName(e.target.value)}
              />
              <button 
                type="submit" 
                disabled={!newAgencyName.trim()}
                className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center disabled:opacity-50 disabled:shadow-none"
              >
                <i className="fa-solid fa-plus mr-2"></i>
                Add
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {agencies.map((agency) => (
                <div key={agency} className="flex items-center justify-between bg-white border border-slate-100 px-4 py-3 rounded-2xl shadow-sm hover:border-blue-200 hover:shadow-md transition-all group">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                    <span className="text-xs font-black text-slate-700">{agency}</span>
                  </div>
                  <button 
                    onClick={() => handleRemoveAgency(agency)} 
                    className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                    title="Remove Agency"
                  >
                    <i className="fa-solid fa-circle-xmark text-sm"></i>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button onClick={onClose} className="px-10 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-black text-slate-600 hover:bg-slate-100 shadow-sm">
            Close Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
