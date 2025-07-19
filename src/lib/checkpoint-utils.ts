import type { Section } from '@/types/builder';

// Type for checkpoint changes
interface CheckpointChange {
  type: 'update_section' | 'add_section' | 'delete_section' | 'move_section' | 'update_site' | 'update_page';
  target?: string;
  data?: unknown;
  sourceIndex?: number;
  targetIndex?: number;
  description: string;
}

// Type for initial state
interface InitialState {
  sections: Section[];
  title: string;
  slug: string;
  isHomePage: boolean;
}

// Type for stored checkpoint (with timestamp as string)
interface StoredCheckpoint {
  id: string;
  name: string;
  timestamp: string; // ISO string format
  pageId: string;
  pageTitle: string;
  changes: CheckpointChange[];
  initialState?: InitialState;
}

export interface Checkpoint {
  id: string;
  name: string;
  timestamp: Date;
  pageId: string;
  pageTitle: string;
  changes: CheckpointChange[];
  initialState?: InitialState;
}

export class CheckpointManager {
  private siteId: string;
  private storageKey: string;

  constructor(siteId: string) {
    this.siteId = siteId;
    this.storageKey = `checkpoints_${siteId}`;
  }

  // Load checkpoints from localStorage
  loadCheckpoints(): Checkpoint[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (!saved) return [];
      
      const parsed = JSON.parse(saved) as StoredCheckpoint[];
      return parsed.map((cp: StoredCheckpoint) => ({
        ...cp,
        timestamp: new Date(cp.timestamp)
      }));
    } catch (error) {
      console.error('Failed to load checkpoints:', error);
      return [];
    }
  }

  // Save checkpoints to localStorage
  saveCheckpoints(checkpoints: Checkpoint[]): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(checkpoints));
    } catch (error) {
      console.error('Failed to save checkpoints:', error);
    }
  }

  // Add a new checkpoint
  addCheckpoint(checkpoint: Checkpoint): Checkpoint[] {
    const checkpoints = this.loadCheckpoints();
    const updated = [checkpoint, ...checkpoints.slice(0, 9)]; // Keep only last 10
    this.saveCheckpoints(updated);
    return updated;
  }

  // Delete a checkpoint
  deleteCheckpoint(checkpointId: string): Checkpoint[] {
    const checkpoints = this.loadCheckpoints();
    const updated = checkpoints.filter(cp => cp.id !== checkpointId);
    this.saveCheckpoints(updated);
    return updated;
  }

  // Clear all checkpoints
  clearCheckpoints(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.storageKey);
  }

  // Get checkpoint count
  getCheckpointCount(): number {
    return this.loadCheckpoints().length;
  }

  // Check if storage is available
  isStorageAvailable(): boolean {
    if (typeof window === 'undefined') return false;
    
    try {
      const test = '__checkpoint_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
}

// Utility function to create a checkpoint from AI actions
export function createCheckpointFromActions(
  actions: CheckpointChange[],
  description: string,
  pageId: string,
  pageTitle: string,
  initialState?: InitialState
): Checkpoint {
  return {
    id: `checkpoint_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: description,
    timestamp: new Date(),
    pageId,
    pageTitle,
    changes: actions.map((action: CheckpointChange) => ({
      type: action.type,
      target: action.target,
      data: action.data,
      sourceIndex: action.sourceIndex,
      targetIndex: action.targetIndex,
      description: action.type === 'move_section' 
        ? `Moved section from position ${action.sourceIndex} to ${action.targetIndex}`
        : `Modified ${action.type.replace('_', ' ')}`
    })),
    initialState
  };
}

// Utility function to format checkpoint timestamp
export function formatCheckpointTime(timestamp: Date): string {
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return timestamp.toLocaleDateString();
}

// Utility function to check if a checkpoint is the initial state
export function isInitialCheckpoint(checkpoint: Checkpoint): boolean {
  return checkpoint.changes.length === 0;
}

// Utility function to get the initial checkpoint for a page
export function getInitialCheckpoint(checkpoints: Checkpoint[], pageId: string): Checkpoint | null {
  return checkpoints.find(cp => cp.pageId === pageId && isInitialCheckpoint(cp)) || null;
} 