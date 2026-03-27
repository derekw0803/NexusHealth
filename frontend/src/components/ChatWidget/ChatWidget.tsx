import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useChat } from '../../hooks/useChat';
import type { UserContext } from '../../types';

interface ToolResult {
  tool: string;
  result: Record<string, unknown>;
}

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
      "Hi! I'm NexusAI, your 24/7 AI assistant. I can answer questions about NexusHealth, insurance claims, healthcare, or anything else.\n\nI learn from our conversation to give you better, personalized answers. How can I help?",
  },
];

const INITIAL_PROMPTS = [
  'What can NexusHealth do for my hospital?',
  'How does AI appeal a denied claim?',
  'What is prior authorization?',
  'Calculate my denial recovery ROI',
];

const toolCardClass = 'mt-1 rounded-[10px] border border-[#1e2d3d] bg-[#0a0f1a] px-3 py-2.5 text-xs';
const toolHeaderClass = 'mb-2 text-[11px] font-bold tracking-[0.03em] text-teal-2';
const toolRowClass = 'flex items-center justify-between border-b border-[#1e2d3d] py-1 text-[11px] text-slate-400';

export function ChatWidget(): React.ReactElement {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(CHAT_WELCOME);
  const [inputText, setInputText] = useState('');
  const [prompts, setPrompts] = useState<string[]>(INITIAL_PROMPTS);
  const [unread, setUnread] = useState(0);
  const [memory, setMemory] = useState<Record<string, string>>({});
  const [userContext, setUserContext] = useState<UserContext>({});

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { loading } = useChat();

  useEffect(() => {
    try {
      const savedMemory = localStorage.getItem('nexusai_memory');
      if (savedMemory) setMemory(JSON.parse(savedMemory) as Record<string, string>);

      const savedContext = localStorage.getItem('nexusai_context');
      if (savedContext) setUserContext(JSON.parse(savedContext) as UserContext);
    } catch {
      // Ignore invalid persisted state.
    }
  }, []);

  useEffect(() => {
    try {
      if (Object.keys(memory).length > 0) {
        localStorage.setItem('nexusai_memory', JSON.stringify(memory));
      }
      if (Object.keys(userContext).length > 0) {
        localStorage.setItem('nexusai_context', JSON.stringify(userContext));
      }
    } catch {
      // Ignore persistence failures.
    }
  }, [memory, userContext]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleOpen = useCallback(() => {
    setOpen((value) => !value);
    setUnread(0);
    window.setTimeout(() => inputRef.current?.focus(), 200);
  }, []);

  const sendMessage = useCallback(
    async (text?: string): Promise<void> => {
      const trimmed = (text || inputText).trim();
      if (!trimmed || loading) return;

      const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: trimmed };
      setMessages((prev) => [...prev, userMessage]);
      setInputText('');
      setPrompts([]);

      try {
        const history = messages.slice(-20).map((message) => ({ role: message.role, content: message.content }));

        const response = await fetch(
          `${(import.meta.env['VITE_API_BASE_URL'] as string | undefined) || 'http://localhost:3001'}/api/chat`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: [...history, { role: 'user', content: trimmed }],
              userContext,
              memory,
            }),
          }
        );

        if (!response.ok) throw new Error('API error');

        const data = (await response.json()) as {
          ok: boolean;
          reply: string;
          toolResults?: ToolResult[];
          updatedContext?: UserContext;
          updatedMemory?: Record<string, string>;
          suggestedPrompts?: string[];
          error?: string;
        };

        if (!data.ok) throw new Error(data.error || 'Unknown error');

        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.reply,
          toolResults: (data.toolResults || []).filter((result) => result.tool !== 'remember_context'),
        };

        setMessages((prev) => [...prev, assistantMessage]);
        if (data.updatedContext) setUserContext(data.updatedContext);
        if (data.updatedMemory) setMemory(data.updatedMemory);
        if (data.suggestedPrompts?.length) setPrompts(data.suggestedPrompts.slice(0, 4));
        if (!open) setUnread((count) => count + 1);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: "Sorry, I'm having trouble connecting. Try again or email support@nexushealth.io.",
          },
        ]);
      }
    },
    [inputText, loading, memory, messages, open, userContext]
  );

  const handleKey = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        void sendMessage();
      }
    },
    [sendMessage]
  );

  const clearMemory = useCallback(() => {
    setMemory({});
    setUserContext({});
    localStorage.removeItem('nexusai_memory');
    localStorage.removeItem('nexusai_context');
    setMessages([
      {
        id: Date.now().toString(),
        role: 'assistant',
        content: "Memory cleared! Let's start fresh. What can I help you with?",
      },
    ]);
    setPrompts(INITIAL_PROMPTS);
  }, []);

  const memoryCount = Object.keys(memory).length;

  return (
    <>
      <button
        className={`nai-fab fixed z-[9999] flex h-12 items-center gap-2 rounded-full bg-teal-2 text-white shadow-[0_4px_24px_rgba(10,185,147,0.4)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(10,185,147,0.5)] max-[480px]:bottom-3.5 max-[480px]:right-3 ${
          open ? 'bottom-7 right-7 w-12 justify-center px-4' : 'bottom-7 right-7 pl-4 pr-5'
        }`}
        onClick={handleOpen}
        aria-label="Open NexusAI Chat"
      >
        <span className="text-lg leading-none">{open ? '✕' : '✦'}</span>
        {!open && <span className="text-sm font-bold tracking-[0.01em]">NexusAI</span>}
        {!open && unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-red text-[10px] font-extrabold text-white">
            {unread}
          </span>
        )}
        {!open && <span className="absolute -right-1 -top-1 h-3 w-3 animate-ping rounded-full bg-teal-2 opacity-70" />}
      </button>

      {open && (
        <div className="fixed bottom-[92px] right-7 z-[9998] flex h-[600px] max-h-[calc(100vh-120px)] w-[400px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-[20px] border border-[#1e2d3d] bg-[#0f1725] shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_0_1px_rgba(10,185,147,0.1)] max-[480px]:bottom-[76px] max-[480px]:left-2 max-[480px]:right-2 max-[480px]:w-auto">
          <div className="flex items-center justify-between border-b border-[#1e2d3d] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-2 text-base font-extrabold text-black">
                N
              </div>
              <div>
                <div className="text-sm font-bold text-slate-200">NexusAI</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-green" />
                  24/7 · Learns from you
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {memoryCount > 0 && (
                <button
                  className="flex items-center gap-1 rounded-full border border-[#1e2d3d] bg-[#141e2e] px-2.5 py-1 text-xs text-teal-2 transition hover:border-teal/40"
                  title={`Remembering ${memoryCount} things about you`}
                  onClick={clearMemory}
                >
                  <span>🧠</span>
                  <span className="font-bold">{memoryCount}</span>
                </button>
              )}
              <button className="p-1 text-base leading-none text-slate-500 transition hover:text-slate-200" onClick={() => setOpen(false)}>
                ✕
              </button>
            </div>
          </div>

          {memoryCount > 0 && (
            <div className="flex items-center justify-between border-b border-teal/20 bg-teal/8 px-4 py-1.5 text-[11px] text-teal-2">
              <span>
                Personalizing for you
                {memory['name'] ? ` · Hi, ${memory['name']}` : ''}
                {memory['role'] ? ` · ${memory['role']}` : ''}
              </span>
              <button className="underline" onClick={clearMemory}>
                Clear
              </button>
            </div>
          )}

          <div
            className="flex flex-1 flex-col gap-3.5 overflow-y-auto px-4 py-4 [scrollbar-color:#1e2d3d_transparent] [scrollbar-width:thin]"
            ref={scrollRef}
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${message.role === 'user' ? 'max-w-[85%] self-end flex-row-reverse' : 'max-w-[92%] self-start'}`}
              >
                {message.role === 'assistant' && (
                  <div className="mt-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-2 text-xs font-extrabold text-black">
                    N
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {message.role === 'assistant' && <div className="text-[10px] text-slate-500">NexusAI</div>}
                  <div
                    className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13px] leading-[1.65] ${
                      message.role === 'user'
                        ? 'rounded-br-[4px] bg-teal-2 font-medium text-black'
                        : 'rounded-bl-[4px] border border-[#1e2d3d] bg-[#141e2e] text-slate-200'
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.toolResults?.map((result, index) => (
                    <div key={index} className={toolCardClass}>
                      {result.tool === 'calculate_roi' && (result.result['results'] as object) && (
                        <>
                          <div className={toolHeaderClass}>ROI Calculation</div>
                          {Object.entries(result.result['results'] as Record<string, string>).map(([key, value]) => (
                            <div key={key} className={toolRowClass}>
                              <span>{key.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())}</span>
                              <span className={key.includes('roi') || key.includes('recovery') ? 'font-semibold text-teal-2' : 'text-slate-200'}>
                                {value}
                              </span>
                            </div>
                          ))}
                          {result.result['note'] && (
                            <div className="mt-1.5 text-[10px] leading-relaxed text-slate-500">{result.result['note'] as string}</div>
                          )}
                        </>
                      )}

                      {result.tool === 'escalate_to_support' && result.result['ticket_id'] && (
                        <>
                          <div className="mb-2 text-[11px] font-bold tracking-[0.03em] text-green">Support Ticket Created</div>
                          <div className={toolRowClass}>
                            <span>Ticket ID</span>
                            <span className="font-mono-ui text-[10px] font-semibold text-teal-2">
                              {result.result['ticket_id'] as string}
                            </span>
                          </div>
                          <div className={toolRowClass}>
                            <span>Routed To</span>
                            <span className="text-slate-200">{result.result['routed_to'] as string}</span>
                          </div>
                        </>
                      )}

                      {result.tool === 'request_demo' && result.result['demo_id'] && (
                        <>
                          <div className={toolHeaderClass}>Demo Requested</div>
                          <div className={toolRowClass}>
                            <span>Confirmation</span>
                            <span className="font-mono-ui text-[10px] font-semibold text-teal-2">
                              {result.result['demo_id'] as string}
                            </span>
                          </div>
                          {result.result['what_to_expect'] && (
                            <div className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
                              {result.result['what_to_expect'] as string}
                            </div>
                          )}
                        </>
                      )}

                      {result.tool === 'check_ehr_compatibility' && (
                        <>
                          <div className={toolHeaderClass}>EHR Compatibility</div>
                          <div className={toolRowClass}>
                            <span>EHR</span>
                            <span className="text-slate-200">{result.result['ehr_system'] as string}</span>
                          </div>
                          <div className={toolRowClass}>
                            <span>Tier</span>
                            <span className="font-semibold text-teal-2">{result.result['compatibility_tier'] as string}</span>
                          </div>
                          <div className={toolRowClass}>
                            <span>Setup Time</span>
                            <span className="text-slate-200">{result.result['setup_time'] as string}</span>
                          </div>
                          {result.result['note'] && (
                            <div className="mt-1.5 text-[10px] leading-relaxed text-slate-500">{result.result['note'] as string}</div>
                          )}
                        </>
                      )}

                      {result.tool === 'get_medical_info' && (
                        <>
                          <div className={toolHeaderClass}>Medical Info</div>
                          {result.result['code'] && (
                            <div className={toolRowClass}>
                              <span>Code</span>
                              <span className="font-mono-ui text-[10px] font-semibold text-teal-2">
                                {result.result['code'] as string}
                              </span>
                            </div>
                          )}
                          {result.result['meaning'] && (
                            <div className={toolRowClass}>
                              <span>Meaning</span>
                              <span className="text-slate-200">{result.result['meaning'] as string}</span>
                            </div>
                          )}
                          {result.result['category'] && (
                            <div className={toolRowClass}>
                              <span>Category</span>
                              <span className="text-slate-200">{result.result['category'] as string}</span>
                            </div>
                          )}
                          {result.result['tip'] && (
                            <div className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
                              Tip: {result.result['tip'] as string}
                            </div>
                          )}
                          {result.result['nexus_tip'] && (
                            <div className="mt-1.5 text-[10px] leading-relaxed text-teal-2">
                              Nexus tip: {result.result['nexus_tip'] as string}
                            </div>
                          )}
                          {result.result['definition'] && (
                            <div className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
                              {result.result['definition'] as string}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex max-w-[92%] self-start gap-2">
                <div className="mt-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-2 text-xs font-extrabold text-black">
                  N
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="text-[10px] text-slate-500">NexusAI</div>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-[4px] border border-[#1e2d3d] bg-[#141e2e] px-4 py-3">
                    <span className="h-[7px] w-[7px] animate-bounce rounded-full bg-slate-500 [animation-delay:0ms]" />
                    <span className="h-[7px] w-[7px] animate-bounce rounded-full bg-slate-500 [animation-delay:150ms]" />
                    <span className="h-[7px] w-[7px] animate-bounce rounded-full bg-slate-500 [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {prompts.length > 0 && !loading && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[#1e2d3d] px-3.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  className="shrink-0 rounded-full border border-teal/25 bg-[#141e2e] px-3 py-1.5 text-[11px] font-semibold text-teal-2 transition hover:bg-teal/10"
                  onClick={() => void sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 border-t border-[#1e2d3d] px-3.5 py-2.5">
            <textarea
              ref={inputRef}
              className="max-h-[100px] flex-1 resize-none rounded-[14px] border border-[#1e2d3d] bg-[#141e2e] px-3.5 py-2.5 text-[13px] leading-6 text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-teal/40"
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask me anything..."
              rows={1}
              maxLength={2000}
            />
            <button
              className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-teal-2 text-lg font-extrabold text-black transition ${
                !inputText.trim() || loading ? 'cursor-default opacity-35' : ''
              }`}
              onClick={() => void sendMessage()}
              disabled={!inputText.trim() || loading}
            >
              {loading ? <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" /> : '↑'}
            </button>
          </div>

          <div className="px-4 pb-2.5 text-center text-[10px] text-slate-700">
            NexusAI · Powered by Claude · Learns from you
          </div>
        </div>
      )}
    </>
  );
}
