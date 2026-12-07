'use client';

import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { FormField } from '@bluebonnet-tech/core/components';

export function SignInPanel({ message, pending, locked, onSubmit }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (pending || locked) return;
    const trimmed = email.trim();
    if (!trimmed || !password) {
      onSubmit({ email: '', password: '', invalid: true });
      return;
    }
    onSubmit({ email: trimmed, password, invalid: false });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
      }}
    >
      <Card variant="outlined" sx={{ width: '100%', maxWidth: 440 }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Typography variant="overline" color="primary">
            DGLive
          </Typography>
          <Typography variant="h3" sx={{ mb: 1 }}>
            Stats
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Aggregate usage for the admin account. No player names.
          </Typography>
          {message ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {message}
            </Alert>
          ) : null}
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <FormField
                name="email"
                label="Email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
                disabled={pending}
              />
              <FormField
                name="password"
                label="Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                disabled={pending}
              />
              <Button type="submit" variant="contained" disabled={pending || locked} fullWidth>
                {pending ? 'Signing in…' : 'Sign in'}
              </Button>
            </Stack>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            There is no sign-up on this page.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
