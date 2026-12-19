import { useEffect } from "react";
import { DARK_THEME, LIGHT_THEME } from "../services/constants";

export function useTheme() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme = media.matches ? DARK_THEME : LIGHT_THEME;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
}
