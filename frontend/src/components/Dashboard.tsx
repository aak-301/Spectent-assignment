import React, { useState, useEffect } from 'react';
import type { Machine, Engineer, WorkOrder } from '../types';
import * as api from '../utils/api';

// MUI Imports
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Button from '@mui/material/Button';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TablePagination from '@mui/material/TablePagination';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Refresh as RefreshIcon,
  Cancel as CancelIcon,
  Assignment as ClipboardIcon,
  CheckCircle as CheckCircleIcon,
  Warning as AlertTriangleIcon,
  CalendarMonth as CalendarIcon
} from '@mui/icons-material';

import WorkOrderModal from './WorkOrderModal';
interface DashboardProps {
  machines: Machine[];
  engineers: Engineer[];
  triggerNotification: (message: string, type: 'success' | 'error') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  machines,
  engineers,
  triggerNotification
}) => {
  const [displayedWorkOrders, setDisplayedWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Filter States
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');
  const [machineFilter, setMachineFilter] = useState<string>('');
  const [engineerFilter, setEngineerFilter] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [detailWO, setDetailWO] = useState<WorkOrder | null>(null);

  // Summary Metrics
  const [metrics, setMetrics] = useState({
    open: 0,
    completed: 0,
    critical: 0,
    todayScheduled: 0
  });

  const fetchWorkOrders = async () => {
    if (displayedWorkOrders.length === 0) {
      setLoading(true);
    }
    try {
      // 1. Fetch unfiltered list for global dashboard metrics
      const fullList = await api.getWorkOrders({});
      
      const todayStr = new Date().toISOString().split('T')[0];
      setMetrics({
        open: fullList.filter(w => w.status === 'Open').length,
        completed: fullList.filter(w => w.status === 'Completed').length,
        critical: fullList.filter(w => w.priority === 'Critical' && w.status !== 'Completed' && w.status !== 'Cancelled').length,
        todayScheduled: fullList.filter(w => w.scheduled_date === todayStr).length
      });

      // 2. Fetch with selected filters
      const activeFilters: Record<string, string> = {
        search,
        status: statusFilter,
        priority: priorityFilter,
        machine: machineFilter,
        engineer: engineerFilter,
        fromDate,
        toDate
      };
      
      const filteredList = await api.getWorkOrders(activeFilters);
      setDisplayedWorkOrders(filteredList);
      setPage(0); // Reset page on filter query update
    } catch (err: any) {
      triggerNotification(err.message || 'Failed to load work orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkOrders();
  }, [search, statusFilter, priorityFilter, machineFilter, engineerFilter, fromDate, toDate]);

  const handleCreateOrUpdate = async (payload: Partial<WorkOrder>) => {
    try {
      if (selectedWorkOrder) {
        await api.updateWorkOrder(selectedWorkOrder.id, payload);
        triggerNotification(`Work order ${selectedWorkOrder.work_order_no} updated successfully!`, 'success');
      } else {
        const res = await api.createWorkOrder(payload);
        triggerNotification(`Work order ${res.work_order_no} created successfully!`, 'success');
      }
      fetchWorkOrders();
    } catch (err: any) {
      triggerNotification(err.message || 'Operation failed', 'error');
      throw err;
    }
  };

  const handleDelete = async (id: number, workOrderNo: string) => {
    if (!window.confirm(`Are you sure you want to delete work order ${workOrderNo}?`)) return;
    try {
      await api.deleteWorkOrder(id);
      triggerNotification(`Work order ${workOrderNo} deleted successfully!`, 'success');
      fetchWorkOrders();
    } catch (err: any) {
      triggerNotification(err.message || 'Failed to delete work order', 'error');
    }
  };

  const handleOpenEditModal = (wo: WorkOrder) => {
    setSelectedWorkOrder(wo);
    setIsModalOpen(true);
  };

  const handleOpenCreateModal = () => {
    setSelectedWorkOrder(null);
    setIsModalOpen(true);
  };

  const handleOpenDetailModal = (wo: WorkOrder) => {
    setDetailWO(wo);
    setIsDetailOpen(true);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setMachineFilter('');
    setEngineerFilter('');
    setFromDate('');
    setToDate('');
    triggerNotification('Filters cleared', 'success');
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Badges color handlers
  const getStatusChip = (status: string) => {
    let color: 'info' | 'primary' | 'warning' | 'success' | 'default' = 'default';
    if (status === 'Open') color = 'info';
    if (status === 'Assigned') color = 'primary';
    if (status === 'In Progress') color = 'warning';
    if (status === 'Completed') color = 'success';
    
    return <Chip label={status} size="small" color={color} variant="outlined" sx={{ fontWeight: 600 }} />;
  };

  const getPriorityChip = (priority: string) => {
    let dotColor = '#10b981'; // default low green
    if (priority === 'Medium') dotColor = '#3b82f6';
    if (priority === 'High') dotColor = '#f97316';
    if (priority === 'Critical') dotColor = '#ef4444';

    return (
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: dotColor }} />
        <Typography variant="body2" sx={{ fontWeight: 500 }}>{priority}</Typography>
      </Box>
    );
  };

  return (
    <Box>
      {/* 4 Summary Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600, mb: 1, letterSpacing: '0.05em' }}>
                  Open Orders
                </Typography>
                <Typography variant="h3">{metrics.open}</Typography>
              </Box>
              <Paper sx={{ p: 1.5, display: 'flex', backgroundColor: 'rgba(14, 165, 233, 0.08)', color: 'info.main' }}>
                <ClipboardIcon />
              </Paper>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600, mb: 1, letterSpacing: '0.05em' }}>
                  Completed Orders
                </Typography>
                <Typography variant="h3">{metrics.completed}</Typography>
              </Box>
              <Paper sx={{ p: 1.5, display: 'flex', backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'success.main' }}>
                <CheckCircleIcon />
              </Paper>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600, mb: 1, letterSpacing: '0.05em' }}>
                  Critical Orders
                </Typography>
                <Typography variant="h3">{metrics.critical}</Typography>
              </Box>
              <Paper sx={{ p: 1.5, display: 'flex', backgroundColor: 'rgba(239, 68, 68, 0.08)', color: 'error.main' }}>
                <AlertTriangleIcon />
              </Paper>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600, mb: 1, letterSpacing: '0.05em' }}>
                  Scheduled Today
                </Typography>
                <Typography variant="h3">{metrics.todayScheduled}</Typography>
              </Box>
              <Paper sx={{ p: 1.5, display: 'flex', backgroundColor: 'rgba(99, 102, 241, 0.08)', color: 'primary.main' }}>
                <CalendarIcon />
              </Paper>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Control Filters Panel */}
      <Card sx={{ p: 3, mb: 3 }}>
        {/* Row 1: Search & Primary Action */}
        <Grid container spacing={2} sx={{ mb: 2, alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <TextField
              fullWidth
              placeholder="Search by Work Order Number (e.g. 1)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }
              }}
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2.5 }}>
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              onClick={handleResetFilters}
              startIcon={<RefreshIcon />}
              sx={{ py: 1 }}
            >
              Reset Filters
            </Button>
          </Grid>
          <Grid size={{ xs: 6, md: 2.5 }}>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              onClick={handleOpenCreateModal}
              startIcon={<AddIcon />}
              sx={{ py: 1 }}
            >
              Create Order
            </Button>
          </Grid>
        </Grid>

        {/* Row 2: Select Filters */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="status-filter-label">Status</InputLabel>
              <Select
                labelId="status-filter-label"
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Open">Open</MenuItem>
                <MenuItem value="Assigned">Assigned</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="priority-filter-label">Priority</InputLabel>
              <Select
                labelId="priority-filter-label"
                label="Priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <MenuItem value="">All Priorities</MenuItem>
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Critical">Critical</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="machine-filter-label">Machine</InputLabel>
              <Select
                labelId="machine-filter-label"
                label="Machine"
                value={machineFilter}
                onChange={(e) => setMachineFilter(e.target.value)}
              >
                <MenuItem value="">All Machines</MenuItem>
                {machines.map(m => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.machine_code} - {m.machine_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="engineer-filter-label">Engineer</InputLabel>
              <Select
                labelId="engineer-filter-label"
                label="Engineer"
                value={engineerFilter}
                onChange={(e) => setEngineerFilter(e.target.value)}
              >
                <MenuItem value="">All Engineers</MenuItem>
                {engineers.map(eng => (
                  <MenuItem key={eng.id} value={eng.id}>
                    {eng.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 2.4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                type="date"
                label="From"
                slotProps={{ inputLabel: { shrink: true } }}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                size="small"
                fullWidth
              />
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>to</Typography>
              <TextField
                type="date"
                label="To"
                slotProps={{ inputLabel: { shrink: true } }}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                size="small"
                fullWidth
              />
            </Box>
          </Grid>
        </Grid>
      </Card>

      {/* Table Data Grid */}
      <TableContainer component={Card}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <CircularProgress size={40} />
          </Box>
        ) : displayedWorkOrders.length === 0 ? (
          <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
            <ClipboardIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
            <Typography variant="h6">No work orders found</Typography>
            <Typography variant="body2" sx={{ color: 'text.disabled' }}>Try adjusting your filters or create a new order</Typography>
          </Box>
        ) : (
          <>
            <Table sx={{ minWidth: 650 }}>
              <TableHead sx={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
                <TableRow>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Work Order</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Machine</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Engineer</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Priority</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Scheduled Date</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayedWorkOrders
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((wo) => {
                    const isCancelled = wo.status === 'Cancelled';
                    return (
                      <TableRow key={wo.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell align="center" sx={{ fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
                          {wo.work_order_no}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{wo.machine?.machine_name}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>{wo.machine?.machine_code}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{wo.engineer?.name}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>{wo.engineer?.department}</Typography>
                        </TableCell>
                        <TableCell>{getPriorityChip(wo.priority)}</TableCell>
                        <TableCell>{getStatusChip(wo.status)}</TableCell>
                        <TableCell>{wo.scheduled_date}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
                            <IconButton 
                              size="small" 
                              onClick={() => handleOpenDetailModal(wo)}
                              title="View Details"
                              sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary', backgroundColor: 'rgba(255,255,255,0.05)' } }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                            <IconButton 
                              size="small" 
                              disabled={isCancelled}
                              onClick={() => handleOpenEditModal(wo)}
                              title={isCancelled ? "Cancelled orders are read-only" : "Edit Order"}
                              sx={{ color: 'info.main', '&:hover': { backgroundColor: 'rgba(14, 165, 233, 0.08)' } }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton 
                              size="small" 
                              onClick={() => handleDelete(wo.id, wo.work_order_no)}
                              title="Delete Order"
                              sx={{ color: 'error.main', '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.08)' } }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={displayedWorkOrders.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </TableContainer>

      {/* Creation & Update Dialog Modal wrapper */}
      <WorkOrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        workOrder={selectedWorkOrder}
        machines={machines}
        engineers={engineers}
      />

      {/* MUI Detail Dialogue Card */}
      <Dialog 
        open={isDetailOpen} 
        onClose={() => setIsDetailOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Work Order Details</Typography>
          <IconButton size="small" onClick={() => setIsDetailOpen(false)} sx={{ color: 'text.secondary' }}>
            <CancelIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {detailWO && (
            <>
              <Box>
                <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.disabled', fontWeight: 600 }}>Work Order No</Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'Outfit, sans-serif', color: 'primary.main' }}>{detailWO.work_order_no}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.disabled', fontWeight: 600 }}>Issue Title</Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>{detailWO.title}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.disabled', fontWeight: 600 }}>Instructions / Description</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.5 }}>{detailWO.description}</Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.disabled', fontWeight: 600 }}>Machine Details</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.5 }}>{detailWO.machine?.machine_name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Code: {detailWO.machine?.machine_code}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Loc: {detailWO.machine?.location}</Typography>
                </Grid>

                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.disabled', fontWeight: 600 }}>Engineer</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.5 }}>{detailWO.engineer?.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Dept: {detailWO.engineer?.department}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Phone: {detailWO.engineer?.phone}</Typography>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.disabled', fontWeight: 600 }}>Priority & Status</Typography>
                  <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box>{getPriorityChip(detailWO.priority)}</Box>
                    <Box>{getStatusChip(detailWO.status)}</Box>
                  </Box>
                </Grid>

                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.disabled', fontWeight: 600 }}>Labor Hours</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}><strong>Estimated:</strong> {detailWO.estimated_hours} hrs</Typography>
                  <Typography variant="body2"><strong>Actual spent:</strong> {detailWO.actual_hours} hrs</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600 }}>Scheduled Date</Typography>
                  <Typography variant="body2">{detailWO.scheduled_date}</Typography>
                </Grid>

                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600 }}>Completion Date</Typography>
                  <Typography variant="body2">{detailWO.completed_date ? detailWO.completed_date.split('T')[0] : 'Not completed'}</Typography>
                </Grid>
              </Grid>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <Button variant="outlined" color="inherit" onClick={() => setIsDetailOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
export default Dashboard;
