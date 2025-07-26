import type { Page } from "@/types/builder";
import type { Checkpoint } from "@/lib/checkpoint-utils";
import type { ChatMessage } from "@/lib/chat-history-utils";

export interface Message extends ChatMessage {
  checkpoint?: Checkpoint;
  image?: string;
  thinking?: string;
}

export interface AISidebarProps {
  siteId: string;
  pages: Page[];
  currentPage: Page | null;
  onSiteUpdate?: () => void;
  onPageSelect?: (pageId: string) => void;
}
