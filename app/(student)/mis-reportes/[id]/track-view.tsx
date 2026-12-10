"use client";

import { useEffect } from "react";
import { logProductEvent } from "@/lib/product-events-action";

export function TrackView() {
  useEffect(() => {
    void logProductEvent(crypto.randomUUID(), "status_viewed").catch(() => {});
  }, []);
  return null;
}
