import { useState, useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import { 
  Menu as MenuIcon, 
  Dashboard as DashboardIcon, 
  BarChart as BarChartIcon, 
  Shield as ShieldIcon, 
  FiberManualRecord as CircleIcon 
} from '@mui/icons-material';

import theme from './theme';
import { Dashboard } from './components/Dashboard';
import { Reports } from './components/Reports';
import type { Machine, Engineer } from './types';
import * as api from './utils/api';

const drawerWidth = 260;

interface Toast {
  message: string;
  type: 'success' | 'error';
}

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'reports'>('dashboard');
  const [machines, setMachines] = useState<Machine[]>([]);
  const [engineers, setEngineers] = useState<Engineer[]>([]);
  
  // Notification Toast State
  const [toast, setToast] = useState<Toast | null>(null);
  
  // Mobile drawer state
  const [mobileOpen, setMobileOpen] = useState(false);
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const fetchLookups = async () => {
    try {
      const macs = await api.getMachines();
      const engs = await api.getEngineers();
      setMachines(macs);
      setEngineers(engs);
    } catch (err: any) {
      triggerNotification(err.message || 'Failed to fetch lookup data', 'error');
    }
  };

  useEffect(() => {
    fetchLookups();
  }, []);

  const triggerNotification = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  const handleCloseToast = (_?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') return;
    setToast(null);
  };

  // Sidebar contents
  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 3, px: 1 }}>
        <ShieldIcon sx={{ fontSize: 28, color: 'primary.main' }} />
        <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: 'Outfit, sans-serif', letterSpacing: '-0.025em' }}>
          Spectent <Box component="span" sx={{ color: 'primary.main' }}>WO</Box>
        </Typography>
      </Box>

      <List sx={{ mt: 2 }}>
        <ListItemButton
          selected={activeTab === 'dashboard'}
          onClick={() => {
            setActiveTab('dashboard');
            if (isMobile) setMobileOpen(false);
          }}
          sx={{
            borderRadius: 2,
            mb: 1,
            py: 1.25,
            color: activeTab === 'dashboard' ? 'text.primary' : 'text.secondary',
            backgroundColor: activeTab === 'dashboard' ? 'rgba(0, 154, 224, 0.08)' : 'transparent',
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 154, 224, 0.08)',
              '&:hover': {
                backgroundColor: 'rgba(0, 154, 224, 0.12)',
              }
            }
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: activeTab === 'dashboard' ? 'primary.main' : 'text.secondary' }}>
            <DashboardIcon />
          </ListItemIcon>
          <ListItemText primary={<Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>Dashboard</Typography>} />
        </ListItemButton>

        <ListItemButton
          selected={activeTab === 'reports'}
          onClick={() => {
            setActiveTab('reports');
            if (isMobile) setMobileOpen(false);
          }}
          sx={{
            borderRadius: 2,
            mb: 1,
            py: 1.25,
            color: activeTab === 'reports' ? 'text.primary' : 'text.secondary',
            backgroundColor: activeTab === 'reports' ? 'rgba(0, 154, 224, 0.08)' : 'transparent',
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 154, 224, 0.08)',
              '&:hover': {
                backgroundColor: 'rgba(0, 154, 224, 0.12)',
              }
            }
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: activeTab === 'reports' ? 'primary.main' : 'text.secondary' }}>
            <BarChartIcon />
          </ListItemIcon>
          <ListItemText primary={<Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>Analytics Reports</Typography>} />
        </ListItemButton>
      </List>

      <Box sx={{ mt: 'auto', p: 2, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
          🏢 Hisar, Haryana
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled', mt: 0.5, display: 'block' }}>
          Inspection Made Seamless
        </Typography>
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
        
        {/* Responsive Drawer Header for Mobile */}
        {isMobile && (
          <AppBar position="fixed" sx={{ width: '100%', zIndex: muiTheme.zIndex.drawer + 1, backgroundColor: 'rgba(11, 15, 25, 0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <Toolbar>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" noWrap component="div" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
                Spectent Work Orders
              </Typography>
            </Toolbar>
          </AppBar>
        )}

        {/* Sidebar Drawers */}
        <Box
          component="nav"
          sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
          aria-label="navigation panels"
        >
          {/* Temporary Mobile Drawer */}
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }} // Better open performance on mobile.
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, backgroundColor: 'background.paper', borderRight: '1px solid rgba(255,255,255,0.05)' },
            }}
          >
            {drawerContent}
          </Drawer>

          {/* Permanent Desktop Sidebar */}
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, backgroundColor: 'background.paper', borderRight: '1px solid rgba(255,255,255,0.05)' },
            }}
            open
          >
            {drawerContent}
          </Drawer>
        </Box>

        {/* Main Panel Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3, md: 4 },
            width: { md: `calc(100% - ${drawerWidth}px)` },
            mt: { xs: 8, md: 0 },
            maxWidth: 1400,
            mx: 'auto'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 800, fontFamily: 'Outfit, sans-serif', mb: 0.5 }}>
                {activeTab === 'dashboard' ? 'Work Order Dashboard' : 'Analytics & Reporting'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {activeTab === 'dashboard' 
                  ? 'Create, query, update and monitor maintenance work orders' 
                  : 'Aggregate dashboard metrics, workloads, and system average speed'}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, backgroundColor: 'rgba(255,255,255,0.02)', py: 0.75, px: 1.5, borderRadius: 2, border: '1px solid rgba(255,255,255,0.05)' }}>
              <CircleIcon sx={{ fontSize: 10, color: 'success.main' }} />
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                System Live
              </Typography>
            </Box>
          </Box>

          {activeTab === 'dashboard' ? (
            <Dashboard 
              machines={machines} 
              engineers={engineers} 
              triggerNotification={triggerNotification} 
            />
          ) : (
            <Reports triggerNotification={triggerNotification} />
          )}
        </Box>

        {/* MUI Centralized Toast Snackbar */}
        <Snackbar
          open={!!toast}
          autoHideDuration={4000}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          {toast ? (
            <Alert 
              onClose={handleCloseToast} 
              severity={toast.type} 
              variant="filled" 
              sx={{ width: '100%', borderRadius: 2, fontWeight: 500 }}
            >
              {toast.message}
            </Alert>
          ) : undefined}
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

export default App;
