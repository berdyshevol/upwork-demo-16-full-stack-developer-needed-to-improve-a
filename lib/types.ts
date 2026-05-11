export type Plan = "free" | "pro";

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  plan: Plan;
  stripeCustomerId?: string;
};

export type DocStatus = "processing" | "done" | "failed";

export type Summary = {
  title: string;
  keyPoints: string[];
  actionItems: string[];
  mock: boolean;
  longForm?: boolean;
};

export type Document = {
  id: string;
  userId: string;
  filename: string;
  size: number;
  status: DocStatus;
  text: string;
  summary: Summary | null;
  error?: string;
  createdAt: number;
};
