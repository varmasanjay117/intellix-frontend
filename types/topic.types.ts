export interface Topic {
  tId: number;
  topicId: string;
  lId: number;
  topicName: string;
  topicDisplayName: string;
  icon?: string;
  sequenceNo: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
}