/**
 * ChatWidget — NexusAI floating chat panel.
 *
 * Direct TypeScript migration of the NexusAIChat component from page.js
 * (lines 4130–4389). Calls the Express backend via useChat hook instead
 * of the old internal fetch('/api/chat').
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useChat } from '../../hooks/useChat';
import type { UserContext } from '../../types';

/** Tool result rendered inside a message bubble. */
interface ToolResult {
  tool: string;
  result: Record<string, unknown>;
}

/** Extended message with optional tool results. */
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolResults?: ToolResult[];
}

const CHAT_WELCOME: ChatMessage[] = [
  {
    id: '0',
    role: 'assistant',
    content:
      "Hi! I'm NexusAI — your 24/7 AI assistant. I can answer any question about NexusHealth, insurance claims, healthcare, or really anything else.\n\nI learn from our conversation to give you better, personalized answers. How can I help?",
  },
];

const INITIAL_PROMPTS = [
  'What can NexusHealth do for my hospital?',
  'How does AI appeal a denied claim?',
  'What is prior authorization?',
  'Calculate my denial recovery ROI',
];

/**
 * Floating AI chat widget.
 *
 * Renders a floating action button that expands into a full chat panel.
 * Maintains conversation history and suggested prompts per session.
 */
export function ChatWidget(): React.ReactElement {
  const [open,        setOpen]        = useState(false);
  const [messages,    setMessages]    = useState<ChatMessage[]>(CHAT_WELCOME);
  const [inputText,   setInputText]   = useState('');
  const [prompts,     setPrompts]     = useState<string[]>(INITIAL_PROMPTS);
  const [unread,      setUnread]      = useState(0);
  const [memory,      setMemory]      = useState<Record<string, string>>({});
  const [userContext, setUserContext] = useState<UserContext>({});

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLTextAreaElement>(null);

  const { loading, sendMessage: sendToApi } = useChat();

  // Load memory from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('nexusai_memory');
      if (saved) setMemory(JSON.parse(saved) as Record<string, string>);
      const ctx = localStorage.getItem('nexusai_context');
      if (ctx) setUserContext(JSON.parse(ctx) as UserContext);
    } catch { /* ignore */ }
  }, []);

  // Persist memory
  useEffect(() => {
    try {
      if (Object.keys(memory).length > 0) localStorage.setItem('nexusai_memory', JSON.stringify(memory));
      if (Object.keys(userContext).length > 0) localStorage.setItem('nexusai_context', JSON.stringify(userContext));
    } catch { /* ignore */ }
  }, [memory, userContext]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const handleOpen = useCallback(() => {
    setOpen(o => !o);
    setUnread(0);
    setTimeout(() => inputRef.current?.focus(), 200);
  }, []);

  const sendMessage = useCallback(async (text?: string): Promise<void> => {
    const trimmed = (text || inputText).trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setPrompts([]);

    try {
      // Build history for the API (last 20 messages, excluding the one we just added)
      const history = messages.slice(-20).map(m => ({ role: m.role, content: m.content }));

      const res = await fetch(
        `${(import.meta.env['VITE_API_BASE_URL'] as string | undefined) || 'http://localhost:3001'}/api/chat`,
        {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ messages: [...history, { role: 'user', content: trimmed }], userContext, memory }),
        },
      );

      if (!res.ok) throw new Error('API error');
      const data = await res.json() as {
        ok: boolean;
        reply: string;
        toolResults?: ToolResult[];
        updatedContext?: UserContext;
        updatedMemory?: Record<string, string>;
        suggestedPrompts?: string[];
        error?: string;
      };

      if (data.ok) {
        const aiMsg: ChatMessage = {
          id:          (Date.now() + 1).toString(),
          role:        'assistant',
          content:     data.reply,
          toolResults: (data.toolResults || []).filter(tr => tr.tool !== 'remember_context'),
        };
        setMessages(prev => [...prev, aiMsg]);
        if (data.updatedContext) setUserContext(data.updatedContext);
        if (data.updatedMemory)  setMemory(data.updatedMemory);
        if (data.suggestedPrompts?.length) setPrompts(data.suggestedPrompts.slice(0, 4));
        if (!open) setUnread(prev => prev + 1);
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id:      (Date.now() + 1).toString(),
          role:    'assistant',
          content: "Sorry, I'm having trouble connecting. Try again or email support@nexushealth.io.",
        },
      ]);
    }
  }, [inputText, loading, messages, memory, userContext, open]);

  const handleKey = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(); }
  }, [sendMessage]);

  const clearMemory = useCallback(() => {
    setMemory({});
    setUserContext({});
    localStorage.removeItem('nexusai_memory');
    localStorage.removeItem('nexusai_context');
    setMessages([{
      id:      Date.now().toString(),
      role:    'assistant',
      content: "Memory cleared! Let's start fresh — what can I help you with?",
    }]);
    setPrompts(INITIAL_PROMPTS);
  }, []);

  const memoryCount = Object.keys(memory).length;

  return (
    <>
      {/* Floating Action Button */}
      <button
        className={`nai-fab${open ? ' nai-fab--open' : ''}`}
        onClick={handleOpen}
        aria-label="Open NexusAI Chat"
      >
        <span className="nai-fab-icon">{open ? '✕' : '✦'}</span>
        {!open && <span className="nai-fab-label">NexusAI</span>}
        {!open && unread > 0 && <span className="nai-fab-badge">{unread}</span>}
        {!open && <span className="nai-fab-pulse" />}
      </button>

      {/* Chat Panel */}
      {open && (
        <div className="nai-panel">
          {/* Header */}
          <div className="nai-header">
            <div className="nai-header-left">
              <div className="nai-avatar">N</div>
              <div>
                <div className="nai-header-title">NexusAI</div>
                <div className="nai-header-sub">
                  <span className="nai-online-dot" />
                  24/7 · Learns from you
                </div>
              </div>
            </div>
            <div className="nai-header-right">
              {memoryCount > 0 && (
                <button
                  className="nai-mem-btn"
                  title={`Remembering ${memoryCount} things about you`}
                  onClick={clearMemory}
                >
                  🧠 <span className="nai-mem-count">{memoryCount}</span>
                </button>
              )}
              <button className="nai-close-btn" onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          {/* Memory bar */}
          {memoryCount > 0 && (
            <div className="nai-mem-bar">
              <span>
                🧠 Personalizing for you
                {memory['name'] ? ` · Hi, ${memory['name']}` : ''}
                {memory['role'] ? ` · ${memory['role']}` : ''}
              </span>
              <button onClick={clearMemory}>Clear</button>
            </div>
          )}

          {/* Messages */}
          <div className="nai-messages" ref={scrollRef}>
            {messages.map(msg => (
              <div key={msg.id} className={`nai-msg nai-msg--${msg.role}`}>
                {msg.role === 'assistant' && <div className="nai-msg-avatar">N</div>}
                <div className="nai-msg-body">
                  {msg.role === 'assistant' && <div className="nai-msg-name">NexusAI</div>}
                  <div className={`nai-bubble nai-bubble--${msg.role}`}>{msg.content}</div>
                  {msg.toolResults?.map((tr, i) => (
                    <div key={i} className="nai-tool-card">
                      {tr.tool === 'calculate_roi' && (tr.result['results'] as object) && (
                        <>
                          <div className="nai-tool-header">📊 ROI Calculation</div>
                          {Object.entries(tr.result['results'] as Record<string, string>).map(([k, v]) => (
                            <div key={k} className="nai-tool-row">
                              <span>{k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</span>
                              <span className={k.includes('roi') || k.includes('recovery') ? 'nai-teal' : ''}>{v}</span>
                            </div>
                          ))}
                          {tr.result['note'] && <div className="nai-tool-note">{tr.result['note'] as string}</div>}
                        </>
                      )}
                      {tr.tool === 'escalate_to_support' && tr.result['ticket_id'] && (
                        <>
                          <div className="nai-tool-header nai-tool-header--success">✅ Support Ticket Created</div>
                          <div className="nai-tool-row"><span>Ticket ID</span><span className="nai-teal nai-mono">{tr.result['ticket_id'] as string}</span></div>
                          <div className="nai-tool-row"><span>Routed To</span><span>{tr.result['routed_to'] as string}</span></div>
                        </>
                      )}
                      {tr.tool === 'request_demo' && tr.result['demo_id'] && (
                        <>
                          <div className="nai-tool-header">🗓 Demo Requested</div>
                          <div className="nai-tool-row"><span>Confirmation</span><span className="nai-teal nai-mono">{tr.result['demo_id'] as string}</span></div>
                          {tr.result['what_to_expect'] && <div className="nai-tool-note">{tr.result['what_to_expect'] as string}</div>}
                        </>
                      )}
                      {tr.tool === 'check_ehr_compatibility' && (
                        <>
                          <div className="nai-tool-header">🔗 EHR Compatibility</div>
                          <div className="nai-tool-row"><span>EHR</span><span>{tr.result['ehr_system'] as string}</span></div>
                          <div className="nai-tool-row"><span>Tier</span><span className="nai-teal">{tr.result['compatibility_tier'] as string}</span></div>
                          <div className="nai-tool-row"><span>Setup Time</span><span>{tr.result['setup_time'] as string}</span></div>
                          {tr.result['note'] && <div className="nai-tool-note">{tr.result['note'] as string}</div>}
                        </>
                      )}
                      {tr.tool === 'get_medical_info' && (
                        <>
                          <div className="nai-tool-header">🏥 Medical Info</div>
                          {tr.result['code'] && <div className="nai-tool-row"><span>Code</span><span className="nai-teal nai-mono">{tr.result['code'] as string}</span></div>}
                          {tr.result['meaning'] && <div className="nai-tool-row"><span>Meaning</span><span>{tr.result['meaning'] as string}</span></div>}
                          {tr.result['category'] && <div className="nai-tool-row"><span>Category</span><span>{tr.result['category'] as string}</span></div>}
                          {tr.result['tip'] && <div className="nai-tool-note">💡 {tr.result['tip'] as string}</div>}
                          {tr.result['nexus_tip'] && <div className="nai-tool-note nai-teal">⚡ {tr.result['nexus_tip'] as string}</div>}
                          {tr.result['definition'] && <div className="nai-tool-note">{tr.result['definition'] as string}</div>}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div className="nai-msg nai-msg--assistant">
                <div className="nai-msg-avatar">N</div>
                <div className="nai-msg-body">
                  <div className="nai-msg-name">NexusAI</div>
                  <div className="nai-bubble nai-bubble--assistant nai-typing">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Suggested prompts */}
          {prompts.length > 0 && !loading && (
            <div className="nai-prompts">
              {prompts.map(p => (
                <button key={p} className="nai-prompt-chip" onClick={() => void sendMessage(p)}>
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="nai-input-row">
            <textarea
              ref={inputRef}
              className="nai-input"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask me anything..."
              rows={1}
              maxLength={2000}
            />
            <button
              className={`nai-send${(!inputText.trim() || loading) ? ' nai-send--disabled' : ''}`}
              onClick={() => void sendMessage()}
              disabled={!inputText.trim() || loading}
            >
              {loading ? <span className="nai-spinner" /> : '↑'}
            </button>
          </div>
          <div className="nai-footer-note">NexusAI · Powered by Claude · Learns from you</div>
        </div>
      )}
    </>
  );
}
