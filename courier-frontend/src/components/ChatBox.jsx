import { useEffect, useMemo, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { chatAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { getWsUrl } from '../config/wsUrl';

export default function ChatBox({ trackingId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const clientRef = useRef(null);
  const listRef = useRef(null);
  const audioRef = useRef(null);

  const token = useMemo(() => localStorage.getItem('token'), []);
  const canUseChat = Boolean(token) && Boolean(trackingId);

  // Play notification sound
  const playNotification = () => {
    try {
      if (!audioRef.current) {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj==');
        audioRef.current = audio;
      }
      audioRef.current.play().catch(() => {});
    } catch (e) {
      void e;
    }
  };

  // Show browser notification
  const showBrowserNotification = (senderName, message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`Message from ${senderName}`, {
          body: message.substring(0, 100),
          icon: '/logo.png',
          tag: `chat-${trackingId}`
        });
      } catch (e) {
        void e;
      }
    }
  };

  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!canUseChat) return;

    (async () => {
      try {
        const res = await chatAPI.getChat(trackingId);
        if (!cancelled) setMessages(res.data || []);
      } catch (err) {
        if (!cancelled) setError('Unable to load chat history');
        void err;
      }
    })();

    return () => { cancelled = true; };
  }, [canUseChat, trackingId]);

  useEffect(() => {
    if (!canUseChat) return;

    const wsUrl = getWsUrl();
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3000,
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/chat/${trackingId}`, (msg) => {
          const parsed = (() => {
            try {
              return JSON.parse(msg.body);
            } catch (err) {
              void err;
              return null;
            }
          })();

          if (parsed) {
            setMessages((prev) => [...prev, parsed]);
            
            // Only notify if message is NOT from current user
            if (parsed.senderName !== user?.name) {
              playNotification();
              showBrowserNotification(parsed.senderName || 'Agent', parsed.message || 'New message');
            }
          }
        });
      },
      onDisconnect: () => setConnected(false),
      onStompError: (frame) => {
        setError(frame?.headers?.message || 'Chat connection error');
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      try {
        client.deactivate();
      } catch (err) {
        void err;
      }
    };
  }, [canUseChat, token, trackingId]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const send = () => {
    if (!clientRef.current?.connected) {
      setError('Not connected to chat yet');
      return;
    }
    const text = input.trim();
    if (!text) return;

    clientRef.current.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({ trackingId, message: text }),
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    setInput('');

    // Fallback UX: refresh chat history shortly after sending so the sender sees it
    // even if the broadcast delivery is delayed.
    setTimeout(async () => {
      try {
        const res = await chatAPI.getChat(trackingId);
        setMessages(res.data || []);
      } catch (err) {
        void err;
      }
    }, 600);
  };

  const isMe = (m) => user?.name && m?.senderName === user.name;

  return (
    <div className="card" style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <h3 style={{ marginBottom: '0.2rem' }}>💬 Chat</h3>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {connected ? 'LIVE' : 'Connecting...'}{error ? ` | ${error}` : ''}
          </div>
        </div>
      </div>

      {!canUseChat && (
        <div style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>
          Login is required to chat with your delivery agent.
        </div>
      )}

      {canUseChat && (
        <>
          <div
            ref={listRef}
            style={{
              marginTop: '1rem',
              height: '250px',
              overflowY: 'auto',
              padding: '0.5rem',
              borderRadius: '10px',
              border: '1px solid rgba(108,99,255,0.25)',
              background: 'rgba(108,99,255,0.06)',
            }}
          >
            {messages.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', padding: '1rem 0' }}>
                No messages yet. Say hi to your agent.
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={`${m.id || idx}-${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: isMe(m) ? 'flex-end' : 'flex-start',
                    marginBottom: '0.6rem',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '78%',
                      padding: '0.6rem 0.8rem',
                      borderRadius: '14px',
                      background: isMe(m) ? 'rgba(67,233,123,0.18)' : 'rgba(108,99,255,0.18)',
                      border: isMe(m) ? '1px solid rgba(67,233,123,0.35)' : '1px solid rgba(108,99,255,0.35)',
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '700' }}>
                      {m.senderName || (isMe(m) ? 'You' : 'Agent')}
                    </div>
                    <div style={{ marginTop: '0.2rem', whiteSpace: 'pre-wrap' }}>{m.message}</div>
                    {m.timestamp && (
                      <div style={{ marginTop: '0.25rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {new Date(m.timestamp).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.8rem' }}>
            <input
              value={input}
              placeholder="Type a message..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              style={{
                flex: 1,
                padding: '0.7rem 0.9rem',
                borderRadius: '10px',
                border: '1px solid rgba(108,99,255,0.35)',
                background: '#fff',
              }}
            />
            <button
              className="btn btn-primary"
              onClick={send}
              disabled={!input.trim() || !connected}
              title={!connected ? 'Chat is connecting...' : 'Send message'}
            >
              Send
            </button>
          </div>
        </>
      )}
    </div>
  );
}

