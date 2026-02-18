
import React from 'react';
import { TaskStatus } from './types';

export const STATUS_ORDER: TaskStatus[] = [
  TaskStatus.TO_SUBMIT,
  TaskStatus.SUBMITTED,
  TaskStatus.UNDER_REVIEW,
  TaskStatus.APPROVED,
  TaskStatus.PAID,
];

export const STATUS_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.TO_SUBMIT]: 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-indigo-500/30',
  [TaskStatus.SUBMITTED]: 'bg-blue-50 border-blue-200 text-blue-700 ring-blue-500/30',
  [TaskStatus.UNDER_REVIEW]: 'bg-amber-50 border-amber-200 text-amber-700 ring-amber-500/30',
  [TaskStatus.APPROVED]: 'bg-teal-50 border-teal-200 text-teal-700 ring-teal-500/30',
  [TaskStatus.PAID]: 'bg-emerald-100 border-emerald-300 text-emerald-800 ring-emerald-500/40',
};

export const STATUS_ACCENTS: Record<TaskStatus, string> = {
  [TaskStatus.TO_SUBMIT]: 'bg-indigo-500',
  [TaskStatus.SUBMITTED]: 'bg-blue-500',
  [TaskStatus.UNDER_REVIEW]: 'bg-amber-500',
  [TaskStatus.APPROVED]: 'bg-teal-500',
  [TaskStatus.PAID]: 'bg-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.4)]',
};

export const COLUMN_BGS: Record<TaskStatus, string> = {
  [TaskStatus.TO_SUBMIT]: 'bg-indigo-50/40',
  [TaskStatus.SUBMITTED]: 'bg-blue-50/40',
  [TaskStatus.UNDER_REVIEW]: 'bg-amber-50/40',
  [TaskStatus.APPROVED]: 'bg-teal-50/40',
  [TaskStatus.PAID]: 'bg-emerald-50/60',
};

export const APPLICATION_TYPES = ['MOT', 'INSA', 'Permit', 'Customs', 'Agriculture', 'Health', 'Other'];
