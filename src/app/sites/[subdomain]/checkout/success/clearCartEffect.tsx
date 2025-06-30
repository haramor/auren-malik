"use client";

import { useEffect } from "react";

export default function ClearCartEffect() {
  useEffect(() => {
    // Clear the cart after successful payment
    localStorage.removeItem("cart_items");
  }, []);

  return null;
}
