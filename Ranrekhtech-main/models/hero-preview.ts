import { Schema } from "mongoose";
export interface HeroPreview {
  caption: string; workspace: string; heading: string; search: string;
  navigation: string[]; chartTitle: string; chartLabels: string[]; chartValues: number[];
  metrics: { label: string; value: string; detail: string }[];
  activityTitle: string; activities: { title: string; detail: string; status: string }[];
  workflowTitle: string; workflow: string[];
  assistantTitle: string; assistantQuestion: string; assistantAnswer: string;
}
const options = { _id: false, strict: "throw" as const };
const short = { type: String, maxlength: 300, default: "" };
export const heroPreviewSchema = new Schema<HeroPreview>({
  caption: short, workspace: short, heading: short, search: short,
  navigation: { type: [String], default: [], validate: (v: string[]) => v.length <= 8 && v.every(s => s.length <= 100) },
  chartTitle: short, chartLabels: { type: [String], default: [], validate: (v: string[]) => v.length <= 12 && v.every(s => s.length <= 40) },
  chartValues: { type: [Number], default: [], validate: (v: number[]) => v.length <= 12 && v.every(n => Number.isFinite(n) && n >= 0 && n <= 100) },
  metrics: { type: [new Schema({ label: short, value: short, detail: short }, options)], default: [], validate: (v: unknown[]) => v.length <= 4 },
  activityTitle: short,
  activities: { type: [new Schema({ title: short, detail: short, status: short }, options)], default: [], validate: (v: unknown[]) => v.length <= 4 },
  workflowTitle: short, workflow: { type: [String], default: [], validate: (v: string[]) => v.length <= 4 && v.every(s => s.length <= 100) },
  assistantTitle: short, assistantQuestion: short, assistantAnswer: { type: String, maxlength: 1000, default: "" },
}, options);