import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  TextField,
  MenuItem,
  Button,
  Chip,
} from '@mui/material';
import { api } from '../services/api';
import { NewsletterList } from '../types';

type RssConfig = {
  id: string;
  name: string;
  feedUrl: string;
  listId: string;
  templateId: string;
  interval: 'hourly' | 'daily';
  active: boolean;
};

const STORAGE_KEY = 'newsletter_rss_campaigns';

const RssCampaigns: React.FC = () => {
  const [lists, setLists] = useState<NewsletterList[]>([]);
  const [configs, setConfigs] = useState<RssConfig[]>([]);
  const [form, setForm] = useState<RssConfig>({
    id: '',
    name: '',
    feedUrl: '',
    listId: '',
    templateId: '',
    interval: 'daily',
    active: true,
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setConfigs(JSON.parse(saved));
    const loadLists = async () => {
      try {
        const res = await api.lists.list();
        setLists(res || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadLists();
  }, []);

  const saveConfig = () => {
    const next = form.id
      ? configs.map((config) => (config.id === form.id ? form : config))
      : [...configs, { ...form, id: crypto.randomUUID() }];
    setConfigs(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setForm({
      id: '',
      name: '',
      feedUrl: '',
      listId: '',
      templateId: '',
      interval: 'daily',
      active: true,
    });
  };

  return (
    <Box>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
        RSS Campaigns
      </Typography>

      <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none', mb: 3 }}>
        <Stack spacing={2}>
          <TextField label="Campaign Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="RSS Feed URL" value={form.feedUrl} onChange={(e) => setForm({ ...form, feedUrl: e.target.value })} />
          <TextField select label="Target List" value={form.listId} onChange={(e) => setForm({ ...form, listId: e.target.value })}>
            {lists.map((list) => (
              <MenuItem key={list.id} value={list.id}>
                {list.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Template ID"
            value={form.templateId}
            onChange={(e) => setForm({ ...form, templateId: e.target.value })}
            helperText="Use a template from Template Editor."
          />
          <TextField select label="Check Interval" value={form.interval} onChange={(e) => setForm({ ...form, interval: e.target.value as 'hourly' | 'daily' })}>
            <MenuItem value="hourly">Hourly</MenuItem>
            <MenuItem value="daily">Daily</MenuItem>
          </TextField>
          <Button variant="contained" onClick={saveConfig}>
            Save RSS Campaign
          </Button>
        </Stack>
      </Paper>

      <Stack spacing={1.5}>
        {configs.map((config) => (
          <Paper key={config.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography fontWeight={700}>{config.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {config.feedUrl}
                </Typography>
              </Box>
              <Chip color={config.active ? 'success' : 'default'} size="small" label={config.active ? `Active • ${config.interval}` : 'Paused'} />
            </Box>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
};

export default RssCampaigns;
