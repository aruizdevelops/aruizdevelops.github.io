'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { AdminShell } from '../admin/components/AdminShell';
import { SignInPanel } from '../admin/components/SignInPanel';
import { UsageDashboard } from '../admin/components/UsageDashboard';
import {
  FAIL_KEY,
  IDLE_MS,
  LOCK_KEY,
  idleExpired,
  lockRemainingMs,
  nextFailureState,
} from '../lib/authGuard';
import { loadUsageStats } from '../lib/loadStats';
import {
  EMPTY_FORM_MESSAGE,
  IDLE_MESSAGE,
  SIGN_IN_ERROR_MESSAGE,
  STATS_ERROR_MESSAGE,
  UNAUTHORIZED_MESSAGE,
  lockoutMessage,
} from '../lib/messages';
import { getSupabase, signOutLocal } from '../lib/supabaseBrowser';

function readLockUntil() {
  if (typeof window === 'undefined') return 0;
  const stored = Number(window.sessionStorage.getItem(LOCK_KEY) || 0);
  return lockRemainingMs(stored, Date.now()) > 0 ? stored : 0;
}

export function StatsApp() {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [pending, setPending] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [lockUntil, setLockUntil] = useState(0);
  const [now, setNow] = useState(0);
  const [days, setDays] = useState(7);
  const [byDays, setByDays] = useState({ 7: null, 30: null });
  const [loading, setLoading] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const lastActivity = useRef(0);
  const signingOut = useRef(false);

  const endSession = useCallback(async (reason) => {
    if (signingOut.current) return;
    signingOut.current = true;
    try {
      await signOutLocal(getSupabase());
    } catch {
      // The storage clear inside signOutLocal still runs when the client exists.
    }
    setSignedIn(false);
    setByDays({ 7: null, 30: null });
    setStatsError('');
    setUpdatedAt(null);
    setLoading(false);
    if (reason === 'denied') setAuthMessage(UNAUTHORIZED_MESSAGE);
    else if (reason === 'idle') setAuthMessage(IDLE_MESSAGE);
    else setAuthMessage('');
    signingOut.current = false;
  }, []);

  useEffect(() => {
    setLockUntil(readLockUntil());
    setNow(Date.now());
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await getSupabase().auth.getSession();
        if (cancelled) return;
        setSignedIn(Boolean(data && data.session) && !error);
      } catch {
        if (!cancelled) setSignedIn(false);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!lockUntil) return undefined;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (lockRemainingMs(lockUntil, current) <= 0) {
        window.sessionStorage.removeItem(LOCK_KEY);
        setLockUntil(0);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockUntil]);

  useEffect(() => {
    if (!signedIn) return undefined;
    lastActivity.current = Date.now();
    const mark = () => {
      lastActivity.current = Date.now();
    };
    const names = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    names.forEach((name) => window.addEventListener(name, mark, { passive: true }));
    const timer = window.setInterval(() => {
      if (idleExpired(lastActivity.current, Date.now(), IDLE_MS)) {
        void endSession('idle');
      }
    }, 10000);
    return () => {
      names.forEach((name) => window.removeEventListener(name, mark));
      window.clearInterval(timer);
    };
  }, [signedIn, endSession]);

  useEffect(() => {
    if (!signedIn) return undefined;
    let cancelled = false;
    setLoading(true);
    setStatsError('');
    (async () => {
      const result = await loadUsageStats(getSupabase());
      if (cancelled) return;
      if (result.denied) {
        await endSession('denied');
        return;
      }
      setByDays(result.byDays);
      if (result.failed) setStatsError(STATS_ERROR_MESSAGE);
      if (result.byDays[7] || result.byDays[30]) setUpdatedAt(new Date());
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn, refreshToken, endSession]);

  const registerFailure = () => {
    const count = Number(window.sessionStorage.getItem(FAIL_KEY) || 0);
    const next = nextFailureState(count, Date.now());
    window.sessionStorage.setItem(FAIL_KEY, String(next.count));
    if (next.lockUntil) {
      window.sessionStorage.setItem(LOCK_KEY, String(next.lockUntil));
      setLockUntil(next.lockUntil);
      setNow(Date.now());
    }
  };

  const handleSignIn = async ({ email, password, invalid }) => {
    if (pending) return;
    const remaining = lockRemainingMs(lockUntil, Date.now());
    if (remaining > 0) return;
    if (invalid) {
      setAuthMessage(EMPTY_FORM_MESSAGE);
      return;
    }
    setPending(true);
    setAuthMessage('');
    try {
      const { data, error } = await getSupabase().auth.signInWithPassword({ email, password });
      if (error || !data || !data.session) {
        registerFailure();
        setAuthMessage(SIGN_IN_ERROR_MESSAGE);
        return;
      }
      window.sessionStorage.setItem(FAIL_KEY, '0');
      setSignedIn(true);
    } catch {
      registerFailure();
      setAuthMessage(SIGN_IN_ERROR_MESSAGE);
    } finally {
      setPending(false);
    }
  };

  const lockSeconds = lockRemainingMs(lockUntil, now || Date.now()) / 1000;
  const locked = lockSeconds > 0;
  const signInMessage = locked ? lockoutMessage(lockSeconds) : authMessage;

  if (!ready) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
        <Typography>Checking session…</Typography>
      </Box>
    );
  }

  if (!signedIn) {
    return (
      <SignInPanel
        message={signInMessage}
        pending={pending}
        locked={locked}
        onSubmit={handleSignIn}
      />
    );
  }

  return (
    <AdminShell>
      <UsageDashboard
        days={days}
        onDays={setDays}
        stats={byDays[days]}
        loading={loading}
        error={statsError}
        updatedAt={updatedAt}
        onRefresh={() => setRefreshToken((value) => value + 1)}
        onSignOut={() => {
          void endSession('user');
        }}
      />
    </AdminShell>
  );
}
