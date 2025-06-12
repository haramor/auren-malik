"use client";

import { signIn } from "next-auth/react";

import { FcGoogle } from "react-icons/fc";
import { Button } from "../ui/button";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";

interface SocialProps {
  type?: "login" | "signup";
  disabled?: boolean;
}

export default function Social({
  type = "login",
  disabled = false,
}: SocialProps) {
  const onClick = () => {
    signIn("google", {
      callbackUrl: `${DEFAULT_LOGIN_REDIRECT}?initialSignIn=true`,
    });
  };

  return (
    <>
      <div className="w-full">
        <Button
          size="lg"
          className="w-full mb-4"
          variant="outline"
          disabled={disabled}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClick();
          }}
        >
          <FcGoogle className="scale-[120%]" />
          <div>{type === "login" ? "Log in" : "Sign up"} with Google</div>
        </Button>
      </div>
    </>
  );
}
