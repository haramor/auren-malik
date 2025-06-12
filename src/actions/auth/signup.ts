"use server";

import { getUserByEmail } from "@/lib/data/user";
import { db } from "@/lib/db";
import { SignupSchema } from "@/schemas/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";

export default async function signup(values: z.infer<typeof SignupSchema>) {
  const validatedFields = SignupSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid input data" };
  }

  const { email, password } = validatedFields.data;

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    return { error: "Email already in use" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await db.user.create({
    data: {
      email,
      password: hashedPassword,
    },
  });

  return {
    success: "Sign up successful. You now can log into your account.",
  };
}
