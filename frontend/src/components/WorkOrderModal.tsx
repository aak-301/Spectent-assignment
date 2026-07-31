import React, { useState, useEffect } from 'react';
import type { Machine, Engineer, WorkOrder, WorkOrderPriority, WorkOrderStatus } from '../types';

// MUI Imports
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

interface WorkOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<WorkOrder>) => Promise<void>;
  workOrder?: WorkOrder | null;
  machines: Machine[];
  engineers: Engineer[];
}

export const WorkOrderModal: React.FC<WorkOrderModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  workOrder,
  machines,
  engineers
}) => {
  const isEditMode = !!workOrder;

  // Form Fields State
  const [machineId, setMachineId] = useState<string>('');
  const [engineerId, setEngineerId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [priority, setPriority] = useState<WorkOrderPriority>('Medium');
  const [estimatedHours, setEstimatedHours] = useState<string>('');
  const [scheduledDate, setScheduledDate] = useState<string>('');

  // Edit fields State
  const [status, setStatus] = useState<WorkOrderStatus>('Open');
  const [actualHours, setActualHours] = useState<string>('0');
  const [completedDate, setCompletedDate] = useState<string>('');

  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (workOrder) {
        setMachineId(workOrder.machine_id.toString());
        setEngineerId(workOrder.engineer_id.toString());
        setTitle(workOrder.title);
        setDescription(workOrder.description);
        setPriority(workOrder.priority);
        setEstimatedHours(workOrder.estimated_hours.toString());
        setScheduledDate(workOrder.scheduled_date);
        setStatus(workOrder.status);
        setActualHours(workOrder.actual_hours.toString());
        setCompletedDate(workOrder.completed_date ? workOrder.completed_date.split('T')[0] : '');
      } else {
        setMachineId(machines[0]?.id.toString() || '');
        setEngineerId(engineers[0]?.id.toString() || '');
        setTitle('');
        setDescription('');
        setPriority('Medium');
        setEstimatedHours('');
        
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setScheduledDate(tomorrow.toISOString().split('T')[0]);
        
        setStatus('Open');
        setActualHours('0');
        setCompletedDate('');
      }
    }
  }, [isOpen, workOrder, machines, engineers]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (isEditMode && workOrder) {
        const actualHrsFloat = parseFloat(actualHours);
        if (isNaN(actualHrsFloat) || actualHrsFloat < 0) {
          throw new Error('Actual hours cannot be negative');
        }

        if (status === 'Completed' && !completedDate) {
          throw new Error('Completion date is required if status is Completed');
        }

        const payload: Partial<WorkOrder> = {
          status,
          engineer_id: parseInt(engineerId, 10),
          actual_hours: actualHrsFloat,
          completed_date: status === 'Completed' ? new Date(completedDate).toISOString() : null
        };

        await onSubmit(payload);
      } else {
        if (!machineId || !engineerId || !title.trim() || !description.trim() || !estimatedHours || !scheduledDate) {
          throw new Error('All fields are required');
        }

        const estHrsFloat = parseFloat(estimatedHours);
        if (isNaN(estHrsFloat) || estHrsFloat <= 0) {
          throw new Error('Estimated hours must be greater than 0');
        }

        const todayStr = new Date().toISOString().split('T')[0];
        if (scheduledDate < todayStr) {
          throw new Error('Scheduled date cannot be in the past');
        }

        const payload: Partial<WorkOrder> = {
          machine_id: parseInt(machineId, 10),
          engineer_id: parseInt(engineerId, 10),
          title: title.trim(),
          description: description.trim(),
          priority,
          estimated_hours: estHrsFloat,
          scheduled_date: scheduledDate
        };

        await onSubmit(payload);
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred during submission');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCancelled = workOrder?.status === 'Cancelled';

  return (
    <Dialog 
      open={isOpen} 
      onClose={onClose} 
      fullWidth 
      maxWidth="sm"
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {isEditMode ? `Update Work Order (${workOrder?.work_order_no})` : 'Create New Work Order'}
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <form onSubmit={handleFormSubmit}>
        <DialogContent sx={{ mt: 2, pb: 1 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {isCancelled && (
            <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
              Cancelled work orders cannot be edited.
            </Alert>
          )}

          {/* Edit Mode Header details summary */}
          {isEditMode && workOrder && (
            <Box sx={{ p: 2, mb: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.01)', border: '1px dashed rgba(255,255,255,0.05)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="caption" sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 600 }}>Original details</Typography>
              <Typography variant="body2"><strong>Machine:</strong> {workOrder.machine?.machine_name} ({workOrder.machine?.machine_code})</Typography>
              <Typography variant="body2"><strong>Title:</strong> {workOrder.title}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}><strong>Priority:</strong> {workOrder.priority} | <strong>Estimated:</strong> {workOrder.estimated_hours} hrs</Typography>
            </Box>
          )}

          <Grid container spacing={2}>
            {/* CREATE FIELDS */}
            {!isEditMode && (
              <>
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="modal-machine-select-label">Machine</InputLabel>
                    <Select
                      labelId="modal-machine-select-label"
                      label="Machine"
                      value={machineId}
                      onChange={(e) => setMachineId(e.target.value)}
                      required
                    >
                      {machines.map((m) => (
                        <MenuItem key={m.id} value={m.id}>
                          {m.machine_name} ({m.machine_code})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Work Order Title"
                    placeholder="Brief summary of the issue"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    size="small"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Description"
                    placeholder="Enter detailed instructions here..."
                    multiline
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    size="small"
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="modal-priority-select-label">Priority</InputLabel>
                    <Select
                      labelId="modal-priority-select-label"
                      label="Priority"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as WorkOrderPriority)}
                    >
                      <MenuItem value="Low">Low</MenuItem>
                      <MenuItem value="Medium">Medium</MenuItem>
                      <MenuItem value="High">High</MenuItem>
                      <MenuItem value="Critical">Critical</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Est. Hours"
                    placeholder="e.g. 2.5"
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(e.target.value)}
                    required
                    size="small"
                    slotProps={{ htmlInput: { step: 0.1, min: 0 } }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="modal-engineer-select-label">Assign Engineer</InputLabel>
                    <Select
                      labelId="modal-engineer-select-label"
                      label="Assign Engineer"
                      value={engineerId}
                      onChange={(e) => setEngineerId(e.target.value)}
                      required
                    >
                      {engineers.map((eng) => (
                        <MenuItem key={eng.id} value={eng.id}>
                          {eng.name} ({eng.department})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Scheduled Date"
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    required
                    size="small"
                  />
                </Grid>
              </>
            )}

            {/* EDIT FIELDS */}
            {isEditMode && (
              <>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="modal-edit-status-label">Status</InputLabel>
                    <Select
                      labelId="modal-edit-status-label"
                      label="Status"
                      value={status}
                      disabled={isCancelled}
                      onChange={(e) => setStatus(e.target.value as WorkOrderStatus)}
                    >
                      <MenuItem value="Open">Open</MenuItem>
                      <MenuItem value="Assigned">Assigned</MenuItem>
                      <MenuItem value="In Progress">In Progress</MenuItem>
                      <MenuItem value="Completed">Completed</MenuItem>
                      <MenuItem value="Cancelled">Cancelled</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="modal-edit-engineer-label">Reassign Engineer</InputLabel>
                    <Select
                      labelId="modal-edit-engineer-label"
                      label="Reassign Engineer"
                      value={engineerId}
                      disabled={isCancelled}
                      onChange={(e) => setEngineerId(e.target.value)}
                    >
                      {engineers.map((eng) => (
                        <MenuItem key={eng.id} value={eng.id}>
                          {eng.name} ({eng.department})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Actual Hours Taken"
                    value={actualHours}
                    disabled={isCancelled}
                    onChange={(e) => setActualHours(e.target.value)}
                    size="small"
                    slotProps={{ htmlInput: { step: 0.1, min: 0 } }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Completion Date"
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={completedDate}
                    disabled={isCancelled || status !== 'Completed'}
                    required={status === 'Completed'}
                    onChange={(e) => setCompletedDate(e.target.value)}
                    size="small"
                  />
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <Button variant="outlined" color="inherit" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            disabled={isSubmitting || isCancelled}
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
export default WorkOrderModal;
