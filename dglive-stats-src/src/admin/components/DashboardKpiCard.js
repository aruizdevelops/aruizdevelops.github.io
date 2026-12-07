'use client';

import { Card, CardContent, Typography } from '@mui/material';

export function DashboardKpiCard({ label, value, change }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="overline" color="text.secondary">
          {label}
        </Typography>
        <Typography
          variant="h3"
          sx={{ my: 1, fontVariantNumeric: 'tabular-nums', wordBreak: 'break-word' }}
        >
          {value}
        </Typography>
        {change ? (
          <Typography variant="body2" color="text.secondary">
            {change}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}
