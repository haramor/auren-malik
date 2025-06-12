import { db } from "../db";

export async function getAccountByUserId(userId: string) {
  const account = await db.account.findFirst({
    where: { userId },
  });
  return account;
}
