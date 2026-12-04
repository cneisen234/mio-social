import "server-only";

// Google reCAPTCHA v3, the server half: checks a token from the browser and its
// score. The browser half loads in app/layout.tsx. Keys live in .env.local.
// Nothing calls this yet, because the site has no forms.

export async function verifyRecaptcha(token: string, action: string): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret || !token) return false;

  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
  });
  const data = (await res.json()) as { success: boolean; score?: number; action?: string };
  const minScore = Number(process.env.RECAPTCHA_MIN_SCORE || "0.5");
  return data.success && data.action === action && (data.score ?? 0) >= minScore;
}
