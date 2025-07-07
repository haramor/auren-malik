"use client";

import { useEffect } from "react";

export default function ClearCartEffect() {
  useEffect(() => {
    // Clear legacy global cart
    localStorage.removeItem("cart_items");

    // Clear all secure cart keys (site-specific or global)
    Object.keys(localStorage)
      .filter((key) => key.startsWith("secure_cart_items"))
      .forEach((key) => localStorage.removeItem(key));

    // Notify other tabs/components that cart was cleared
    window.dispatchEvent(
      new CustomEvent("cartUpdated", {
        detail: {},
      })
    );
  }, []);

  return null;
}
