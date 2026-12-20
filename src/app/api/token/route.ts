import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { SignJWT } from "jose";

export async function GET() {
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
    .sign(new TextEncoder().encode(process.env.JWT_SECRET));

  return Response.json({ token });
}