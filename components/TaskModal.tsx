
import React, { useState, useEffect } from 'react';
import { Task, TaskStatus } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  taskToEdit?: Task | null;
  agencies: string[];
}

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, taskToEdit, agencies }) => {
  const [formData, setFormData] = useState<any>({
    name: '',
    company: '',
    applicationNumber: '',
    applicationName: '',
    referenceDate: new Date().toISOString().split('T')[0],
    referenceNumber: '',
    totalPrice: '', // Use string for better input handling
    status: TaskStatus.TO_SUBMIT,
    notes: ''
  });

  useEffect(() => {
    if (isOpen) {
      if (taskToEdit) {
        setFormData({ 
          ...taskToEdit,
          totalPrice: taskToEdit.totalPrice === 0 ? '' : taskToEdit.totalPrice.toString(),
          applicationNumber: taskToEdit.applicationNumber || ''
        });
      } else {
        setFormData({
          name: '',
          company: '',
          applicationNumber: '',
          applicationName: agencies[0] || 'MOT',
          referenceDate: new Date().toISOString().split('T')[0],
          referenceNumber: '',
          totalPrice: '', // Empty string shows placeholder
          status: TaskStatus.TO_SUBMIT,
          notes: ''
        });
      }
    }
  }, [taskToEdit, isOpen, agencies]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submissionData = {
      ...formData,
      totalPrice: parseFloat(formData.totalPrice) || 0
    };
    onSave(submissionData);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh] animate-in slide-in-from-bottom-8 zoom-in-95 duration-500 border border-white/20">
        
        {/* Header Section */}
        <div className="relative p-8 bg-gradient-to-r from-blue-700 to-indigo-800 text-white overflow-hidden">
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-100 opacity-80">
                  {taskToEdit ? 'Entry Modification' : 'New System Entry'}
                </p>
              </div>
              <h2 className="text-3xl font-black tracking-tight">
                {taskToEdit ? 'Update Application' : 'Create Application'}
              </h2>
            </div>
            <button 
              onClick={onClose} 
              className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white/10 hover:bg-white/20 transition-all text-white border border-white/10 group"
            >
              <i className="fa-solid fa-xmark text-lg group-hover:rotate-90 transition-transform"></i>
            </button>
          </div>
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-indigo-400/10 rounded-full blur-3xl"></div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto flex-1 custom-scrollbar bg-slate-50/30">
          <div className="space-y-8">
            
            {/* Identity Section */}
            <div className="space-y-5">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
                <i className="fa-solid fa-id-card text-blue-500 text-xs"></i>
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">General Identity</h3>
              </div>
              
              <div className="relative group">
                <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                  <i className="fa-solid fa-font text-blue-400"></i>
                  <span>Full Application Title</span>
                </label>
                <input
                  required
                  autoFocus
                  type="text"
                  onFocus={handleFocus}
                  className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-semibold text-sm text-slate-800 placeholder:text-slate-300"
                  placeholder="e.g. Mechanical Spare Parts Import Batch #402"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="relative group">
                <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                  <i className="fa-solid fa-building text-indigo-400"></i>
                  <span>Company / Consignee</span>
                </label>
                <input
                  required
                  type="text"
                  onFocus={handleFocus}
                  className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-semibold text-sm text-slate-800 placeholder:text-slate-300"
                  placeholder="e.g. Ethiopian Trading PLC"
                  value={formData.company || ''}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="relative group">
                  <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                    <i className="fa-solid fa-hashtag text-blue-400"></i>
                    <span>Application Number</span>
                    <span className="text-[8px] text-slate-400 ml-1 font-bold">(OPTIONAL)</span>
                  </label>
                  <input
                    type="text"
                    onFocus={handleFocus}
                    className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold text-sm text-slate-700 placeholder:text-slate-300"
                    placeholder="T-000000"
                    value={formData.applicationNumber || ''}
                    onChange={(e) => setFormData({ ...formData, applicationNumber: e.target.value })}
                  />
                </div>
                <div className="relative group">
                  <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                    <i className="fa-solid fa-building-columns text-blue-400"></i>
                    <span>Governing Agency</span>
                  </label>
                  <select
                    required
                    className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cpath%20d%3D%22M5%207L10%2012L15%207%22%20stroke%3D%22%2394A3B8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E')] bg-[length:1.25rem] bg-[right_1.25rem_center] bg-no-repeat appearance-none font-black text-sm text-slate-700"
                    value={formData.applicationName || ''}
                    onChange={(e) => setFormData({ ...formData, applicationName: e.target.value })}
                  >
                    {agencies.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Tracking Section */}
            <div className="space-y-5">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
                <i className="fa-solid fa-clock-rotate-left text-blue-500 text-xs"></i>
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Tracking & Reference</h3>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="relative">
                  <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                    <i className="fa-solid fa-calendar-day text-blue-400"></i>
                    <span>Ref Date</span>
                  </label>
                  <input
                    required
                    type="date"
                    className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold text-sm text-slate-700"
                    value={formData.referenceDate || ''}
                    onChange={(e) => setFormData({ ...formData, referenceDate: e.target.value })}
                  />
                </div>
                <div className="relative">
                  <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                    <i className="fa-solid fa-file-invoice text-blue-400"></i>
                    <span>Reference No.</span>
                  </label>
                  <input
                    required
                    type="text"
                    onFocus={handleFocus}
                    className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold text-sm text-slate-700 placeholder:text-slate-300 uppercase"
                    placeholder="ESW-000-000"
                    value={formData.referenceNumber || ''}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Financial & Progress */}
            <div className="space-y-5">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
                <i className="fa-solid fa-chart-line text-blue-500 text-xs"></i>
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Financials & Progress</h3>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="relative group">
                  <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                    <i className="fa-solid fa-money-bill-transfer text-emerald-500"></i>
                    <span>Total Price (ETB)</span>
                  </label>
                  <div className="relative">
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      onFocus={handleFocus}
                      className="w-full pl-5 pr-14 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all font-black text-sm text-slate-800 placeholder:text-slate-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      placeholder="0.00"
                      value={formData.totalPrice}
                      onChange={(e) => setFormData({ ...formData, totalPrice: e.target.value })}
                    />
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 flex items-center space-x-1.5 pointer-events-none">
                      <span className="w-px h-4 bg-slate-200 mr-1"></span>
                      <span className="text-[10px] font-black text-slate-400">ETB</span>
                    </div>
                  </div>
                </div>
                <div className="relative">
                  <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                    <i className="fa-solid fa-circle-notch text-amber-500"></i>
                    <span>Status</span>
                  </label>
                  <select
                    required
                    className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cpath%20d%3D%22M5%207L10%2012L15%207%22%20stroke%3D%22%2394A3B8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E')] bg-[length:1.25rem] bg-[right_1.25rem_center] bg-no-repeat appearance-none font-black text-sm text-slate-700"
                    value={formData.status || TaskStatus.TO_SUBMIT}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
                  >
                    {Object.values(TaskStatus).map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="relative">
                <label className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                  <i className="fa-solid fa-note-sticky text-blue-400"></i>
                  <span>Collaboration Notes</span>
                </label>
                <textarea
                  className="w-full px-5 py-4 rounded-2xl bg-white border border-slate-200 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-medium text-sm text-slate-700 min-h-[100px] placeholder:text-slate-300"
                  placeholder="Record bottlenecks, required documents, or next steps here..."
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="p-8 bg-white border-t border-slate-100 flex items-center space-x-4">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-4 rounded-2xl text-slate-500 font-black text-sm hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
          >
            Discard
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="flex-1 flex items-center justify-center space-x-2 px-6 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-xl shadow-blue-200 transition-all active:scale-[0.98] group"
          >
            <i className={`fa-solid ${taskToEdit ? 'fa-floppy-disk' : 'fa-paper-plane'} text-xs group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform`}></i>
            <span>{taskToEdit ? 'Update Details' : 'Finalize & Create'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
