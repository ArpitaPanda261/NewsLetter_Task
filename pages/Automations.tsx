import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  TextField,
  MenuItem,
  Button,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { api } from '@/services/api';
import { NewsletterList } from '../types';

type AutomationRule = {
  id: string;
  name: string;
  trigger: string;
  listId: string;
  templateId: string;
  delayMinutes: number;
  enabled: boolean;
};

const STORAGE_KEY = 'newsletter_automations';

const Automations: React.FC = () => {
  const [lists, setLists] = useState<NewsletterList[]>([]);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [form, setForm] = useState<AutomationRule>({
    id: '',
    name: '',
    trigger: 'subscriber_created',
    listId: '',
    templateId: '',
    delayMinutes: 0,
    enabled: true,
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setRules(JSON.parse(saved));
    }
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

  const saveRule = () => {
    const next = form.id
      ? rules.map((rule) => (rule.id === form.id ? form : rule))
      : [...rules, { ...form, id: crypto.randomUUID() }];
    setRules(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setForm({
      id: '',
      name: '',
      trigger: 'subscriber_created',
      listId: '',
      templateId: '',
      delayMinutes: 0,
      enabled: true,
    });
  };

  const toggleRule = (id: string) => {
    const next = rules.map((rule) => (rule.id === id ? { ...rule, enabled: !rule.enabled } : rule));
    setRules(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
          Workflow Automations
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Configure automated triggers to engage subscribers at the perfect moment.
        </Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField label="Rule Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField select label="Trigger" value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })}>
            <MenuItem value="subscriber_created">Subscriber Added</MenuItem>
            <MenuItem value="campaign_sent">Campaign Sent</MenuItem>
            <MenuItem value="rss_published">RSS Entry Published</MenuItem>
          </TextField>
          <TextField select label="List" value={form.listId} onChange={(e) => setForm({ ...form, listId: e.target.value })}>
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
            helperText="Use template IDs from Template Editor"
          />
          <TextField
            type="number"
            label="Delay (minutes)"
            value={form.delayMinutes}
            onChange={(e) => setForm({ ...form, delayMinutes: Number(e.target.value) })}
          />
          <Button variant="contained" onClick={saveRule}>
            Save Automation
          </Button>
        </Stack>
      </Paper>

      <Stack spacing={1.5}>
        {rules.map((rule) => (
          <Paper key={rule.id} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography fontWeight={700}>{rule.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Trigger: {rule.trigger} · Delay: {rule.delayMinutes}m
                </Typography>
              </Box>
              <FormControlLabel control={<Switch checked={rule.enabled} onChange={() => toggleRule(rule.id)} />} label="Enabled" />
            </Box>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
};

export default Automations;
