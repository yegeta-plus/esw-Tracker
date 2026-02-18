
import React from 'react';
import { Task, TaskStatus } from '../types';
import { STATUS_COLORS, STATUS_ACCENTS } from '../constants';

interface TaskListViewProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onMove: (taskId: string, newStatus: TaskStatus) => void;
}

const TaskListView: React.FC<TaskListViewProps> = ({ tasks, onEdit, onDelete, onMove }) => {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[32px] border border-slate-100 shadow-sm">
        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-4">
          <i className="fa-solid fa-list-check text-2xl"></i>
        </div>
        <h3 className="text-slate-800 font-black text-lg">No matching entries</h3>
        <p className="text-slate-400 text-sm">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-50">
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Application & Company</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Agency</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Application No.</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ref Details</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Status</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Total Value</th>
              <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {tasks.map((task) => (
              <tr key={task.id} className="group hover:bg-slate-50/80 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-1 h-8 rounded-full ${STATUS_ACCENTS[task.status]}`}></div>
                    <div>
                      <div className="text-sm font-bold text-slate-800 leading-tight">{task.name}</div>
                      <div className="text-[10px] font-black text-indigo-500 uppercase tracking-tighter mt-0.5">{task.company}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest border border-blue-100 px-2 py-0.5 rounded-md bg-blue-50/30">
                    {task.applicationName}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                    {task.applicationNumber || 'N/A'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-xs font-bold text-slate-700">{task.referenceNumber}</div>
                  <div className="text-[10px] text-slate-400 font-medium">{task.referenceDate}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${STATUS_COLORS[task.status]}`}>
                      {task.status}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className={`text-sm font-black ${task.status === TaskStatus.PAID ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB' }).format(task.totalPrice)}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => onEdit(task)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                    >
                      <i className="fa-solid fa-pen text-xs"></i>
                    </button>
                    <button 
                      onClick={() => {
                        if (confirm('Delete this entry?')) onDelete(task.id);
                      }}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                    >
                      <i className="fa-solid fa-trash text-xs"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 bg-slate-50/50 border-t border-slate-50 flex justify-between items-center">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Showing {tasks.length} total applications
        </p>
      </div>
    </div>
  );
};

export default TaskListView;
