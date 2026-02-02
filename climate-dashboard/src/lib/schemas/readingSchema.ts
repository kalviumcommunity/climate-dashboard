import { z } from "zod";

export const readingCreateSchema = z.object({
  stationId: z.string().min(1, "stationId is required"),
  temperature: z.number(),
  humidity: z
    .number()
    .min(0, "Humidity must be between 0 and 100")
    .max(100, "Humidity must be between 0 and 100"),
  airQuality: z
    .number()
    .min(0, "Air quality must be between 0 and 500")
    .max(500, "Air quality must be between 0 and 500"),
  rainfall: z
    .number()
    .min(0, "Rainfall cannot be negative"),
});

export type ReadingCreateInput = z.infer<typeof readingCreateSchema>;


