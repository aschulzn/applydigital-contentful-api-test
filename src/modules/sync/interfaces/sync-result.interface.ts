export interface SyncResult {
  success: boolean;
  totalFetched: number;
  totalUpserted: number;
  totalSkipped: number;
  lastProductUpdatedAt: Date | null;
  duration: number;
  timestamp: Date;
}
