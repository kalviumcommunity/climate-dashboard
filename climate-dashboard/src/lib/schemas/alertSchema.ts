import { z } from "zod";

export const alertCreateSchema = z.object({
  stationId: z.string().min(1, "stationId is required"),
  type: z.enum(["temperature", "rainfall", "airQuality"]),
  threshold: z
    .number()
    .min(0, "Threshold cannot be negative"),
  currentValue: z
    .number()
    .min(0, "Current value cannot be negative"),
});

export const alertUpdateSchema = z.object({
  status: z.enum(["active", "resolved", "acknowledged"]),
});

export type AlertCreateInput = z.infer<typeof alertCreateSchema>;
export type AlertUpdateInput = z.infer<typeof alertUpdateSchema>;


