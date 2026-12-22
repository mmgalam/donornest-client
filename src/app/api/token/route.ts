import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { SignJWT } from "jose";

export async function GET() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return Response.json(
      { message: "JWT secret is not configured" },
      { status: 500 },
    );
  }

  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const user = session.user as typeof session.user & {
    role?: string;
    status?: string;
  };

  const token = await new SignJWT({
    email: user.email,
    role: user.role ?? "donor",
    status: user.status ?? "active",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(secret));

  return Response.json({ token }, { headers: { "Cache-Control": "no-store" } });
}
