import type messages from "../../messages/en.json";
import type { Locale } from "./routing";

// Makes TypeScript catch a misspelled wording key, like t("sermon").
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
