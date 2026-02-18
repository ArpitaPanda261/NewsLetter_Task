import React, { useState, useEffect, useMemo, useContext } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Link,
  Alert,
  Stack,
  Fade
} from '@mui/material';
import { Mail, LogIn, UserPlus } from 'lucide-react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Subscribers from './pages/Subscribers';
import Campaigns from './pages/Campaigns';
import Lists from './pages/Lists';
import Analytics from './pages/Analytics';
import Segmentation from './pages/Segmentation';
import TemplateEditor from './pages/TemplateEditor';
import RssCampaigns from './pages/RssCampaigns';
import Automations from './pages/Automations';
import Providers from './pages/Providers';
import Settings from './pages/Settings';
import { api } from './services/api';
import { UserContext, UserProvider } from './UserContext';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const userContext = useContext(UserContext);
  const user = userContext.user;
  const [isLogin, setIsLogin] = useState(true);
  const [authError, setAuthError] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');

  const theme = useMemo(() => createTheme({
    palette: {
      primary: { main: '#7C3AED', dark: '#6D28D9', light: '#A78BFA' }, // Violet
      secondary: { main: '#10B981', dark: '#059669', light: '#34D399' }, // Emerald
      background: { default: '#F8FAFC', paper: '#FFFFFF' },
      text: { primary: '#1E293B', secondary: '#64748B' },
      divider: '#E2E8F0',
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h5: { fontWeight: 700, letterSpacing: '-0.025em' },
      h6: { fontWeight: 600, letterSpacing: '-0.025em' },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 16 },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            padding: '10px 24px',
            borderRadius: '9999px', // Pill shape
            boxShadow: 'none',
            '&:hover': { boxShadow: '0 4px 12px rgba(124, 58, 237, 0.15)' }
          },
          contained: {
            background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
            '&:hover': { background: 'linear-gradient(135deg, #6D28D9 0%, #5B21B6 100%)' }
          },
          outlined: {
            borderWidth: '1.5px',
            '&:hover': { borderWidth: '1.5px' }
          }
        }
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
          },
          elevation1: {
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
          }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            border: '1px solid #E2E8F0',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
          }
        }
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#ffffff',
              borderRadius: 12,
              '& fieldset': { borderColor: '#E2E8F0' },
              '&:hover fieldset': { borderColor: '#CBD5E1' },
              '&.Mui-focused fieldset': { borderColor: '#7C3AED', borderWidth: '1.5px' }
            }
          }
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid #E2E8F0',
            color: '#1E293B',
            boxShadow: 'none'
          }
        }
      }
    }
  }), []);

  // initial load handled by UserProvider

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res: any = await api.auth.login({ email, password });

      // Extract token from common fields
      const token = res?.token || res?.accessToken || res?.access_token || null;
      const userData = res?.user ? res.user : res;

      userContext.setUserAndToken(userData, token);
    } catch (err: any) {
      setAuthError(err.message || 'Login failed');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await api.auth.register({
        email,
        password,
        fullName,
        role: 'user',
        organizationName: organizationName
      });

      setIsLogin(true);
      alert("Registration successful! Please log in.");
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed');
    }
  };

  const handleLogout = () => {
    userContext.logout();
  };

  if (!user) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <Box sx={{ minHeight: "100vh", display: "flex" }}>
          {/* Left Branding Panel */}
          <Box
            sx={{
              flex: 1,
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              background: "linear-gradient(135deg, #4C1D95 0%, #7C3AED 100%)",
              color: "white",
              p: 6,
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle at 10% 10%, rgba(255, 255, 255, 0.1) 0%, transparent 20%)',
                pointerEvents: 'none'
              }
            }}
          >
            <Box sx={{
              p: 2,
              bgcolor: 'rgba(255,255,255,0.15)',
              borderRadius: 4,
              mb: 3,
              backdropFilter: 'blur(10px)'
            }}>
              <Mail size={48} color="#fff" />
            </Box>
            <Typography variant="h3" sx={{ mt: 2, fontWeight: 800, letterSpacing: '-0.02em', textShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
              NewsLetter
            </Typography>
            <Typography sx={{ mt: 2, opacity: 0.9, textAlign: "center", maxWidth: 440, fontSize: '1.25rem', lineHeight: 1.6, fontWeight: 500 }}>
              Unlock the power of intelligent email marketing.
            </Typography>
            <Typography sx={{ mt: 1, opacity: 0.7, textAlign: "center", maxWidth: 400, fontSize: '0.875rem' }}>
              Design specific campaigns, automate workflows, and analyze deep engagement metrics in real-time.
            </Typography>
          </Box>

          {/* Right Auth Panel */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "#f8fafc",
              p: 3,
            }}
          >
            <Container maxWidth="xs">
              <Paper sx={{ p: 4, borderRadius: 3 }}>
                <Typography variant="h5" sx={{ mb: 1 }}>
                  {isLogin ? "Welcome Back" : "Create Account"}
                </Typography>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {isLogin
                    ? "Sign in to continue"
                    : "Register your organization"}
                </Typography>

                {authError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {authError}
                  </Alert>
                )}

                <form onSubmit={isLogin ? handleLogin : handleRegister}>
                  <Stack spacing={2}>
                    {!isLogin && (
                      <>
                        <TextField
                          label="Full Name"
                          fullWidth
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                        />
                        <TextField
                          label="Organization Name"
                          fullWidth
                          value={organizationName}
                          onChange={(e) =>
                            setOrganizationName(e.target.value)
                          }
                          required
                        />
                      </>
                    )}

                    <TextField
                      label="Email"
                      type="email"
                      fullWidth
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />

                    <TextField
                      label="Password"
                      type="password"
                      fullWidth
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />

                    <Button
                      variant="contained"
                      type="submit"
                      fullWidth
                      size="large"
                      sx={{ py: 1.3 }}
                    >
                      {isLogin ? "Sign In" : "Create Account"}
                    </Button>
                  </Stack>
                </form>

                <Typography
                  variant="body2"
                  align="center"
                  sx={{ mt: 3 }}
                >
                  {isLogin
                    ? "Don't have an account?"
                    : "Already have an account?"}{" "}
                  <Link
                    component="button"
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setAuthError("");
                    }}
                    sx={{ fontWeight: 600 }}
                  >
                    {isLogin ? "Sign up" : "Login"}
                  </Link>
                </Typography>
              </Paper>
            </Container>
          </Box>
        </Box>
      </ThemeProvider>
    );
  }


  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Layout
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={handleLogout}
        user={user}
      >
        <Fade in key={activeView} timeout={400}>
          <Box>
            {activeView === 'dashboard' && <Dashboard />}
            {activeView === 'subscribers' && <Subscribers />}
            {activeView === 'campaigns' && <Campaigns />}
            {activeView === 'lists' && <Lists />}
            {activeView === 'analytics' && <Analytics />}
            {activeView === 'segments' && <Segmentation />}
            {activeView === 'templates' && <TemplateEditor />}
            {activeView === 'rss' && <RssCampaigns />}
            {activeView === 'automations' && <Automations />}
            {activeView === 'providers' && <Providers />}
            {activeView === 'settings' && <Settings />}
          </Box>
        </Fade>
      </Layout>
    </ThemeProvider>
  );
};

export default App;
