"use client";

import { Form } from "../ui/form";
import { z } from "zod";
import { LoginSchema } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import TextInputFormField from "../form/textInputFormField";
import { useForm } from "react-hook-form";
import CardWrapper from "./cardWrapper";
import { Button } from "../ui/button";
import Social from "./social";
import { Separator } from "../ui/separator";
import { useState, useTransition } from "react";
import login from "@/actions/auth/login";
import FormError from "../form/formError";
import FormSuccess from "../form/formSuccess";
import signup from "@/actions/auth/signup";

export default function SignupForm() {
  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [formSuccess, setFormSuccess] = useState<string | undefined>(undefined);

  const onSubmit = async (data: z.infer<typeof LoginSchema>) => {
    startTransition(async () => {
      signup(data).then((result) => {
        if (result.error) {
          setFormError(result.error);
        } else {
          setFormSuccess(result.success);
        }
      });
    });
  };

  return (
    <CardWrapper
      headerMainLabel="Create an account"
      backButtonLabel="Already have an account?"
      backButtonHref="/auth/login"
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 text-sm mt-6"
        >
          <TextInputFormField
            name="email"
            label="Email"
            control={form.control}
            placeholder="name@example.com"
            disabled={isPending}
          />
          <TextInputFormField
            name="password"
            label="Password"
            control={form.control}
            type="password"
            placeholder="••••••••••"
            disabled={isPending}
          />
          <FormError message={formError} />
          <FormSuccess message={formSuccess} />
          <div className="mt-6 space-y-4">
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-secondary to-secondary/80"
              variant="secondary"
              size="lg"
              disabled={isPending}
            >
              Sign up
            </Button>
            <Separator />
            <Social type="signup" disabled={isPending} />
          </div>
        </form>
      </Form>
    </CardWrapper>
  );
}
