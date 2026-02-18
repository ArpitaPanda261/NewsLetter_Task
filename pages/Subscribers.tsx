
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TextField,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  Upload,
  Plus,
  ShieldCheck,
  Mail
} from 'lucide-react';
import { api } from '../services/api';
import { Subscriber } from '../types';

const Subscribers: React.FC = () => {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newFields, setNewFields] = useState<{ key: string; value: string }[]>([]);
  const [newGpgKey, setNewGpgKey] = useState('');
  const [lists, setLists] = useState<{ id: string; name: string }[]>([]);
  const [page, setPage] = useState(1);
  const limit = 25;

  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const data = await api.subscribers.list(page, limit);
      setSubscribers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, [page]);

  useEffect(() => {
    const fetchLists = async () => {
      try {
        const listData = await api.lists.list();
        setLists(listData.map((list) => ({ id: list.id, name: list.name })));
        // keep lists for import default selection
      } catch (err) {
        console.error(err);
      }
    };
    fetchLists();
  }, []);

  const handleAddSubscriber = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let parsedCustomFields: Record<string, string> | undefined;
      if (newFields.length > 0) {
        parsedCustomFields = Object.fromEntries(newFields.map((f) => [f.key, f.value]));
      }
      await api.subscribers.create(newEmail, parsedCustomFields, newGpgKey || undefined);
      setNewEmail('');
      setNewFields([]);
      setNewGpgKey('');
      setShowAddModal(false);
      fetchSubscribers();
    } catch (err) {
      alert("Error adding subscriber.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (lists.length === 0) {
        alert("Please create a list first before importing CSV.");
        return;
      }
      const targetListId = lists[0].id;
      const res = await api.lists.importCsv(targetListId, file);
      alert(`Imported: ${res.newlyAdded} new, ${res.alreadyExisted} existed.`);
      fetchSubscribers();
      setShowImportModal(false);
    } catch (err) {
      alert("Error importing CSV");
    }
  };

  const filteredSubscribers = subscribers;

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <Box />
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<Upload size={18} />}
            onClick={() => setShowImportModal(true)}
          >
            Import CSV
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={() => setShowAddModal(true)}
          >
            Add Subscriber
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Page {page} · Showing up to {limit} subscribers
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button size="small" variant="outlined" onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper} sx={{ border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Subscriber</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Custom Fields</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Added</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                  <CircularProgress size={32} />
                </TableCell>
              </TableRow>
            ) : filteredSubscribers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                  <Typography variant="body2" color="text.secondary">No subscribers found</Typography>
                </TableCell>
              </TableRow>
            ) : filteredSubscribers.map((sub) => (
              <TableRow key={sub.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.light', fontSize: 14 }}>
                      {sub.email.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{sub.email}</Typography>
                      {sub.gpgPublicKey && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'success.main', mt: 0.2 }}>
                          <ShieldCheck size={12} />
                          <Typography variant="caption" fontWeight={700}>ENCRYPTED</Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {sub.customFields ? Object.entries(sub.customFields).map(([k, v]) => (
                      <Chip key={k} label={`${k}: ${v}`} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />
                    )) : <Typography variant="caption" color="text.secondary">-</Typography>}
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label="Active" size="small" color="success" sx={{ fontWeight: 700 }} />
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" color="text.secondary">
                    {new Date(sub.createdAt).toLocaleDateString()}
                  </Typography>
                </TableCell>

              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Manual Add Dialog */}
      <Dialog open={showAddModal} onClose={() => setShowAddModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>Add New Subscriber</DialogTitle>
        <form onSubmit={handleAddSubscriber}>
          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Email Address"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
              margin="dense"
            />
            <Box sx={{ my: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Custom Fields</Typography>
              {newFields.map((f, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <TextField placeholder="key" value={f.key} onChange={(e) => { const next = [...newFields]; next[i] = { ...next[i], key: e.target.value }; setNewFields(next); }} sx={{ flex: 1 }} />
                  <TextField placeholder="value" value={f.value} onChange={(e) => { const next = [...newFields]; next[i] = { ...next[i], value: e.target.value }; setNewFields(next); }} sx={{ flex: 1 }} />
                  <Button color="error" onClick={() => setNewFields(newFields.filter((_, idx) => idx !== i))}>Remove</Button>
                </Box>
              ))}
              <Button variant="outlined" onClick={() => setNewFields([...newFields, { key: '', value: '' }])} startIcon={<Plus size={14} />}>Add Field</Button>
            </Box>
            <TextField
              fullWidth
              margin="dense"
              label="GPG Public Key (Optional)"
              value={newGpgKey}
              onChange={(e) => setNewGpgKey(e.target.value)}
              multiline
              rows={4}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Add Subscriber</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Import CSV Dialog */}
      <Dialog open={showImportModal} onClose={() => setShowImportModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>Import via CSV</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Upload a .csv file containing subscriber details. Headers: email, firstName, country.
          </Typography>
          {/* Target list selection removed; import will use first available list */}
          <Box
            component="label"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              p: 4,
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: 3,
              cursor: 'pointer',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(79, 70, 229, 0.04)' }
            }}
          >
            <input type="file" accept=".csv" onChange={handleFileUpload} hidden />
            <Avatar sx={{ bgcolor: 'grey.100', color: 'grey.400', mb: 1.5 }}>
              <Upload size={24} />
            </Avatar>
            <Typography variant="body2" fontWeight={700} color="primary">Click to upload file</Typography>
            <Typography variant="caption" color="text.secondary">Maximum size 10MB</Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setShowImportModal(false)} fullWidth>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Subscribers;
