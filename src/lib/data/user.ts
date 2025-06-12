import { db } from "../db";

export async function getUserById(id: string) {
  const user = await db.user.findUnique({
    where: { id },
  });
  return user;
}

export async function getUserByEmail(email: string) {
  const user = await db.user.findUnique({
    where: { email },
  });
  return user;
}
