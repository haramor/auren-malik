import * as z from "zod";

export const LoginSchema = z.object({
  email: z.string().email({ message: "Email is required" }),
  password: z.string().min(1, {
    message: "Password is required",
  }),
});

export const SignupSchema = z.object({
  email: z.string().email({ message: "Email is required" }),
  password: z.string().min(10, {
    message: "Password must be at least 10 characters long",
  }),
});