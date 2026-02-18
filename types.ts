
export enum TaskStatus {
  TO_SUBMIT = 'To Submit',
  SUBMITTED = 'Submitted',
  UNDER_REVIEW = 'Under Review',
  APPROVED = 'Approved',
  PAID = 'Paid'
}

export interface Task {
  id: string;
  name: string;
  company: string; // The company associated with the application
  applicationNumber?: string; // Formerly taskNumber, now optional
  applicationName: string; // e.g., MOT, INSA, Permit
  referenceDate: string;
  referenceNumber: string;
  totalPrice: number;
  status: TaskStatus;
  notes?: string;
  createdAt: string;
}

export type ApplicationType = 'MOT' | 'INSA' | 'Permit' | 'Customs' | 'Other';

export interface BoardStats {
  totalTasks: number;
  totalValue: number;
  byStatus: Record<TaskStatus, number>;
}
