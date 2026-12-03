import rawCatalog from "./catalog.json";
import type { StudioModel } from "./types";
import { specialModels } from "./special-models";
export const catalog: StudioModel[] = rawCatalog;
export const categories = [
  {
    id: "image",
    name: "Image Studio",
    short: "Images",
    description: "Turn your imagination into an image.",
  },
  { id: "video", name: "Video Studio", short: "Video", description: "Set your ideas in motion." },
  {
    id: "image-to-video",
    name: "Image to Video",
    short: "Image to video",
    description: "Give a still image a new dimension.",
  },
  {
    id: "edit",
    name: "AI Editing",
    short: "Image editing",
    description: "Reimagine, refine, and transform your images.",
  },
  {
    id: "video-edit",
    name: "Video Editing",
    short: "Video editing",
    description: "Transform and enhance your footage.",
  },
  {
    id: "audio",
    name: "Audio Studio",
    short: "Audio",
    description: "Create a voice, a sound, a soundtrack.",
  },
  {
    id: "lip-sync",
    name: "Lip Sync",
    short: "Lip sync",
    description: "Bring voice and expression together.",
  },
  {
    id: "motion",
    name: "Motion Control",
    short: "Motion",
    description: "Direct the movement in your scene.",
  },
  {
    id: "recast",
    name: "Recast Studio",
    short: "Recast",
    description: "Recast your scene with a new subject.",
  },
] as const;
export function modelsFor(category: string) {
  return [...catalog, ...specialModels].filter((m) => m.category === category);
}
export function defaultInputs(model: StudioModel): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(model.inputs)
      .filter(([, f]) => f.default !== undefined)
      .map(([k, f]) => [k, f.default]),
  );
}
export function validateDraft(model: StudioModel, inputs: Record<string, unknown>): string | null {
  for (const key of model.required) {
    const value = inputs[key];
    if (
      value === undefined ||
      value === null ||
      value === "" ||
      (typeof value === "string" && !value.trim()) ||
      (Array.isArray(value) && !value.length)
    )
      return `${model.inputs[key]?.title || key} is required.`;
  }
  for (const [key, field] of Object.entries(model.inputs)) {
    const value = inputs[key];
    if (value === undefined || value === "") continue;
    if (field.enum && !field.enum.includes(value))
      return `Choose a supported ${field.title || key}.`;
    if (typeof value === "number") {
      const min = field.minimum ?? field.minValue,
        max = field.maximum ?? field.maxValue;
      if (
        !Number.isFinite(value) ||
        (min !== undefined && value < min) ||
        (max !== undefined && value > max)
      )
        return `${field.title || key} is outside the supported range.`;
    }
    if (typeof value === "string") {
      if (field.minLength !== undefined && value.length < field.minLength)
        return `${field.title || key} is too short.`;
      if (field.maxLength !== undefined && value.length > field.maxLength)
        return `${field.title || key} is too long.`;
    }
  }
  return null;
}
