export interface ModelInput {
  type?: string;
  title?: string;
  description?: string;
  enum?: unknown[];
  default?: unknown;
  minimum?: number;
  maximum?: number;
  minValue?: number;
  maxValue?: number;
  minLength?: number;
  maxLength?: number;
  items?: unknown;
}
export interface StudioModel {
  id: string;
  name: string;
  endpoint: string;
  category: string;
  provider: string;
  description: string;
  inputs: Record<string, ModelInput>;
  required: string[];
  referenceCost: number | null;
}
export interface Draft {
  id: string;
  modelId: string;
  category: string;
  prompt: string;
  inputs: Record<string, unknown>;
  createdAt: string;
  status: "draft";
}
export interface Asset {
  id: string;
  name: string;
  type: string;
  size: number;
  blob: Blob;
  createdAt: string;
}
export interface Workflow {
  id: string;
  name: string;
  steps: { modelId: string; prompt: string }[];
  createdAt: string;
}
