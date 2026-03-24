export interface Level {
  lId: number;
  levelId: string;
  cId: number;
  levelName: string;
  levelDisplayName: string;
  icon?: string;
  sequenceNo: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
}
