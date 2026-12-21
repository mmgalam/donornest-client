import { connection } from "next/server";

export async function CopyrightYear() {
  await connection();
  const year = new Date().getFullYear();

  return <>{year}</>;
}
