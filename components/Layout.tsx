
import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  useMediaQuery,
  useTheme,
  Avatar,
  Paper
} from '@mui/material';
import {
  LayoutDashboard,
  Users,
  ListTodo,
  Mail,
  BarChart3,
  Settings,
  LogOut,
  Menu as MenuIcon,
  ChevronRight,
  Filter,
  FileEdit,
  Rss,
  Bot,
  SendHorizontal
} from 'lucide-react';

const drawerWidth = 260;

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  user: any;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange, onLogout, user }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'subscribers', label: 'Subscribers', icon: Users },
    { id: 'lists', label: 'Lists', icon: ListTodo },
    { id: 'segments', label: 'Segmentation', icon: Filter },
    { id: 'templates', label: 'Templates', icon: FileEdit },
    { id: 'rss', label: 'RSS Campaigns', icon: Rss },
    { id: 'automations', label: 'Automations', icon: Bot },
    { id: 'campaigns', label: 'Campaigns', icon: Mail },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'providers', label: 'SMTP Providers', icon: SendHorizontal },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const drawerContent = (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      bgcolor: '#0F172A', // Dark Slate
      color: '#F8FAFC'
    }}>
      <Box sx={{ p: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{
          p: 1,
          borderRadius: 2,
          background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)', // Violet Gradient
          color: 'white',
          display: 'flex',
          boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
        }}>
          <Mail size={24} />
        </Box>
        <Typography variant="h6" color="white" fontWeight={700} sx={{ letterSpacing: '-0.02em', fontSize: '1.25rem' }}>
          NewsLetter
        </Typography>
      </Box>

      <Box sx={{ px: 3, mb: 2 }}>
        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Menu
        </Typography>
      </Box>

      <List sx={{ flexGrow: 1, px: 2 }}>
        {navItems.map((item) => (
          <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              selected={activeView === item.id}
              onClick={() => {
                onViewChange(item.id);
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                borderRadius: '12px',
                transition: 'all 0.2s ease',
                '&.Mui-selected': {
                  background: 'linear-gradient(90deg, rgba(124, 58, 237, 0.15) 0%, rgba(124, 58, 237, 0) 100%)',
                  borderLeft: '4px solid #7C3AED',
                  color: '#A78BFA',
                  '& .MuiListItemIcon-root': { color: '#A78BFA' },
                  '&:hover': { background: 'linear-gradient(90deg, rgba(124, 58, 237, 0.2) 0%, rgba(124, 58, 237, 0.05) 100%)' }
                },
                '&:not(.Mui-selected)': {
                  color: '#94A3B8',
                  borderLeft: '4px solid transparent',
                  '&:hover': { color: '#F1F5F9', bgcolor: 'rgba(255,255,255,0.03)' },
                  '& .MuiListItemIcon-root': { color: '#64748B' }
                },
                py: 1.5,
                pl: 2
              }}
            >
              <ListItemIcon sx={{ minWidth: 42, color: 'inherit', transition: 'color 0.2s' }}>
                <item.icon size={22} />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontWeight: activeView === item.id ? 600 : 500,
                  variant: 'body2',
                  fontSize: '0.95rem'
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Box sx={{ p: 2, mt: 'auto', borderTop: '1px solid rgba(148, 163, 184, 0.1)' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            p: 1.5,
            borderRadius: 3
          }}
        >
          <Avatar sx={{ width: 40, height: 40, bgcolor: 'rgba(124, 58, 237, 0.2)', color: '#A78BFA', fontSize: 16, fontWeight: 700 }}>
            {user?.email?.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" sx={{ color: '#F1F5F9', fontWeight: 600 }} noWrap>
              {user?.email?.split('@')[0]}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }} noWrap>
              {user?.email}
            </Typography>
          </Box>
          <IconButton
            onClick={onLogout}
            size="small"
            sx={{
              color: '#94A3B8',
              '&:hover': { color: '#EF4444', bgcolor: 'rgba(239, 68, 68, 0.1)' }
            }}
          >
            <LogOut size={18} />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: 'rgba(248, 250, 252, 0.8)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon size={24} />
          </IconButton>
          <Typography variant="h5" sx={{ flexGrow: 1, textTransform: 'capitalize', fontWeight: 800, letterSpacing: '-0.025em', color: '#1E293B' }}>
            {activeView}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: 'none', bgcolor: '#0F172A' },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              borderRight: '1px solid',
              borderColor: 'rgba(0,0,0,0.05)',
              bgcolor: '#0F172A'
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, pt: { xs: 10, md: 12 } }}>
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
