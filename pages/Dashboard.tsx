
import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  Typography,
  CircularProgress,
  Stack,
  useTheme
} from '@mui/material';
import { Users, Send, MousePointer2, TrendingUp } from 'lucide-react';
import { api } from '@/services/api';

const Dashboard: React.FC = () => {
  const theme = useTheme();
  const [stats, setStats] = useState({
    subscribers: 0,
    campaigns: 0,
    clicks: 0,
    openRate: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subs, camps, clickStats] = await Promise.all([
          api.subscribers.list(1, 1),
          api.campaigns.list(),
          api.analytics.getStats()
        ]);
        const totalClicks = clickStats.reduce((sum, item) => sum + item.clickCount, 0);
        setStats({
          subscribers: subs.length || 0,
          campaigns: camps.length || 0,
          clicks: totalClicks,
          openRate: 12.5
        });
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Box sx={{ textAlign: 'center', py: 8 }}><CircularProgress color="primary" /></Box>;

  const statItems = [
    { label: 'Subscribers', value: stats.subscribers.toLocaleString(), icon: Users, color: '#6366f1' },
    { label: 'Campaigns', value: stats.campaigns.toLocaleString(), icon: Send, color: '#10b981' },
    { label: 'Total Clicks', value: stats.clicks.toLocaleString(), icon: MousePointer2, color: '#f59e0b' },
    { label: 'Open Rate', value: `${stats.openRate}%`, icon: TrendingUp, color: '#a855f7' },
  ];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} color="text.primary" gutterBottom sx={{ letterSpacing: '-0.02em' }}>
          Executive Overview
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600 }}>
          Welcome back. Here is the high-level performance summary of your recent newsletter campaigns and subscriber growth.
        </Typography>
      </Box>

      {/* Changed Grid2 to Grid and used item/breakpoint props for compatibility */}
      <Grid container spacing={4}>
        {statItems.map((item, idx) => (
          <Grid key={idx} item xs={12} sm={6} lg={3}>
            <Card sx={{
              p: 3,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
              }
            }}>
              <Stack direction="row" spacing={2.5} alignItems="center">
                <Box sx={{
                  p: 2,
                  bgcolor: `${item.color}15`, // More subtle alpha
                  color: item.color,
                  borderRadius: '16px',
                  display: 'flex',
                  boxShadow: `0 4px 12px ${item.color}20`
                }}>
                  <item.icon size={28} strokeWidth={2} />
                </Box>
                <Box>
                  <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: '0.1em' }}>
                    {item.label}
                  </Typography>
                  <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5, letterSpacing: '-0.02em', color: '#0F172A' }}>
                    {item.value}
                  </Typography>
                </Box>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Activity Log removed per UI changes */}
    </Box>
  );
};

export default Dashboard;
