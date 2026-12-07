'use client';

import {
  Alert,
  Box,
  Button,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { PageContainer, StatusChip } from '@bluebonnet-tech/core/components';
import { DashboardKpiCard } from './DashboardKpiCard';
import { EMPTY_EVENTS_MESSAGE } from '../../lib/messages';
import { formatCount, labelFor } from '../../lib/stats';

function CountGrid({ entries, change, ready }) {
  if (!ready) return null;
  if (entries.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No counts in this response.
      </Typography>
    );
  }
  return (
    <Grid container spacing={2}>
      {entries.map(([key, value]) => (
        <Grid key={key} size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardKpiCard label={labelFor(key)} value={formatCount(value)} change={change} />
        </Grid>
      ))}
    </Grid>
  );
}

export function UsageDashboard({
  days,
  onDays,
  stats,
  loading,
  error,
  updatedAt,
  onRefresh,
  onSignOut,
}) {
  const windowLabel = days === 30 ? 'Last 30 days' : 'Last 7 days';
  const updatedLabel = updatedAt
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(updatedAt)
    : '';

  return (
    <PageContainer
      title="Usage"
      subtitle="Aggregate counts only. Player names are not on this page."
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mb: 3, alignItems: { sm: 'center' } }}
      >
        <ToggleButtonGroup
          exclusive
          value={days}
          onChange={(_, next) => {
            if (next === 7 || next === 30) onDays(next);
          }}
          aria-label="Time window"
          sx={{ display: 'flex' }}
        >
          <ToggleButton value={7} sx={{ flex: 1, minHeight: 44, px: 2.5 }}>
            7 days
          </ToggleButton>
          <ToggleButton value={30} sx={{ flex: 1, minHeight: 44, px: 2.5 }}>
            30 days
          </ToggleButton>
        </ToggleButtonGroup>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="outlined" onClick={onRefresh} disabled={loading} aria-busy={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </Button>
        <Button variant="text" color="inherit" onClick={onSignOut} sx={{ minHeight: 44 }}>
          Sign out
        </Button>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
        <StatusChip status="active" label="Aggregates only" />
        {stats && stats.windowDays !== null ? (
          <StatusChip status="completed" label={`Reported window: ${stats.windowDays} days`} />
        ) : null}
      </Stack>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {loading && !stats ? (
        <Typography sx={{ mb: 2 }}>Loading stats…</Typography>
      ) : null}

      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        {windowLabel}
      </Typography>
      <CountGrid entries={stats ? stats.windowEntries : []} change={windowLabel} ready={Boolean(stats)} />

      <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 2 }}>
        All-time
      </Typography>
      <CountGrid entries={stats ? stats.totalEntries : []} change="All time" ready={Boolean(stats)} />

      {stats
        ? stats.extra.map((section) => (
            <Box key={section.id} sx={{ mt: 4 }}>
              <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
                {labelFor(section.id)}
              </Typography>
              <CountGrid entries={section.entries} change={labelFor(section.id)} ready />
            </Box>
          ))
        : null}

      <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 2 }}>
        In-app events
      </Typography>
      {stats && stats.events.length > 0 ? (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Event</TableCell>
                <TableCell align="right">Count</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {stats.events.map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell>{labelFor(key)}</TableCell>
                  <TableCell align="right">{formatCount(value)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : stats ? (
        <Typography>{EMPTY_EVENTS_MESSAGE}</Typography>
      ) : null}

      {updatedAt ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          Last updated{' '}
          <Box component="time" dateTime={updatedAt.toISOString()}>
            {updatedLabel}
          </Box>
        </Typography>
      ) : null}
    </PageContainer>
  );
}
