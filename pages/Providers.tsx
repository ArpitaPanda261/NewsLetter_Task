import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Stack,
  Button,
  Alert,
} from '@mui/material';

type ProviderType = 'ses' | 'sendgrid' | 'mailgun' | 'sparkpost' | 'custom';

type SmtpConfig = {
  provider: ProviderType;
  host: string;
  port: number;
  username: string;
  password: string;
  secure: boolean;
  fromEmail: string;
};

const STORAGE_KEY = 'newsletter_smtp';

const presets: Record<ProviderType, { host: string; port: number; secure: boolean }> = {
  ses: { host: 'email-smtp.us-east-1.amazonaws.com', port: 587, secure: false },
  sendgrid: { host: 'smtp.sendgrid.net', port: 587, secure: false },
  mailgun: { host: 'smtp.mailgun.org', port: 587, secure: false },
  sparkpost: { host: 'smtp.sparkpostmail.com', port: 587, secure: false },
  custom: { host: '', port: 587, secure: false },
};

const Providers: React.FC = () => {
  const [form, setForm] = useState<SmtpConfig>({
    provider: 'ses',
    ...presets.ses,
    username: '',
    password: '',
    fromEmail: '',
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setForm(JSON.parse(saved));
  }, []);

  const changeProvider = (provider: ProviderType) => {
    setForm((prev) => ({
      ...prev,
      provider,
      host: presets[provider].host,
      port: presets[provider].port,
      secure: presets[provider].secure,
    }));
  };

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    alert('SMTP provider settings saved');
  };

  return (
    <Box>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
        Sending Provider (SMTP)
      </Typography>

      <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <Stack spacing={2}>
          <TextField
            select
            label="Provider"
            value={form.provider}
            onChange={(e) => changeProvider(e.target.value as ProviderType)}
          >
            <MenuItem value="ses">AWS SES</MenuItem>
            <MenuItem value="sendgrid">SendGrid</MenuItem>
            <MenuItem value="mailgun">Mailgun</MenuItem>
            <MenuItem value="sparkpost">SparkPost</MenuItem>
            <MenuItem value="custom">Custom SMTP</MenuItem>
          </TextField>
          <TextField label="Host" value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} />
          <TextField type="number" label="Port" value={form.port} onChange={(e) => setForm({ ...form, port: Number(e.target.value) })} />
          <TextField label="SMTP Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <TextField
            label="SMTP Password / API Key"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <TextField label="From Email" value={form.fromEmail} onChange={(e) => setForm({ ...form, fromEmail: e.target.value })} />
          <Button variant="contained" onClick={save}>
            Save Provider
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
};

export default Providers;
