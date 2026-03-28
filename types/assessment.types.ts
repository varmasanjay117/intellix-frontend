export type ComplexityLevel = "low" | "medium" | "high";

export interface Assessment {
  id: string;
  title: string;
  description: string;
  tags: string[];
  questionCount: number;
  durationMinutes: number;
  complexity: ComplexityLevel;
}
