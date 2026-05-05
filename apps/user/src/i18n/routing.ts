import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["vi", "en"],
  defaultLocale: "vi",
  localePrefix: "as-needed",
  /** Không dùng Accept-Language / cookie để đoán locale — luôn ưu tiên tiếng Việt cho URL không có prefix. */
  localeDetection: false,
});
