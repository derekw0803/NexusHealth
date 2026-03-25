/** Chat API types for the NexusAI assistant. */

/** A single message in the conversation history. */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** Optional user context passed with a chat request. */
export interface UserContext {
  hospitalName?: string;
  role?: string;
  currentSection?: string;
}

/** Request body for POST /api/chat. */
export interface ChatRequest {
  message: string;
  history?: ChatMessage[];
  context?: UserContext;
  sessionId?: string;
}

/** Response from POST /api/chat. */
export interface ChatResponse {
  reply: string;
  suggestedPrompts?: string[];
  toolsUsed?: string[];
  sessionId?: string;
}
