
export interface KeywordItem {
  id: string;
  text: string;
  createdAt: number;
}

export interface ProcessingStats {
  originalCount: number;
  cleanedCount: number;
  removedCount: number;
}
