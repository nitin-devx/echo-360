
import { z } from "zod";

export const createCampaignSchema = z.object({
  eventType: z.string().min(1),
  program: z.string().min(1),
  title: z.string().min(3),
  eventDate: z.string().min(1),
  audience: z.string().min(1),
  registrationGoal: z.number().int().positive(),
  paidBudget: z.number().nonnegative(),
});
