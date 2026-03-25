import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from '../context/AuthContext';
import { getWsUrl } from '../config/wsUrl';
import './VoiceCall.css';

const VC = '[VoiceCall]';
const stompDebug =
  import.meta.env.DEV || (typeof localStorage !== 'undefined' && localStorage.getItem('VOICE_DEBUG') === '1');
const ICE_SERVERS = [{ urls: 'stun:stun.l.google.com:19302' }];
const RING_TIMEOUT_MS = 35000;
const OFFER_RETRY_MS = 2000;

function parseEmailFromToken(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub || null;
  } catch {
    return null;
  }
}

function publishSignal(client, token, trackingId, type, payload) {
  if (!client?.connected) {
    console.warn(VC, 'publish skipped (not connected):', type);
    return;
  }
  const body = JSON.stringify({ trackingId, type, payload });
  console.log(VC, 'publish →', type, 'trackingId=', trackingId, 'bytes=', body.length);
  client.publish({
    destination: '/app/webrtc.signal',
    body,
    headers: {
      'content-type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

async function flushIceQueue(pc, queueRef) {
  const pending = queueRef.current;
  queueRef.current = [];
  for (const cand of pending) {
    try {
      await pc.addIceCandidate(cand);
    } catch {
      /* ignore invalid / duplicate */
    }
  }
}

function signalType(msg) {
  return String(msg?.type || '').toUpperCase();
}

function peerDescription(label) {
  if (label.includes('Agent')) return 'Delivery agent';
  if (label.includes('Customer')) return 'Customer';
  return 'Contact';
}

function formatMmSs(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function VoiceCall({ trackingId, label, disabled }) {
  const { user } = useAuth();
  const token = useMemo(() => localStorage.getItem('token'), []);
  const myEmail = useMemo(() => user?.email || parseEmailFromToken(token), [user?.email, token]);

  /** idle | calling (outgoing) | incoming (offer received) | connected */
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [wsReady, setWsReady] = useState(false);
  const [callDurationSec, setCallDurationSec] = useState(0);

  const clientRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const iceQueueRef = useRef([]);
  const myEmailRef = useRef(myEmail);
  myEmailRef.current = myEmail;

  const lastOfferPayloadRef = useRef(null);
  /** SDP offer JSON string — set on incoming call until Accept */
  const pendingOfferRef = useRef(null);
  const statusRef = useRef('idle');
  statusRef.current = status;
  const connectedAtRef = useRef(null);

  const cleanupMedia = useCallback(() => {
    iceQueueRef.current = [];
    lastOfferPayloadRef.current = null;
    pendingOfferRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
  }, []);

  const cleanupAll = useCallback(() => {
    cleanupMedia();
    connectedAtRef.current = null;
    setCallDurationSec(0);
    setStatus('idle');
  }, [cleanupMedia]);

  const setupPeer = useCallback(() => {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;

    pc.onicecandidate = (e) => {
      const c = clientRef.current;
      const t = localStorage.getItem('token');
      if (e.candidate && c?.connected) {
        publishSignal(c, t, trackingId, 'ICE', JSON.stringify(e.candidate.toJSON()));
      }
    };

    pc.ontrack = (e) => {
      const el = remoteAudioRef.current;
      if (el && e.streams[0]) {
        el.srcObject = e.streams[0];
        el.play?.().catch(() => {});
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setStatus('connected');
        setError(null);
      }
      if (pc.connectionState === 'failed') {
        setError('Call failed. Try again.');
        cleanupAll();
      }
    };

    return pc;
  }, [cleanupAll, trackingId]);

  const handleRemoteSignal = useCallback(
    async (msg) => {
      const me = myEmailRef.current;
      if (!me || !msg?.fromEmail || msg.fromEmail === me) return;

      const type = signalType(msg);
      const pcExisting = pcRef.current;
      const t = localStorage.getItem('token');
      const client = clientRef.current;

      if (type === 'HANGUP') {
        cleanupAll();
        return;
      }

      /** Callee subscribed — caller re-sends OFFER (broker does not queue missed messages). */
      if (type === 'READY') {
        if (statusRef.current === 'calling' && lastOfferPayloadRef.current) {
          publishSignal(client, t, trackingId, 'OFFER', lastOfferPayloadRef.current);
        }
        return;
      }

      if (type === 'ICE' && msg.payload) {
        try {
          const cand = new RTCIceCandidate(JSON.parse(msg.payload));
          const pc = pcRef.current;
          if (!pc) {
            iceQueueRef.current.push(cand);
            return;
          }
          if (pc.remoteDescription?.type) {
            await pc.addIceCandidate(cand);
          } else {
            iceQueueRef.current.push(cand);
          }
        } catch (err) {
          console.warn('VoiceCall ICE', err);
        }
        return;
      }

      if (type === 'OFFER' && msg.payload) {
        try {
          const pc = pcRef.current;
          if (pc?.signalingState === 'stable' && pc.localDescription?.type === 'answer') {
            return;
          }

          // Glare: both sides placed a call — we already have mic + PC from outgoing ring
          if (pc && pc.signalingState === 'have-local-offer' && localStreamRef.current) {
            if (me.localeCompare(msg.fromEmail) <= 0) return;
            try {
              await pc.setLocalDescription({ type: 'rollback' });
            } catch {
              return;
            }
            const desc = JSON.parse(msg.payload);
            await pc.setRemoteDescription(new RTCSessionDescription(desc));
            await flushIceQueue(pc, iceQueueRef);
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            publishSignal(client, t, trackingId, 'ANSWER', JSON.stringify({ type: answer.type, sdp: answer.sdp }));
            pendingOfferRef.current = null;
            setStatus('connected');
            setError(null);
            return;
          }

          // Normal incoming: wait for Accept / Reject
          pendingOfferRef.current = msg.payload;
          setStatus('incoming');
        } catch (err) {
          console.error('VoiceCall OFFER', err);
          setError('Could not process the call offer.');
          pendingOfferRef.current = null;
          setStatus('idle');
        }
        return;
      }

      if (type === 'ANSWER' && msg.payload && pcExisting) {
        try {
          await pcExisting.setRemoteDescription(new RTCSessionDescription(JSON.parse(msg.payload)));
          await flushIceQueue(pcExisting, iceQueueRef);
          setStatus('connected');
          setError(null);
        } catch (err) {
          console.error('VoiceCall ANSWER', err);
          setError('Could not complete the call.');
        }
      }
    },
    [cleanupAll, setupPeer, trackingId]
  );

  const handleRemoteSignalRef = useRef(handleRemoteSignal);
  handleRemoteSignalRef.current = handleRemoteSignal;

  useEffect(() => {
    if (!trackingId || !token || !myEmail) return;

    const wsUrl = getWsUrl();
    console.log(VC, 'connecting WebSocket', wsUrl, 'trackingId=', trackingId, 'email=', myEmail);

    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3000,
      debug: stompDebug ? (msg) => console.log('[STOMP]', msg) : () => {},
      onConnect: () => {
        console.log(VC, 'STOMP connected; subscribing /topic/webrtc/', trackingId);
        setWsReady(true);
        client.subscribe(`/topic/webrtc/${trackingId}`, (m) => {
          try {
            const raw = m.body;
            console.log(VC, 'message in ←', typeof raw === 'string' ? raw.slice(0, 200) : raw);
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            void handleRemoteSignalRef.current?.(parsed);
          } catch (e) {
            console.error(VC, 'parse error', e, m?.body);
          }
        });
        publishSignal(client, token, trackingId, 'READY', null);
      },
      onDisconnect: () => {
        console.warn(VC, 'STOMP disconnected');
        setWsReady(false);
      },
      onStompError: (frame) => {
        console.error(VC, 'STOMP broker error', frame?.headers, frame?.body);
        setWsReady(false);
      },
      onWebSocketError: (evt) => {
        console.error(VC, 'WebSocket transport error', evt);
      },
      onWebSocketClose: (evt) => {
        console.warn(VC, 'WebSocket closed', evt?.code, evt?.reason);
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      setWsReady(false);
      try {
        publishSignal(clientRef.current, token, trackingId, 'HANGUP', null);
        client.deactivate();
      } catch {
        /* ignore */
      }
      clientRef.current = null;
      cleanupMedia();
    };
  }, [trackingId, token, myEmail, cleanupMedia]);

  useEffect(() => {
    if (status !== 'calling' || !lastOfferPayloadRef.current) return undefined;
    const id = window.setInterval(() => {
      if (statusRef.current !== 'calling' || !lastOfferPayloadRef.current) return;
      const c = clientRef.current;
      const tok = localStorage.getItem('token');
      publishSignal(c, tok, trackingId, 'OFFER', lastOfferPayloadRef.current);
    }, OFFER_RETRY_MS);
    return () => window.clearInterval(id);
  }, [status, trackingId]);

  useEffect(() => {
    if (status !== 'connected') {
      connectedAtRef.current = null;
      setCallDurationSec(0);
      return undefined;
    }
    connectedAtRef.current = Date.now();
    const id = window.setInterval(() => {
      if (!connectedAtRef.current) return;
      setCallDurationSec(Math.floor((Date.now() - connectedAtRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status !== 'calling') return undefined;
    const id = window.setTimeout(() => {
      if (statusRef.current !== 'calling') return;
      setError(
        'No answer. The other person must open this same tracking page while logged in as the agent or customer, wait for “Connecting…” to finish, then try again.'
      );
      cleanupAll();
    }, RING_TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, [status, cleanupAll]);

  const startCall = async () => {
    setError(null);
    if (!myEmail) return;
    if (!clientRef.current?.connected || !wsReady) {
      console.warn(VC, 'start blocked: wsReady=', wsReady, 'connected=', clientRef.current?.connected);
      setError('Wait for call connection, then try again.');
      return;
    }
    console.log(VC, 'startCall: getUserMedia + createOffer');
    try {
      iceQueueRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      const pc = setupPeer();
      stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const payload = JSON.stringify({ type: offer.type, sdp: offer.sdp });
      lastOfferPayloadRef.current = payload;

      const tok = localStorage.getItem('token');
      publishSignal(clientRef.current, tok, trackingId, 'OFFER', payload);
      setStatus('calling');
    } catch (e) {
      setError(e?.name === 'NotAllowedError' ? 'Microphone permission denied.' : 'Could not start call.');
      cleanupMedia();
    }
  };

  const endCall = () => {
    const tok = localStorage.getItem('token');
    publishSignal(clientRef.current, tok, trackingId, 'HANGUP', null);
    cleanupAll();
  };

  const acceptCall = async () => {
    const payload = pendingOfferRef.current;
    if (!payload) return;
    setError(null);
    try {
      iceQueueRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      const pc = setupPeer();
      stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
      const desc = JSON.parse(payload);
      await pc.setRemoteDescription(new RTCSessionDescription(desc));
      await flushIceQueue(pc, iceQueueRef);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      publishSignal(
        clientRef.current,
        localStorage.getItem('token'),
        trackingId,
        'ANSWER',
        JSON.stringify({ type: answer.type, sdp: answer.sdp })
      );
      pendingOfferRef.current = null;
      setStatus('connected');
      setError(null);
    } catch (e) {
      setError(
        e?.name === 'NotAllowedError' ? 'Microphone permission denied.' : 'Could not answer the call.'
      );
      pendingOfferRef.current = null;
      cleanupMedia();
      setStatus('idle');
    }
  };

  const rejectIncoming = () => {
    pendingOfferRef.current = null;
    publishSignal(clientRef.current, localStorage.getItem('token'), trackingId, 'HANGUP', null);
    cleanupAll();
  };

  if (!myEmail) {
    return (
      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        Sign in again to use in-app calls (account email required).
      </span>
    );
  }

  const peer = peerDescription(label);
  const showOverlay = status === 'calling' || status === 'incoming' || status === 'connected';

  const overlay = showOverlay && (
    <div className="voice-call-overlay" role="dialog" aria-modal="true" aria-labelledby="voice-call-title">
      <div className="voice-call-panel">
        {status === 'connected' && (
          <div className="voice-call-badge">
            <span>Live</span>
          </div>
        )}
        {(status === 'calling' || status === 'incoming') && (
          <div className={`voice-call-badge voice-call-badge--ring`}>
            <span>{status === 'incoming' ? 'Incoming' : 'Calling'}</span>
          </div>
        )}

        <div className="voice-call-avatar-wrap">
          {status === 'connected' ? (
            <div className="voice-call-pulse voice-call-pulse--live" aria-hidden />
          ) : (
            <div className="voice-call-pulse voice-call-pulse--ringing" aria-hidden />
          )}
          <div className="voice-call-avatar" aria-hidden>
            {status === 'connected' ? '🎧' : '📞'}
          </div>
        </div>

        <h2 className="voice-call-title" id="voice-call-title">
          {status === 'connected' && 'In call'}
          {status === 'calling' && 'Calling…'}
          {status === 'incoming' && 'Incoming call'}
        </h2>

        <p className="voice-call-sub">
          {status === 'connected' && <>Speaking with {peer}</>}
          {status === 'calling' && <>Waiting for {peer} to join</>}
          {status === 'incoming' && <>From {peer}</>}
        </p>

        <div className="voice-call-tracking">Parcel {trackingId}</div>

        {status === 'connected' && <div className="voice-call-timer">{formatMmSs(callDurationSec)}</div>}

        <div className="voice-call-actions">
          {status === 'incoming' && (
            <div className="voice-call-btn-row">
              <button type="button" className="voice-call-btn-accept" onClick={acceptCall}>
                Accept
              </button>
              <button type="button" className="voice-call-btn-reject" onClick={rejectIncoming}>
                Reject
              </button>
            </div>
          )}
          {status !== 'incoming' && (
            <button type="button" className="voice-call-btn-end" onClick={endCall}>
              {status === 'calling' ? 'Cancel call' : 'End call'}
            </button>
          )}
          {status === 'calling' && (
            <p className="voice-call-hint">
              The other person must open this tracking page on their account (agent or customer) and allow the microphone.
            </p>
          )}
          {status === 'incoming' && (
            <p className="voice-call-hint">Accept uses your microphone. Reject declines the call.</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="voice-call-root" style={{ display: 'inline-flex', flexDirection: 'column', gap: '0.4rem' }}>
      <audio ref={remoteAudioRef} autoPlay playsInline className="voice-call-remote-audio" />

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        {status === 'idle' && (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={disabled || !wsReady}
            onClick={startCall}
            title={!wsReady ? 'Connecting call service…' : label}
          >
            {label}
          </button>
        )}
        {status === 'idle' && !wsReady && (
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Connecting call service…</span>
        )}
      </div>

      {error && <span style={{ color: '#fc5c65', fontSize: '0.8rem' }}>{error}</span>}

      {overlay && createPortal(overlay, document.body)}
    </div>
  );
}
