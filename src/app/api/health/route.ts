export async function GET() {
  const has = (name: string) => Boolean(process.env[name]);

  const env = {
    MONGODB_URI: has("MONGODB_URI"),
    BETTER_AUTH_SECRET: has("BETTER_AUTH_SECRET"),
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? null,
    JWT_SECRET: has("JWT_SECRET"),
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? null,
    NEXT_PUBLIC_IMGBB_KEY: has("NEXT_PUBLIC_IMGBB_KEY"),
  };

  let database: { ok: boolean; error?: string } = { ok: false };
  try {
    const { db } = await import("@/lib/mongodb");
    await db.command({ ping: 1 });
    database = { ok: true };
  } catch (error) {
    database = {
      ok: false,
      error: error instanceof Error ? error.message : "unknown",
    };
  }

  return Response.json({ env, database });
}
