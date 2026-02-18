
import React from 'react';
import { Task, TaskStatus } from '../types';
import { STATUS_COLORS, STATUS_ACCENTS } from '../constants';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onMove: (taskId: string, newStatus: TaskStatus) => void;
  onDelete: (taskId: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onMove, onDelete }) => {
  const isPaid = task.status === TaskStatus.PAID;

  const getStatusOrder = (current: TaskStatus) => {
    const statuses = Object.values(TaskStatus);
    const currentIndex = statuses.indexOf(current);
    return {
      prev: currentIndex > 0 ? statuses[currentIndex - 1] : null,
      next: currentIndex < statuses.length - 1 ? statuses[currentIndex + 1] : null,
    };
  };

  const { prev, next } = getStatusOrder(task.status);

  const handleDragStart = (e: React.DragEvent) => {
    if ((e.target as HTMLElement).closest('button')) {
      e.preventDefault();
      return;
    }
    
    e.dataTransfer.setData('taskId', task.id);
    e.dataTransfer.effectAllowed = 'move';
    
    const target = e.currentTarget as HTMLElement;
    setTimeout(() => {
      target.style.opacity = '0.4';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = '1';
  };

  return (
    <div 
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`bg-white rounded-xl shadow-sm border ${isPaid ? 'border-emerald-200 shadow-emerald-50' : 'border-slate-200'} hover:shadow-lg transition-all group mb-3 relative overflow-hidden flex animate-in fade-in slide-in-from-bottom-2 duration-300 cursor-grab active:cursor-grabbing`}
    >
      {/* Left Status Bar */}
      <div className={`w-1.5 shrink-0 ${STATUS_ACCENTS[task.status]}`}></div>
      
      <div className="flex-1 p-4">
        {isPaid && (
          <div className="absolute top-0 right-0 overflow-hidden w-16 h-16 pointer-events-none">
            <div className="absolute top-2 right-[-20px] bg-emerald-500 text-white text-[8px] font-black py-0.5 w-20 text-center rotate-45 shadow-sm">
              PAID
            </div>
          </div>
        )}

        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center space-x-2">
            <div className="text-slate-300 group-hover:text-slate-500 transition-colors p-1 cursor-grab active:cursor-grabbing">
              <i className="fa-solid fa-grip-vertical text-xs"></i>
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${STATUS_COLORS[task.status]}`}>
              {task.applicationName}
            </span>
            {isPaid && (
              <span className="flex items-center space-x-1 bg-emerald-500 text-white text-[9px] font-black px-2 py-0.5 rounded-md animate-in zoom-in duration-300">
                <i className="fa-solid fa-circle-check"></i>
                <span>FINALIZED</span>
              </span>
            )}
          </div>
          
          <div className="flex space-x-1">
            <button 
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(task);
              }}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition-all"
              title="Edit Application"
            >
              <i className="fa-solid fa-pen text-[10px]"></i>
            </button>
            <button 
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (window.confirm(`Delete application "${task.name}"?`)) {
                  onDelete(task.id);
                }
              }}
              className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-300 hover:text-rose-600 transition-all"
              title="Delete Application"
            >
              <i className="fa-solid fa-trash text-[10px]"></i>
            </button>
          </div>
        </div>

        <h3 className={`font-bold text-sm mb-0.5 leading-tight line-clamp-2 ${isPaid ? 'text-emerald-900' : 'text-slate-800'}`}>
          {task.name}
        </h3>
        <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2 opacity-80">{task.company}</p>
        <p className="text-[10px] font-mono text-slate-400 mb-3 bg-slate-50 inline-block px-1.5 py-0.5 rounded">
          {task.applicationNumber ? `#${task.applicationNumber}` : 'No App Number'}
        </p>

        <div className="grid grid-cols-2 gap-2 text-[10px] mb-3">
          <div>
            <span className="text-slate-400 block uppercase font-black tracking-tighter opacity-70">Ref Number</span>
            <span className="font-bold text-slate-700 truncate block">{task.referenceNumber}</span>
          </div>
          <div>
            <span className="text-slate-400 block uppercase font-black tracking-tighter opacity-70">Ref Date</span>
            <span className="font-bold text-slate-700">{task.referenceDate}</span>
          </div>
        </div>

        <div className={`flex items-center justify-between mt-4 pt-3 border-t ${isPaid ? 'border-emerald-100' : 'border-slate-100'}`}>
          <div className={`text-sm font-black tracking-tight ${isPaid ? 'text-emerald-700' : 'text-slate-900'}`}>
            {new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB' }).format(task.totalPrice)}
          </div>
          
          <div className="flex space-x-1">
            {prev && (
              <button 
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); onMove(task.id, prev); }}
                className="w-7 h-7 flex items-center justify-center bg-slate-50 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors border border-slate-100"
              >
                <i className="fa-solid fa-chevron-left text-[10px]"></i>
              </button>
            )}
            {next && (
              <button 
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); onMove(task.id, next); }}
                className="w-7 h-7 flex items-center justify-center bg-slate-50 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors border border-slate-100"
              >
                <i className="fa-solid fa-chevron-right text-[10px]"></i>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
