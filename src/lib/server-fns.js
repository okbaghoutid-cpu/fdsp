import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/* حساب الإدارة الوحيد — التحقق يتم على الخادم حتى لا تظهر كلمة المرور في المتصفح */
const ADMIN_USERNAME = "okba";
const ADMIN_PASSWORD = "fdsp042026";

export const verifyLogin = createServerFn({ method: "POST" })
  .validator(
    z.object({
      username: z.string().min(1).max(64),
      password: z.string().min(1).max(128),
    }),
  )
  .handler(({ data }) => ({
    ok:
      data.username.trim().toLowerCase() === ADMIN_USERNAME &&
      data.password === ADMIN_PASSWORD,
  }));