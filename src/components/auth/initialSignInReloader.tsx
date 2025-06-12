"use client";

import { useEffect } from "react";

export default function InitialSignInReloader() {
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);

    if (searchParams.get("initialSignIn") === "true") {
      searchParams.delete("initialSignIn");
      let newUrl = `${window.location.pathname}`;
      if (searchParams.size > 0) {
        newUrl = `${window.location.pathname}?${searchParams.toString()}`;
      }

      window.history.replaceState(null, "", newUrl);
      window.location.reload();
    }
  }, []);

  return <div className="w-0 h-0 hidden" />;
}
