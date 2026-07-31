import type { Machine, Engineer, WorkOrder, DashboardReports } from '../types';

const BASE_URL = 'http://localhost:5000/api';

/**
 * Helper to handle fetch responses and handle HTTP errors.
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = 'An error occurred';
    try {
      const errBody = await response.json();
      errorMessage = errBody.error || errBody.message || errorMessage;
    } catch {
      // ignore JSON parse error
    }
    throw new Error(errorMessage);
  }
  return response.json() as Promise<T>;
}

export async function getMachines(): Promise<Machine[]> {
  const response = await fetch(`${BASE_URL}/machines`);
  return handleResponse<Machine[]>(response);
}

export async function getEngineers(): Promise<Engineer[]> {
  const response = await fetch(`${BASE_URL}/engineers`);
  return handleResponse<Engineer[]>(response);
}

export async function getWorkOrders(filters: Record<string, string>): Promise<WorkOrder[]> {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) queryParams.append(key, value);
  });
  
  const response = await fetch(`${BASE_URL}/work-orders?${queryParams.toString()}`);
  return handleResponse<WorkOrder[]>(response);
}

export async function getWorkOrderById(id: number): Promise<WorkOrder> {
  const response = await fetch(`${BASE_URL}/work-orders/${id}`);
  return handleResponse<WorkOrder>(response);
}

export async function createWorkOrder(payload: Partial<WorkOrder>): Promise<WorkOrder> {
  const response = await fetch(`${BASE_URL}/work-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return handleResponse<WorkOrder>(response);
}

export async function updateWorkOrder(id: number, payload: Partial<WorkOrder>): Promise<WorkOrder> {
  const response = await fetch(`${BASE_URL}/work-orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return handleResponse<WorkOrder>(response);
}

export async function deleteWorkOrder(id: number): Promise<{ message: string }> {
  const response = await fetch(`${BASE_URL}/work-orders/${id}`, {
    method: 'DELETE'
  });
  return handleResponse<{ message: string }>(response);
}

export async function getDashboardReports(): Promise<DashboardReports> {
  const response = await fetch(`${BASE_URL}/reports/dashboard`);
  return handleResponse<DashboardReports>(response);
}
