import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  TextField,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
} from '@mui/material';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { NewsletterList, Subscriber } from '../types';

type Rule = { key: string; value: string };

const Segmentation: React.FC = () => {
  const [lists, setLists] = useState<NewsletterList[]>([]);
  const [listId, setListId] = useState('');
  const [rules, setRules] = useState<Rule[]>([{ key: '', value: '' }]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ total: number; data: Subscriber[] } | null>(null);

  useEffect(() => {
    const loadLists = async () => {
      try {
        const res = await api.lists.list();
        setLists(res || []);
        if (res?.length) setListId(res[0].id);
      } catch (err) {
        console.error(err);
      }
    };
    loadLists();
  }, []);

  const selectedList = lists.find((list) => list.id === listId);
  const fieldKeys = Object.keys(selectedList?.customFields || {});

  const runSegmentation = async () => {
    if (!listId) return;
    try {
      setLoading(true);
      const filters = Object.fromEntries(
        rules
          .filter((rule) => rule.key.trim() && rule.value.trim())
          .map((rule) => [rule.key.trim(), rule.value.trim()]),
      );
      const res = await api.lists.segment(listId, filters);
      setResult(res);
    } catch (err) {
      alert('Failed to run segmentation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
        Segmentation
      </Typography>

      <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none', mb: 3 }}>
        <Stack spacing={2}>
          <TextField select label="List" value={listId} onChange={(e) => setListId(e.target.value)}>
            {lists.map((list) => (
              <MenuItem key={list.id} value={list.id}>
                {list.name}
              </MenuItem>
            ))}
          </TextField>

          {rules.map((rule, index) => (
            <Stack key={index} direction={{ xs: 'column', md: 'row' }} spacing={1}>
              <TextField
                select
                label="Field"
                value={rule.key}
                onChange={(e) => {
                  const next = [...rules];
                  next[index].key = e.target.value;
                  setRules(next);
                }}
                sx={{ minWidth: 220 }}
              >
                {fieldKeys.map((key) => (
                  <MenuItem key={key} value={key}>
                    {key}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Value"
                value={rule.value}
                onChange={(e) => {
                  const next = [...rules];
                  next[index].value = e.target.value;
                  setRules(next);
                }}
                fullWidth
              />
              <Button color="error" onClick={() => setRules(rules.filter((_, i) => i !== index))}>
                <Trash2 size={16} />
              </Button>
            </Stack>
          ))}

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" startIcon={<Plus size={16} />} onClick={() => setRules([...rules, { key: '', value: '' }])}>
              Add Rule
            </Button>
            <Button variant="contained" onClick={runSegmentation}>
              Run Segment
            </Button>
          </Box>
        </Stack>
      </Paper>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : result ? (
        <Paper sx={{ border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Matched subscribers: <strong>{result.total}</strong>
            </Typography>
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Email</TableCell>
                <TableCell>Custom Fields</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {result.data.map((subscriber) => (
                <TableRow key={subscriber.id}>
                  <TableCell>{subscriber.email}</TableCell>
                  <TableCell>{JSON.stringify(subscriber.customFields || {})}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ) : null}
    </Box>
  );
};

export default Segmentation;
