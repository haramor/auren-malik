"use server";

import { signIn } from "@/lib/auth";
import { LoginSchema } from "@/schemas/auth";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { AuthError } from "next-auth";
import { getUserByEmail } from "@/lib/data/user";
import { z } from "zod";

export default async function login(values: z.infer<typeof LoginSchema>) {
  const validatedFields = LoginSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid input data" };
  }

  const { email, password } = validatedFields.data;

  const existingUser = await getUserByEmail(email);

  if (!existingUser || !existingUser.email) {
    return { error: "Email does not exist" };
  }

  if (!existingUser.password) {
    return { error: "Please log in with Google" };
  }

  try {
    // If user exists, try to sign in
    await signIn("credentials", {
      email,
      password,
      redirectTo: `${DEFAULT_LOGIN_REDIRECT}?initialSignIn=true`,
    });

    return { success: "User logged in" };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          // At this point we know the user exists, so it must be an incorrect password
          return { error: "Invalid password" };
        default:
          return { error: "Authentication error: " + error.type };
      }
    }

    // Apparently needed for NEXT_REDIRECT to redirect the user
    throw error;
  }
}
