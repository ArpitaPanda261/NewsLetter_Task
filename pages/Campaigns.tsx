
import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  Typography,
  Button,
  IconButton,
  Chip,
  Paper,
  TextField,
  MenuItem,
  Stack,
  Divider,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Plus,
  Send,
  Eye,
  Trash2,
  Clock,
  ArrowRight,
  Mail,
  ChevronLeft
} from 'lucide-react';
import { api } from '@/services/api';
import { Campaign, NewsletterList } from '../types';

const Campaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [lists, setLists] = useState<NewsletterList[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [sendFilters, setSendFilters] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    subject: '',
    content: '',
    listId: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cRes, lRes] = await Promise.all([
        api.campaigns.list(),
        api.lists.list()
      ]);
      setCampaigns(cRes);
      setLists(lRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.campaigns.create(form);
      setIsCreating(false);
      setForm({ subject: '', content: '', listId: '' });
      fetchData();
    } catch (err) {
      alert("Error creating campaign");
    }
  };

  const openSendDialog = (campaign: Campaign) => {
    const fieldKeys = Object.keys(campaign.list?.customFields || {});
    const nextFilters: Record<string, string> = {};
    for (const key of fieldKeys) nextFilters[key] = '';
    setSelectedCampaign(campaign);
    setSendFilters(nextFilters);
    setSendDialogOpen(true);
  };

  const handleConfirmSend = async () => {
    if (!selectedCampaign) return;
    try {
      setSending(true);
      const filters = Object.fromEntries(
        Object.entries(sendFilters).filter(([, value]) => String(value).trim() !== '')
      );
      const res = await api.campaigns.send(selectedCampaign.id, filters);
      alert(`Sent successfully to ${res.sent} subscribers.`);
      setSendDialogOpen(false);
      setSelectedCampaign(null);
      fetchData();
    } catch (err) {
      alert("Error sending campaign");
    } finally {
      setSending(false);
    }
  };

  if (isCreating) {
    return (
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 1 }}>
          <IconButton onClick={() => setIsCreating(false)}>
            <ChevronLeft size={20} />
          </IconButton>
          <Typography variant="h5" fontWeight={800}>Create New Campaign</Typography>
        </Box>

        <form onSubmit={handleCreate}>
          <Stack spacing={3}>
            <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>Basic Information</Typography>
              <Stack spacing={2.5} sx={{ mt: 2 }}>
                <TextField
                  fullWidth
                  label="Campaign Subject"
                  placeholder="Exciting News Inside!"
                  value={form.subject}
                  onChange={e => setForm({ ...form, subject: e.target.value })}
                  required
                />
                <TextField
                  fullWidth
                  select
                  label="Target List"
                  value={form.listId}
                  onChange={e => setForm({ ...form, listId: e.target.value })}
                  required
                >
                  <MenuItem value="">Select a mailing list</MenuItem>
                  {lists.map(list => (
                    <MenuItem key={list.id} value={list.id}>{list.name}</MenuItem>
                  ))}
                </TextField>
              </Stack>
            </Paper>

            <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                <Typography variant="subtitle1" fontWeight={700}>Email Content (HTML)</Typography>
                <Typography variant="caption" color="primary" fontWeight={700}>Use {"{{firstName}}"} for merge tags</Typography>
              </Box>
              <TextField
                fullWidth
                multiline
                rows={12}
                placeholder="<h1>Hello {{firstName}}!</h1>..."
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                required
                sx={{ '& .MuiInputBase-root': { fontBold: 'monospace' } }}
              />
            </Paper>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                endIcon={<ArrowRight size={18} />}
              >
                Save Campaign
              </Button>
            </Box>
          </Stack>
        </form>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Campaign Management</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Design, schedule, and track your email marketing efforts.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => setIsCreating(true)}>
          New Campaign
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      ) : campaigns.length === 0 ? (
        <Paper sx={{ py: 10, px: 3, textAlign: 'center', bgcolor: 'transparent', boxShadow: 'none' }}>
          <Box sx={{
            display: 'inline-flex',
            p: 3,
            borderRadius: '50%',
            bgcolor: 'primary.light',
            color: 'white',
            mb: 3,
            opacity: 0.2
          }}>
            <Mail size={48} />
          </Box>
          <Typography variant="h5" fontWeight={700} gutterBottom>No campaigns yet</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
            Ready to reach your audience? Create your first campaign to start engaging with your subscribers.
          </Typography>
          <Button variant="contained" size="large" onClick={() => setIsCreating(true)}>Launch First Campaign</Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {campaigns.map((campaign) => (
            <Grid item xs={12} md={6} lg={4} key={campaign.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ p: 2.5, flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Chip label="Draft" size="small" icon={<Clock size={12} />} sx={{ fontWeight: 700, bgcolor: 'blue.50', color: 'blue.700' }} />
                    <IconButton size="small" color="error">
                      <Trash2 size={16} />
                    </IconButton>
                  </Box>
                  <Typography variant="h6" fontWeight={800} sx={{ mb: 0.5 }} noWrap>{campaign.subject}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Created {new Date(campaign.createdAt).toLocaleDateString()}
                  </Typography>

                  <Divider sx={{ my: 2.5 }} />

                  <Stack direction="row" spacing={3}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>Opened</Typography>
                      <Typography variant="body1" fontWeight={800}>{campaign.opened}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase' }}>Tracking</Typography>
                      <Typography variant="body1" fontWeight={800} color="success.main">Active</Typography>
                    </Box>
                  </Stack>
                </Box>
                <Box sx={{ px: 2, py: 1.5, bgcolor: 'rgba(248, 250, 252, 0.5)', borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between' }}>
                  <Button size="small" startIcon={<Eye size={16} />} sx={{ color: 'text.secondary' }}>Preview</Button>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<Send size={16} />}
                    onClick={() => openSendDialog(campaign)}
                  >
                    Send
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={sendDialogOpen}
        onClose={() => {
          if (!sending) {
            setSendDialogOpen(false);
            setSelectedCampaign(null);
          }
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle fontWeight={700}>Send Campaign</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Add optional filters using list custom field keys. Leave blank to send to all subscribers in this campaign list.
          </Typography>

          {Object.keys(sendFilters).length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No custom fields found for this list. This will send to all subscribers.
            </Typography>
          ) : (
            <Stack spacing={2}>
              {Object.keys(sendFilters).map((key) => (
                <TextField
                  key={key}
                  label={key}
                  value={sendFilters[key] ?? ''}
                  onChange={(e) =>
                    setSendFilters((prev) => ({
                      ...prev,
                      [key]: e.target.value,
                    }))
                  }
                  placeholder={`Enter value for ${key}`}
                  fullWidth
                />
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={() => {
              setSendDialogOpen(false);
              setSelectedCampaign(null);
            }}
            disabled={sending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmSend}
            variant="contained"
            disabled={sending}
          >
            {sending ? 'Sending...' : 'Send Now'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Campaigns;
