import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import { expo } from '../../app.json';
import { createEventQueue, type Props } from './eventQueue';

const apiUrl = process.env.EXPO_PUBLIC_FIVEAM_API_URL?.replace(/\/$/, '');
const eventsKey = process.env.EXPO_PUBLIC_FIVEAM_EVENTS_KEY;

const QUEUE_KEY = 'events-v1';
const SESSIONS_KEY = 'session-store';

function hasSessionsOnRecord(store: string | null): boolean {
  try {
    const state = JSON.parse(store ?? 'null')?.state;
    return state?.sessions?.length > 0 || state?.meditationSessions?.length > 0;
  } catch {
    return false;
  }
}

async function openQueue() {
  const [saved, sessions] = await Promise.all([
    AsyncStorage.getItem(QUEUE_KEY).catch(() => null),
    AsyncStorage.getItem(SESSIONS_KEY).catch(() => null),
  ]);
  return createEventQueue({
    load: () => saved,
    save: value => void AsyncStorage.setItem(QUEUE_KEY, value).catch(() => {}),
    existingPlayer: () => hasSessionsOnRecord(sessions),
    send: async batch => {
      const abort = new AbortController();
      const timeout = setTimeout(() => abort.abort(), 15_000);
      try {
        const res = await fetch(`${apiUrl}/v1/events`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${eventsKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform: Platform.OS, app_version: expo.version, ...batch }),
          signal: abort.signal,
        });
        return res.status;
      } finally {
        clearTimeout(timeout);
      }
    },
  });
}

// Dev builds only log, so testing doesn't skew the numbers. The web build is only for development.
const queue = apiUrl && eventsKey && !__DEV__ && Platform.OS !== 'web' ? openQueue() : null;

// analytics must never break the app
function withQueue(run: (queue: Awaited<ReturnType<typeof openQueue>>) => void) {
  queue?.then(run).catch(e => console.warn('[analytics]', e));
}

if (queue) {
  withQueue(q => q.resume());
  AppState.addEventListener('change', state => {
    if (state === 'active') withQueue(q => q.resume());
    else if (state === 'background') withQueue(q => void q.flush());
  });
}

// Never send moods or an exercise's emotion: how someone feels stays on their phone.
export function track(event: string, props?: Props) {
  if (__DEV__) console.log('[analytics]', event, props ?? '');
  withQueue(q => q.track(event, { props }));
}

export function trackScreen(path: string) {
  if (__DEV__) console.log('[analytics] screen', path);
  withQueue(q => q.track('screen', { path }));
}
