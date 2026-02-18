import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  Chip,
  Divider,
} from '@mui/material';
import { api } from '../services/api';
import { Organization } from '../types';
import { UserContext } from '../UserContext';

const Settings: React.FC = () => {
  const { user } = React.useContext(UserContext);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.organizations.list();
        setOrganizations(data || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const currentOrgId = user?.organizationId || user?.organizationID || 'N/A';

  return (
    <Box>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
        Security & Multi-Tenancy
      </Typography>

      <Stack spacing={2}>
        <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Tenant Context
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Lists, subscribers, and campaigns are requested using bearer token context and scoped to the logged-in organization.
          </Typography>
          <Chip label={`Current Organization: ${currentOrgId}`} size="small" />
          <Divider sx={{ my: 2 }} />
          <Typography variant="caption" color="text.secondary">
            Organizations in system: {organizations.length}
          </Typography>
        </Paper>

        <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Data Protection Controls
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            API requests include `Authorization: Bearer` tokens.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            CSV imports use authenticated multipart requests.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Subscriber records support optional GPG public keys for encrypted delivery workflows.
          </Typography>
        </Paper>
      </Stack>
    </Box>
  );
};

export default Settings;
