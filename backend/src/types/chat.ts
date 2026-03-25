/**
 * Chat domain types for the NexusAI chat endpoint.
 */

/** A single message in the chat conversation. */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** User context carried across chat turns. */
export interface UserContext {
  type?: 'hospital' | 'patient' | 'investor' | 'general';
  [key: string]: unknown;
}

/** Persisted memory map (key → value strings). */
export type ChatMemory = Record<string, string>;

/** Request body for POST /api/chat. */
export interface ChatRequest {
  messages: ChatMessage[];
  userContext?: UserContext;
  memory?: ChatMemory;
}

/** A tool execution result surfaced to the frontend. */
export interface ToolResult {
  tool: string;
  input: Record<string, unknown>;
  result: unknown;
}

/** Response body from POST /api/chat. */
export interface ChatResponse {
  ok: boolean;
  reply: string;
  toolResults: ToolResult[];
  suggestedPrompts: string[];
  updatedContext: UserContext;
  updatedMemory: ChatMemory;
  _fallback?: boolean;
}
