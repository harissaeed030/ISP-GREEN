import { z } from "zod";
export const customerInput = z.object({
  name: z.string().trim().min(1).max(120), phone: z.string().trim().max(30).optional(), email: z.string().email().max(254).optional(),
  address: z.string().trim().max(300).optional(), packageId: z.number().int().positive().nullable().optional(),
  pppoeUsername: z.string().regex(/^[A-Za-z0-9._-]{3,64}$/).optional(),
}).strict();
export const packageInput = z.object({ name: z.string().trim().min(1).max(80), speedDownKbps: z.number().int().positive(), speedUpKbps: z.number().int().positive(), priceMinor: z.number().int().min(0), active: z.boolean().optional() }).strict();
