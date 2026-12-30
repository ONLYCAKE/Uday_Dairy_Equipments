import en from "./en.json";
import gu from "./gu.json";

export type Locale = "en" | "gu";

export function getDictionary(locale: Locale = "en") {
  return locale === "gu" ? gu : en;
}

export const GU_DICT = gu;
export const EN_DICT = en;
