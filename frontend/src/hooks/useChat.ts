/**
 * useChat — manages NexusAI chat message history and request state.
 *
 * Wraps api.chat.send and maintains the rolling conversation history
 * so the ChatWidget component stays presentational.
 */

import { useState, useCallback, useRef } from 'react';
import { api } from '../lib/api';
import type { ChatMessage, ChatResponse, UserContext } from '../types';

interface UseChatReturn {
  /** Full message history (user + assistant turns). */
  messages: ChatMessage[];
  /** True while waiting for a response. */
  loading: boolean;
  /** Error message from the last failed request, or null. */
  error: string | null;
  /** Suggested follow-up prompts returned by the last assistant turn. */
  suggestedPrompts: string[];
  /** Send a new user message. */
  sendMessage: (text: string, context?: UserContext) => Promise<void>;
  /** Clear the conversation history. */
  clearHistory: () => void;
}

const SESSION_ID = Math.random().toString(36).slice(2);

/**
 * Hook for the NexusAI chat widget.
 *
 * Keeps conversation history in memory and sends it with each request
 * so the AI maintains context across turns.
 *
 * @example
 * ```tsx
 * const { messages, loading, sendMessage } = useChat();
 * await sendMessage('What is your pricing?', { currentSection: 'sec-pricing' });
 * ```
 */
export function useChat(): UseChatReturn {
  const [messages,         setMessages]         = useState<ChatMessage[]>([]);
  const [loading,          setLoading]          = useState(false);
  const [error,            setError]            = useState<string | null>(null);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);
  const historyRef = useRef<ChatMessage[]>([]);

  const sendMessage = useCallback(async (text: string, context?: UserContext): Promise<void> => {
    const userMsg: ChatMessage = { role: 'user', content: text };
    const nextHistory = [...historyRef.current, userMsg];
    historyRef.current = nextHistory;
    setMessages([...nextHistory]);
    setLoading(true);
    setError(null);

    try {
      const response: ChatResponse = await api.chat.send({
        message:   text,
        history:   historyRef.current.slice(0, -1), // exclude current message — backend appends it
        context,
        sessionId: SESSION_ID,
      });

      const assistantMsg: ChatMessage = { role: 'assistant', content: response.reply };
      historyRef.current = [...nextHistory, assistantMsg];
      setMessages([...historyRef.current]);
      setSuggestedPrompts(response.suggestedPrompts ?? []);
    } catch (err) {
      setError((err as Error).message || 'Failed to get a response. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearHistory = useCallback(() => {
    historyRef.current = [];
    setMessages([]);
    setSuggestedPrompts([]);
    setError(null);
  }, []);

  return { messages, loading, error, suggestedPrompts, sendMessage, clearHistory };
}
