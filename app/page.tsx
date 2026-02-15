'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useState } from 'react';
import { encodePassphrase, generateRoomId, randomString } from '@/lib/client-utils';
import styles from '../styles/Home.module.css';

function parseJoinUrl(input: string, origin: string): string | null {
  const s = input.trim();
  if (!s) return null;
  try {
    if (s.startsWith('/')) return s;
    if (s.startsWith('http://') || s.startsWith('https://')) {
      const u = new URL(s);
      if (u.pathname.startsWith('/rooms/')) return u.pathname + u.search;
      return null;
    }
    return `/rooms/${s}?agentType=meeting`;
  } catch {
    return null;
  }
}

function Tabs(props: React.PropsWithChildren<{}>) {
  const searchParams = useSearchParams();
  const tabIndex = searchParams?.get('tab') === 'custom' ? 1 : 0;

  const router = useRouter();
  function onTabSelected(index: number) {
    const tab = index === 1 ? 'custom' : 'demo';
    router.push(`/?tab=${tab}`);
  }

  let tabs = React.Children.map(props.children, (child, index) => {
    return (
      <button
        onClick={() => {
          if (onTabSelected) {
            onTabSelected(index);
          }
        }}
        aria-pressed={tabIndex === index}
      >
        {/* @ts-ignore */}
        {child?.props.label}
      </button>
    );
  });

  return (
    <div className={styles.tabContainer}>
      <div className={styles.tabSelect}>{tabs}</div>
      {/* @ts-ignore */}
      {props.children[tabIndex]}
    </div>
  );
}

function DemoMeetingTab(props: { label: string }) {
  const router = useRouter();
  const [e2ee, setE2ee] = useState(false);
  const [sharedPassphrase, setSharedPassphrase] = useState(randomString(64));
  const [roomName, setRoomName] = useState('');
  const startMeeting = () => {
    const finalRoomName = roomName.trim() || generateRoomId();
    const base = `/rooms/${finalRoomName}?agentType=meeting`;
    if (e2ee) {
      router.push(`${base}#${encodePassphrase(sharedPassphrase)}`);
    } else {
      router.push(base);
    }
  };
  return (
    <div className={styles.tabContent}>
      <p style={{ margin: 0, color: 'rgba(26, 26, 26, 0.5)' }}>
        Start a meeting with an AI assistant. Share the link to invite others.
      </p>
      <input
        id="room-name"
        type="text"
        placeholder="Room name (leave empty for random)"
        value={roomName}
        onChange={(e) => setRoomName(e.target.value)}
        style={{
          marginTop: '1rem',
          padding: '0.625rem 1rem',
          width: '100%',
          backgroundColor: '#f5f5f5',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          borderRadius: '9999px',
          color: '#1a1a1a',
          fontSize: '0.875rem',
          fontFamily: 'inherit',
        }}
      />
      <button
        style={{
          marginTop: '1rem',
          backgroundColor: '#EAB308',
          color: '#000000',
          border: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          letterSpacing: '-0.01em',
          boxShadow: '0 1px 8px rgba(234, 179, 8, 0.25)',
          transition: 'all 0.2s ease',
          borderRadius: '9999px',
        }}
        className="lk-button dbee-cta"
        onClick={startMeeting}
      >
        Start Meeting
      </button>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'row', gap: '0.5rem', alignItems: 'center' }}>
          <input
            id="use-e2ee"
            type="checkbox"
            checked={e2ee}
            onChange={(ev) => setE2ee(ev.target.checked)}
            style={{ accentColor: '#EAB308' }}
          ></input>
          <label htmlFor="use-e2ee" style={{ color: 'rgba(26, 26, 26, 0.6)', fontSize: '0.85rem' }}>
            Enable end-to-end encryption
          </label>
        </div>
        {e2ee && (
          <div style={{ display: 'flex', flexDirection: 'row', gap: '1rem', alignItems: 'center' }}>
            <label
              htmlFor="passphrase"
              style={{ color: 'rgba(26, 26, 26, 0.6)', fontSize: '0.85rem' }}
            >
              Passphrase
            </label>
            <input
              id="passphrase"
              type="password"
              value={sharedPassphrase}
              onChange={(ev) => setSharedPassphrase(ev.target.value)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function CustomConnectionTab(props: { label: string }) {
  const router = useRouter();

  const [e2ee, setE2ee] = useState(false);
  const [sharedPassphrase, setSharedPassphrase] = useState('');

  React.useEffect(() => {
    setSharedPassphrase(randomString(64));
  }, []);

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const formData = new FormData(event.target as HTMLFormElement);
    const serverUrl = formData.get('serverUrl');
    const token = formData.get('token');
    if (e2ee) {
      router.push(
        `/custom/?liveKitUrl=${serverUrl}&token=${token}#${encodePassphrase(sharedPassphrase)}`,
      );
    } else {
      router.push(`/custom/?liveKitUrl=${serverUrl}&token=${token}`);
    }
  };
  return (
    <form className={styles.tabContent} onSubmit={onSubmit}>
      <p style={{ marginTop: 0, color: 'rgba(26, 26, 26, 0.5)' }}>
        Connect to your own LiveKit server or LiveKit Cloud instance.
      </p>
      <input
        id="serverUrl"
        name="serverUrl"
        type="url"
        placeholder="LiveKit Server URL: wss://*.livekit.cloud"
        required
      />
      <textarea
        id="token"
        name="token"
        placeholder="Token"
        required
        rows={5}
        style={{ padding: '0.75rem 1rem', fontSize: 'inherit', lineHeight: 'inherit' }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'row', gap: '0.5rem', alignItems: 'center' }}>
          <input
            id="use-e2ee"
            type="checkbox"
            checked={e2ee}
            onChange={(ev) => setE2ee(ev.target.checked)}
            style={{ accentColor: '#EAB308' }}
          ></input>
          <label htmlFor="use-e2ee" style={{ color: 'rgba(26, 26, 26, 0.6)', fontSize: '0.85rem' }}>
            Enable end-to-end encryption
          </label>
        </div>
        {e2ee && (
          <div style={{ display: 'flex', flexDirection: 'row', gap: '1rem', alignItems: 'center' }}>
            <label
              htmlFor="passphrase"
              style={{ color: 'rgba(26, 26, 26, 0.6)', fontSize: '0.85rem' }}
            >
              Passphrase
            </label>
            <input
              id="passphrase"
              type="password"
              value={sharedPassphrase}
              onChange={(ev) => setSharedPassphrase(ev.target.value)}
            />
          </div>
        )}
      </div>

      <hr
        style={{ width: '100%', borderColor: 'rgba(0, 0, 0, 0.08)', marginBlock: '1rem' }}
      />
      <button
        style={{
          paddingInline: '1.25rem',
          width: '100%',
          backgroundColor: '#EAB308',
          color: '#000000',
          border: 'none',
          fontWeight: 500,
          borderRadius: '9999px',
          boxShadow: '0 1px 8px rgba(234, 179, 8, 0.25)',
        }}
        className="lk-button dbee-cta"
        type="submit"
      >
        Connect
      </button>
    </form>
  );
}

function JoinWithLink() {
  const router = useRouter();
  const [paste, setPaste] = useState('');
  const [error, setError] = useState('');
  const handleJoin = () => {
    const path = parseJoinUrl(paste, typeof window !== 'undefined' ? window.location.origin : '');
    if (path) {
      setError('');
      router.push(path);
    } else {
      setError('Paste a meeting link or room name');
    }
  };
  return (
    <div className={styles.joinSection}>
      <p className={styles.joinLabel}>Have a link? Join a meeting</p>
      <div className={styles.joinRow}>
        <input
          type="text"
          placeholder="Paste meeting link or room name"
          value={paste}
          onChange={(e) => {
            setPaste(e.target.value);
            setError('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
          className={styles.joinInput}
          aria-invalid={!!error}
        />
        <button
          type="button"
          onClick={handleJoin}
          className={`lk-button dbee-cta ${styles.joinBtn}`}
        >
          Join
        </button>
      </div>
      {error && <p className={styles.joinError}>{error}</p>}
    </div>
  );
}

export default function Page() {
  return (
    <>
      <header className={styles.topHeader}>
        <a href="/" className={styles.logoLink}>
          <img src="/images/dbee-meet-home.svg" alt="dbee Meet" className={styles.headerLogo} />
        </a>
        <a
          href="https://dbee.live"
          rel="noopener noreferrer"
          target="_blank"
          className={styles.dbeeLink}
        >
          dbee.live
        </a>
      </header>
      <main className={styles.main} data-lk-theme="default">
        <div className={styles.header}>
          <h1 className={styles.heroTitle}>AI-powered meetings</h1>
          <h2 className={styles.heroSub}>
            Start in seconds. Invite others with a link. Ask the AI assistant anytime.
          </h2>
        </div>
        <Suspense fallback="Loading">
          <Tabs>
            <DemoMeetingTab label="Start Meeting" />
            <CustomConnectionTab label="Custom Server" />
          </Tabs>
        </Suspense>
        <JoinWithLink />
      </main>
      <footer data-lk-theme="default">
        Powered by{' '}
        <a href="https://dbee.live" rel="noopener">
          dbee.live
        </a>
      </footer>
    </>
  );
}
