export interface Machine {
  id: number;
  machine_code: string;
  machine_name: string;
  plant: string;
  location: string;
  status: string;
  created_at: string;
}

export interface Engineer {
  id: number;
  name: string;
  email: string;
  department: string;
  phone: string;
}

export type WorkOrderPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type WorkOrderStatus = 'Open' | 'Assigned' | 'In Progress' | 'Completed' | 'Cancelled';

export interface WorkOrder {
  id: number;
  work_order_no: string;
  machine_id: number;
  engineer_id: number;
  title: string;
  description: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  estimated_hours: number;
  actual_hours: number;
  created_date: string;
  scheduled_date: string;
  completed_date: string | null;
  
  // Relations populated by backend
  machine?: Machine;
  engineer?: Engineer;
}

export interface DashboardReports {
  byStatus: {
    Open: number;
    Assigned: number;
    'In Progress': number;
    Completed: number;
    Cancelled: number;
  };
  byEngineer: Array<{
    name: string;
    count: number;
  }>;
  averageCompletionTimeHours: number;
  criticalOrders: WorkOrder[];
}
