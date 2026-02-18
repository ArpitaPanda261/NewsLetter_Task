import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  Chip,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import { api } from '@/services/api';
import { ClickStat } from '../types';

const StatCard = ({ title, value }: { title: string; value: number }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Typography variant="body2" color="text.secondary" mb={1}>
        {title}
      </Typography>
      <Typography variant="h5" fontWeight={700}>
        {value}
      </Typography>
    </CardContent>
  </Card>
);

const Analytics: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ClickStat[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.analytics.getStats();
        setStats(res || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Group by link
  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { link: string; total: number; campaigns: Set<string> }
    >();

    for (const item of stats) {
      const existing = map.get(item.link) || {
        link: item.link,
        total: 0,
        campaigns: new Set<string>(),
      };

      existing.total += item.clickCount || 0;

      if (item.campaign?.id) {
        existing.campaigns.add(item.campaign.id);
      }

      map.set(item.link, existing);
    }

    return [...map.values()].sort((a, b) => b.total - a.total);
  }, [stats]);

  // Summary stats
  const totalClicks = grouped.reduce((sum, item) => sum + item.total, 0);
  const totalLinks = grouped.length;
  const totalCampaigns = new Set(
    stats.map((s) => s.campaign?.id).filter(Boolean)
  ).size;

  return (
    <Box>
      {/* Header */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
          Deep Analytics
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Real-time insights into click-through rates and campaign performance.
        </Typography>
      </Box>

      {/* Loading */}
      {loading ? (
        <Box textAlign="center" py={10}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Summary Cards */}
          <Grid container spacing={4} mb={4}>
            <Grid item xs={12} md={4}>
              <StatCard title="Total Clicks" value={totalClicks} />
            </Grid>
            <Grid item xs={12} md={4}>
              <StatCard title="Total Links" value={totalLinks} />
            </Grid>
            <Grid item xs={12} md={4}>
              <StatCard title="Campaigns" value={totalCampaigns} />
            </Grid>
          </Grid>

          {/* Table */}
          {grouped.length === 0 ? (
            <Paper
              sx={{
                p: 6,
                textAlign: 'center',
                bgcolor: 'transparent',
                boxShadow: 'none',
              }}
            >
              <Typography color="text.secondary">
                No click data available yet.
              </Typography>
            </Paper>
          ) : (
            <Paper sx={{ overflow: 'visible' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.50' }}>
                    <TableCell>
                      <Typography fontWeight={600}>Link</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight={600}>Campaigns</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography fontWeight={600}>Clicks</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {grouped.map((item) => (
                    <TableRow
                      key={item.link}
                      hover
                      sx={{
                        '&:hover': {
                          backgroundColor: 'grey.50',
                        },
                      }}
                    >
                      <TableCell sx={{ maxWidth: 450 }}>
                        <Typography
                          variant="body2"
                          noWrap
                          title={item.link}
                          sx={{ fontWeight: 500 }}
                        >
                          {item.link}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={`${item.campaigns.size} campaigns`}
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Typography fontWeight={700}>
                          {item.total}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
};

export default Analytics;
