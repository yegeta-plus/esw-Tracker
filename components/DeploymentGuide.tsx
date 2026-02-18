
import React, { useState, useEffect } from 'react';

const DeploymentGuide: React.FC = () => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const steps = [
    {
      title: "1. Upload Folder",
      icon: "fa-folder-open",
      color: "bg-amber-500",
      description: "Put all project files in one folder and upload to a host.",
      url: "https://app.netlify.com/drop",
      actionLabel: "Open Netlify Drop"
    },
    {
      title: "2. Generate APK",
      icon: "fa-robot",
      color: "bg-blue-600",
      description: "Use PWABuilder to transform your URL into a mobile installer.",
      url: "https://www.pwabuilder.com",
      actionLabel: "Open PWABuilder"
    },
    {
      title: "3. Install & Sync",
      icon: "fa-mobile-screen",
      color: "bg-emerald-600",
      description: "Transfer the .apk to your phone and install. It's that simple.",
      url: "#",
      actionLabel: "View Android Guide"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="space-y-4 relative z-10 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full border border-emerald-100">
            <i className={`fa-solid ${isReady ? 'fa-circle-check' : 'fa-spinner fa-spin'} text-xs`}></i>
            <span className="text-[10px] font-black uppercase tracking-widest">{isReady ? 'Build Readiness: 100%' : 'Scanning System...'}</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Generate Your APK</h2>
          <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-md">
            Your application is fully optimized for Android and iOS. Follow the steps below to download your installer file.
          </p>
        </div>
        
        <div className="flex shrink-0 relative z-10">
          <div className="w-24 h-24 rounded-[32px] bg-slate-900 flex items-center justify-center text-white shadow-2xl rotate-3">
             <i className="fa-solid fa-android text-4xl"></i>
          </div>
          <div className="w-24 h-24 rounded-[32px] bg-blue-600 flex items-center justify-center text-white shadow-2xl -rotate-6 -ml-8 mt-4">
             <i className="fa-solid fa-rocket text-3xl"></i>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full -mr-32 -mt-32 blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((step, idx) => (
          <div key={idx} className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all group hover:-translate-y-1">
            <div className={`w-14 h-14 rounded-2xl ${step.color} text-white flex items-center justify-center mb-6 shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform`}>
              <i className={`fa-solid ${step.icon} text-xl`}></i>
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-2">{step.title}</h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed mb-6 h-12">
              {step.description}
            </p>
            <a 
              href={step.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full py-3 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center group"
            >
              {step.actionLabel}
              <i className="fa-solid fa-chevron-right ml-2 opacity-30 group-hover:translate-x-1 transition-transform"></i>
            </a>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[40px] p-8 md:p-12 text-white overflow-hidden relative">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-2xl font-black">Why use an APK?</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Installing the APK gives you a native icon on your home screen, offline access, faster loading, and a full-screen "App" experience without the browser bar.
              </p>
            </div>
            <ul className="space-y-3">
              {[
                "100% Offline Capability",
                "Biometric (Face/Fingerprint) Ready",
                "Direct Push Notifications",
                "High Performance Database"
              ].map(item => (
                <li key={item} className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest text-emerald-400">
                  <i className="fa-solid fa-square-check"></i>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-white/5 rounded-3xl p-6 border border-white/10 space-y-4 backdrop-blur-sm">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-blue-400">Pro Tip</h4>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              "When you upload your folder to Netlify, make sure the <span className="text-white font-bold">index.html</span> file is in the root (top) of the folder. This ensures PWABuilder can find your app immediately."
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-black text-[10px]">AI</div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">System Deployment Architect</span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full translate-x-1/2 translate-y-1/2 blur-[100px]"></div>
      </div>
    </div>
  );
};

export default DeploymentGuide;
