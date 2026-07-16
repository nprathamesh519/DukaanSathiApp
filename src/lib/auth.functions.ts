import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const emailPasswordSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(6).max(72),
});

export const createConfirmedEmailUser = createServerFn({ method: "POST" })
  .validator((data) => emailPasswordSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    return { ok: true, userId: created.user.id };
  });
