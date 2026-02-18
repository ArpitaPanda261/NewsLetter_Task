import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  MenuItem,
  Divider,
} from '@mui/material';
import { api } from '../services/api';
import { NewsletterList } from '../types';

type Template = {
  id: string;
  name: string;
  listId: string;
  subject: string;
  html: string;
};

const STORAGE_KEY = 'newsletter_templates';

const TemplateEditor: React.FC = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [lists, setLists] = useState<NewsletterList[]>([]);
  const [activeId, setActiveId] = useState('');
  const [form, setForm] = useState<Template>({
    id: '',
    name: '',
    listId: '',
    subject: '',
    html: '<h1>Hello {{firstName}}</h1><p>Your update is here.</p>',
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: Template[] = JSON.parse(saved);
      setTemplates(parsed);
      if (parsed.length) {
        setActiveId(parsed[0].id);
        setForm(parsed[0]);
      }
    }
  }, []);

  useEffect(() => {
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

  const mergeKeys = useMemo(() => {
    const targetList = lists.find((list) => list.id === form.listId);
    return Object.keys(targetList?.customFields || {});
  }, [lists, form.listId]);

  const saveTemplate = () => {
    const next = form.id
      ? templates.map((template) => (template.id === form.id ? form : template))
      : [...templates, { ...form, id: crypto.randomUUID() }];
    setTemplates(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (!form.id) {
      const newest = next[next.length - 1];
      setActiveId(newest.id);
      setForm(newest);
    }
  };

  const newTemplate = () => {
    setActiveId('');
    setForm({
      id: '',
      name: '',
      listId: lists[0]?.id || '',
      subject: '',
      html: '<h1>Hello {{firstName}}</h1><p>Your update is here.</p>',
    });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6" fontWeight={700}>
          Template Editor
        </Typography>
        <Button variant="outlined" onClick={newTemplate}>
          New Template
        </Button>
      </Box>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Paper sx={{ p: 2, minWidth: 260, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Saved Templates
          </Typography>
          <Stack spacing={1}>
            {templates.map((template) => (
              <Button
                key={template.id}
                variant={activeId === template.id ? 'contained' : 'text'}
                onClick={() => {
                  setActiveId(template.id);
                  setForm(template);
                }}
                sx={{ justifyContent: 'flex-start' }}
              >
                {template.name || 'Untitled'}
              </Button>
            ))}
          </Stack>
        </Paper>

        <Paper sx={{ p: 3, flex: 1, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
          <Stack spacing={2}>
            <TextField label="Template Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField select label="List" value={form.listId} onChange={(e) => setForm({ ...form, listId: e.target.value })}>
              {lists.map((list) => (
                <MenuItem key={list.id} value={list.id}>
                  {list.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <TextField
              multiline
              rows={12}
              label="HTML"
              value={form.html}
              onChange={(e) => setForm({ ...form, html: e.target.value })}
            />
            <Typography variant="caption" color="text.secondary">
              Merge tags: {mergeKeys.length ? mergeKeys.map((key) => `{{${key}}}`).join(', ') : 'No custom fields in selected list'}
            </Typography>
            <Button variant="contained" onClick={saveTemplate}>
              Save Template
            </Button>
          </Stack>
        </Paper>

        <Paper sx={{ p: 3, flex: 1, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
          <Typography variant="subtitle2">Preview</Typography>
          <Divider sx={{ my: 1.5 }} />
          <Box
            sx={{ '& h1, & p': { m: 0, mb: 1 } }}
            dangerouslySetInnerHTML={{ __html: form.html.replaceAll('{{firstName}}', 'Jane') }}
          />
        </Paper>
      </Stack>
    </Box>
  );
};

export default TemplateEditor;
