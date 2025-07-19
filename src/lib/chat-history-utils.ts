export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  checkpointId?: string;
}

// Type for stored chat message (with timestamp as string)
interface StoredChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string; // ISO string format
  checkpointId?: string;
}

// Type for page history in storage
type PageHistory = StoredChatMessage[];

// Type for the entire storage structure
interface ChatHistoryStorage {
  [pageId: string]: PageHistory;
}

export class ChatHistoryManager {
  private siteId: string;
  private storageKey: string;

  constructor(siteId: string) {
    this.siteId = siteId;
    this.storageKey = `chat_history_${siteId}`;
  }

  // Load chat history for a specific page
  loadChatHistory(pageId: string): ChatMessage[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return [];

      const allHistory = JSON.parse(stored) as ChatHistoryStorage;
      const pageHistory = allHistory[pageId] || [];
      
      // Convert timestamps back to Date objects
      return pageHistory.map((msg: StoredChatMessage) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    } catch (error) {
      console.error('Failed to load chat history:', error);
      return [];
    }
  }

  // Save chat history for a specific page
  saveChatHistory(pageId: string, messages: ChatMessage[]): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      const allHistory = stored ? JSON.parse(stored) as ChatHistoryStorage : {} as ChatHistoryStorage;
      
      // Convert Date objects to strings for storage
      const messagesForStorage = messages.map(msg => ({
        ...msg,
        timestamp: msg.timestamp.toISOString()
      }));
      
      allHistory[pageId] = messagesForStorage;
      localStorage.setItem(this.storageKey, JSON.stringify(allHistory));
    } catch (error) {
      console.error('Failed to save chat history:', error);
    }
  }

  // Add a new message to the chat history
  addMessage(pageId: string, message: ChatMessage): ChatMessage[] {
    const currentHistory = this.loadChatHistory(pageId);
    const updatedHistory = [...currentHistory, message];
    this.saveChatHistory(pageId, updatedHistory);
    return updatedHistory;
  }

  // Clear chat history for a specific page
  clearChatHistory(pageId: string): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return;

      const allHistory = JSON.parse(stored) as ChatHistoryStorage;
      delete allHistory[pageId];
      localStorage.setItem(this.storageKey, JSON.stringify(allHistory));
    } catch (error) {
      console.error('Failed to clear chat history:', error);
    }
  }

  // Clear all chat history for the site
  clearAllChatHistory(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Failed to clear all chat history:', error);
    }
  }

  // Get all page IDs that have chat history
  getPagesWithHistory(): string[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return [];

      const allHistory = JSON.parse(stored) as ChatHistoryStorage;
      return Object.keys(allHistory);
    } catch (error) {
      console.error('Failed to get pages with history:', error);
      return [];
    }
  }

  // Get the number of messages for a specific page
  getMessageCount(pageId: string): number {
    const history = this.loadChatHistory(pageId);
    return history.length;
  }

  // Get the total number of messages across all pages
  getTotalMessageCount(): number {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return 0;

      const allHistory = JSON.parse(stored) as ChatHistoryStorage;
      return Object.values(allHistory).reduce((total: number, pageHistory: PageHistory) => {
        return total + pageHistory.length;
      }, 0);
    } catch (error) {
      console.error('Failed to get total message count:', error);
      return 0;
    }
  }
}

// Utility function to create a chat message
export function createChatMessage(
  role: "user" | "assistant",
  content: string,
  checkpointId?: string
): ChatMessage {
  return {
    id: Date.now().toString(),
    role,
    content,
    timestamp: new Date(),
    checkpointId,
  };
}

// Utility function to format timestamp for display
export function formatChatTime(timestamp: Date): string {
  return timestamp.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
} 