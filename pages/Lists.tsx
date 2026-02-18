import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Stack,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Plus, Upload, Users, MoreHorizontal, Edit2, Trash2, FileSpreadsheet } from "lucide-react";
import { api } from "../services/api";
import { NewsletterList } from "../types";
import { UserContext } from "../UserContext";

const Lists: React.FC = () => {
  const { user } = React.useContext(UserContext);
  const [lists, setLists] = useState<NewsletterList[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [customFields, setCustomFields] = useState<
    { key: string; value: string }[]
  >([]);
  const [editing, setEditing] = useState<NewsletterList | null>(null);

  const fetchLists = async () => {
    try {
      setLoading(true);
      const res = await api.lists.list();
      const organizationId =
        user?.organizationId || user?.organizationID || undefined;
      const filtered = (res || []).filter((list) => {
        if (!organizationId) return true;
        return !list.organization || list.organization.id === organizationId;
      });
      setLists(filtered);
    } catch (err) {
      console.error("Failed to load lists", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const addField = () => setCustomFields([...customFields, { key: "", value: "" }]);
  const updateField = (
    i: number,
    val: Partial<{ key: string; value: string }>,
  ) => {
    const next = [...customFields];
    next[i] = { ...next[i], ...val };
    setCustomFields(next as { key: string; value: string }[]);
  };
  const removeField = (i: number) =>
    setCustomFields(customFields.filter((_, idx) => idx !== i));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const organizationId =
        user?.organizationId || user?.organizationID || undefined;
      const payload = {
        name,
        organizationId,
        customFields: Object.fromEntries(
          customFields.map((f) => [f.key, f.value]),
        ),
      };
      if (editing) {
        await api.lists.update(editing.id, payload);
      } else {
        await api.lists.create(payload);
      }
      setShowCreate(false);
      setName("");
      setCustomFields([]);
      setEditing(null);
      fetchLists();
    } catch (err) {
      alert("Error saving list");
    }
  };

  const handleEdit = (list: NewsletterList) => {
    setEditing(list);
    setName(list.name);
    const fields = list.customFields
      ? Object.entries(list.customFields).map(([k, v]) => ({
        key: k,
        value: String(v),
      }))
      : [];
    setCustomFields(fields);
    setShowCreate(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this list? This cannot be undone.")) return;
    try {
      // backend may expose delete endpoint; if not, skip
      await api.lists.update(id, { deleted: true });
      fetchLists();
    } catch (err) {
      alert("Error deleting list");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (lists.length === 0) {
        alert("Create a list first");
        return;
      }
      const targetListId = lists[0].id; // Simple default for now
      const res = await api.lists.importCsv(targetListId, file);
      alert(`Imported ${res.newlyAdded || 0} new subscribers`);
      fetchLists();
    } catch (err) {
      alert("Import failed");
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
            Audience Lists
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage your subscriber segments and data fields.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {/* Import-to-list dropdown removed */}
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            onChange={handleImport}
            style={{ display: "none" }}
          />
          <label htmlFor="csv-upload">
            <Button
              component="span"
              variant="outlined"
              startIcon={<Upload size={18} />}
              sx={{ borderColor: 'divider', color: 'text.secondary', '&:hover': { borderColor: 'primary.main', color: 'primary.main' } }}
            >
              Import CSV
            </Button>
          </label>
          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={() => {
              setEditing(null);
              setName("");
              setCustomFields([]);
              setShowCreate(true);
            }}
          >
            Create List
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      ) : lists.length === 0 ? (
        <Paper
          sx={{
            py: 10,
            px: 3,
            textAlign: "center",
            bgcolor: "transparent",
            boxShadow: "none",
          }}
        >
          <Box sx={{
            display: 'inline-flex',
            p: 3,
            borderRadius: '50%',
            bgcolor: 'primary.light',
            color: 'white',
            mb: 3,
            opacity: 0.2
          }}>
            <Users size={48} />
          </Box>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            No lists found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
            Create your first list to start organizing your subscribers and managing custom data fields.
          </Typography>
          <Button variant="contained" size="large" onClick={() => setShowCreate(true)}>
            Create First List
          </Button>
        </Paper>
      ) : (
        <Paper sx={{ overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>NAME</TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>CUSTOM FIELDS</TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'right' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lists.map((l) => (
                <TableRow key={l.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.light', color: 'white', opacity: 0.8 }}>
                        <FileSpreadsheet size={18} />
                      </Box>
                      <Typography fontWeight={600} color="text.primary">
                        {l.name}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {l.customFields && Object.keys(l.customFields).length > 0 ? (
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {Object.keys(l.customFields).map((k) => (
                          <Chip
                            key={k}
                            label={k}
                            size="small"
                            variant="outlined"
                            sx={{ borderRadius: '6px', bgcolor: 'background.paper' }}
                          />
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        No custom fields
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Tooltip title="Edit List">
                        <IconButton size="small" onClick={() => handleEdit(l)}>
                          <Edit2 size={16} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete List">
                        <IconButton size="small" color="error" onClick={() => handleDelete(l.id)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog
        open={showCreate}
        onClose={() => {
          setShowCreate(false);
          setEditing(null);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle fontWeight={800} sx={{ pb: 1 }}>
          {editing ? "Edit List" : "Create New List"}
        </DialogTitle>
        <form onSubmit={handleCreate}>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                label="List Name"
                placeholder="e.g. Weekly Newsletter"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                fullWidth
              />

              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Box>
                    <Typography fontWeight={700} variant="subtitle2">Custom Fields</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Define merge tags for your subscribers
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={addField}
                    startIcon={<Plus size={14} />}
                  >
                    Add Field
                  </Button>
                </Stack>

                {customFields.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                    No custom fields added yet.
                  </Typography>
                ) : (
                  <Stack spacing={2}>
                    {customFields.map((f, i) => (
                      <Stack
                        key={i}
                        direction="row"
                        spacing={1}
                        alignItems="center"
                      >
                        <TextField
                          size="small"
                          placeholder="Key (e.g. city)"
                          value={f.key}
                          onChange={(e) => updateField(i, { key: e.target.value })}
                          required
                          sx={{ flex: 1 }}
                        />
                        <TextField
                          size="small"
                          value={f.value}
                          onChange={(e) => updateField(i, { value: e.target.value })}
                          placeholder="Default Value"
                          sx={{ flex: 1 }}
                        />
                        <IconButton size="small" color="error" onClick={() => removeField(i)}>
                          <Trash2 size={16} />
                        </IconButton>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button
              onClick={() => {
                setShowCreate(false);
                setEditing(null);
              }}
              color="inherit"
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              {editing ? "Save Changes" : "Create List"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Lists;
