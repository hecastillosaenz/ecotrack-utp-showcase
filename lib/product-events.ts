export const PRODUCT_EVENTS = [
  "report_started",
  "photo_added",
  "category_confirmed",
  "report_submitted",
  "report_failed",
  "status_viewed",
] as const;
export type ProductEvent = (typeof PRODUCT_EVENTS)[number];
