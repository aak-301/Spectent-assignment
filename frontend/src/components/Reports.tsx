import React, { useState, useEffect } from 'react';
import type { DashboardReports } from '../types';
import * as api from '../utils/api';

// MUI Imports
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';

import { 
  AccessTime as AccessTimeIcon, 
  BarChart as BarChartIcon, 
  Refresh as RefreshIcon, 
  ErrorOutlined as ErrorOutlineIcon 
} from '@mui/icons-material';

interface ReportsProps {
  triggerNotification: (message: string, type: 'success' | 'error') => void;
}

export const Reports: React.FC<ReportsProps> = ({ triggerNotification }) => {
  const [reportData, setReportData] = useState<DashboardReports | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardReports();
      setReportData(data);
    } catch (err: any) {
      triggerNotification(err.message || 'Failed to fetch reports', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (!reportData) return null;

  const { byStatus, byEngineer, averageCompletionTimeHours, criticalOrders } = reportData;

  // Donut parameters
  const statusValues = Object.entries(byStatus);
  const totalOrders = statusValues.reduce((sum, [_, count]) => sum + count, 0);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  const statusColors: Record<string, string> = {
    Open: '#0ea5e9',        // Sky 500
    Assigned: '#6366f1',    // Indigo 500
    'In Progress': '#f59e0b',// Amber 500
    Completed: '#10b981',    // Emerald 500
    Cancelled: '#6b7280'     // Gray 500
  };

  const maxEngineerCount = byEngineer.reduce((max, eng) => eng.count > max ? eng.count : max, 0) || 1;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Upper Metrics Cards */}
      <Grid container spacing={3} sx={{ alignItems: 'stretch' }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600, mb: 1, letterSpacing: '0.05em' }}>
                  Average Repair Speed
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                  <Typography variant="h3">{averageCompletionTimeHours}</Typography>
                  <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>hours</Typography>
                </Box>
                <Typography variant="caption" sx={{ color: 'text.disabled', mt: 1, display: 'block' }}>
                  Average duration for work orders to go from created to Completed
                </Typography>
              </Box>
              <Paper sx={{ p: 2, display: 'flex', backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'success.main' }}>
                <AccessTimeIcon sx={{ fontSize: 28 }} />
              </Paper>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 600, mb: 1, letterSpacing: '0.05em' }}>
                  Total Volume
                </Typography>
                <Typography variant="h3">{totalOrders}</Typography>
                <Typography variant="caption" sx={{ color: 'text.disabled', mt: 1, display: 'block' }}>
                  Current system order count
                </Typography>
              </Box>
              <Paper sx={{ p: 2, display: 'flex', backgroundColor: 'rgba(14, 165, 233, 0.08)', color: 'primary.main' }}>
                <BarChartIcon sx={{ fontSize: 28 }} />
              </Paper>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Button 
            variant="outlined" 
            color="primary" 
            onClick={fetchReports} 
            startIcon={<RefreshIcon />}
            sx={{ py: 1.5, px: 3, width: '100%', height: 'fit-content' }}
          >
            Refresh Analytics
          </Button>
        </Grid>
      </Grid>

      {/* Visual breakdown metrics */}
      <Grid container spacing={3}>
        {/* Status Donut Distribution */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Work Orders by Status</Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, position: 'relative', mb: 3 }}>
                {totalOrders === 0 ? (
                  <Typography variant="body2" sx={{ color: 'text.disabled' }}>No active orders in database</Typography>
                ) : (
                  <>
                    <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="90" cy="90" r={radius} fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="16" />
                      {statusValues.map(([status, count]) => {
                        if (count === 0) return null;
                        const percent = count / totalOrders;
                        const strokeDasharray = `${(percent * circumference).toFixed(2)} ${circumference.toFixed(2)}`;
                        const strokeDashoffset = `${(-accumulatedPercent * circumference).toFixed(2)}`;
                        accumulatedPercent += percent;

                        return (
                          <circle
                            key={status}
                            cx="90"
                            cy="90"
                            r={radius}
                            fill="transparent"
                            stroke={statusColors[status]}
                            strokeWidth="16"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                            style={{ transition: 'stroke-dasharray 0.5s ease-out' }}
                          />
                        );
                      })}
                    </svg>
                    {/* Ring Label overlay */}
                    <Box sx={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ textTransform: 'uppercase', color: 'text.secondary', fontWeight: 700 }}>Active</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>
                        {totalOrders - byStatus.Completed - byStatus.Cancelled}
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>

              <Grid container spacing={2}>
                {statusValues.map(([status, count]) => (
                  <Grid size={{ xs: 6, sm: 4 }} key={status} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: statusColors[status] }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                      {status}: <strong>{count}</strong>
                    </Typography>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Engineer Workloads */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Engineer Workload (Assigned Tasks)</Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, justifySelf: 'center', flexGrow: 1 }}>
                {byEngineer.length === 0 ? (
                  <Typography variant="body2" sx={{ color: 'text.disabled', textAlign: 'center', py: 4 }}>No engineers configured</Typography>
                ) : (
                  byEngineer.map((eng) => {
                    const fillValue = (eng.count / maxEngineerCount) * 100;
                    return (
                      <Box key={eng.name}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{eng.name}</Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>{eng.count} orders</Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={fillValue} 
                          sx={{ 
                            height: 8, 
                            borderRadius: 4,
                            backgroundColor: 'rgba(255,255,255,0.03)',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 4,
                              background: 'linear-gradient(90deg, #0ea5e9, #6366f1)'
                            }
                          }}
                        />
                      </Box>
                    );
                  })
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Critical active items table */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, color: 'error.main' }}>
            <ErrorOutlineIcon />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Critical Active Work Orders ({criticalOrders.length})
            </Typography>
          </Box>

          {criticalOrders.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center', color: 'text.disabled' }}>
              <Typography variant="body2">All critical priority orders have been completed or cancelled.</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 600 }}>
                <TableHead sx={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Work Order</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Machine</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Engineer</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Scheduled Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {criticalOrders.map((wo) => (
                    <TableRow key={wo.id} hover>
                      <TableCell sx={{ fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>{wo.work_order_no}</TableCell>
                      <TableCell>{wo.machine?.machine_name}</TableCell>
                      <TableCell>{wo.engineer?.name}</TableCell>
                      <TableCell>
                        <Chip 
                          label={wo.status} 
                          size="small" 
                          color={wo.status === 'In Progress' ? 'warning' : 'primary'} 
                          variant="outlined" 
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>{wo.scheduled_date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};
export default Reports;
