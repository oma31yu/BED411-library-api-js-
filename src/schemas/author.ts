import { z } from "zod";

export const createAuthorSchema = z.object({
  name: z.string().trim().min(1, "name хоосон байна"),
  email: z.string().trim().email("email буруу байна")
}).strict();

export type CreateAuthor = z.infer<typeof createAuthorSchema>;