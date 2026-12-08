import { z } from "zod";
const tone = z.enum(["strong", "average", "weak", "neutral"]);
export const comparisonSchema = z.object({
  cornerLabel: z.string().trim().min(1).max(150),
  columns: z.array(z.object({ label: z.string().trim().min(1).max(150), featured: z.boolean() }).strict()).min(2).max(8),
  rows: z.array(z.object({ label: z.string().trim().min(1).max(150), cells: z.array(z.object({ text: z.string().trim().min(1).max(300), tone }).strict()).min(2).max(8) }).strict()).min(1).max(20),
  legend: z.array(z.object({ tone, label: z.string().trim().min(1).max(150) }).strict()).max(4),
  note: z.string().trim().max(1500),
}).strict().superRefine((data, context) => {
  if (data.columns.filter(c => c.featured).length > 1) context.addIssue({ code: "custom", path: ["columns"], message: "Highlight only one company column." });
  data.rows.forEach((row, index) => { if (row.cells.length !== data.columns.length) context.addIssue({ code: "custom", path: ["rows", index, "cells"], message: "Every row must have a cell for each company." }); });
});
export type Comparison = z.infer<typeof comparisonSchema>;
