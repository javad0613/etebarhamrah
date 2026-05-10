import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ExternalLink, X, Eye } from "lucide-react";

/**
 * Build version indicator banner.
 * - Visible only to admin users.
 * - Detects whether the current page is the Lovable preview (un-published changes)
 *   or the published build, and shows the embedded BUILD_TIME.
 * - Provides a one-click link to open the Lovable publish dialog.
 */


const DISMISS_KEY = "build_banner_dismissed_at";
const ENV_OVERRIDE_KEY = "build_banner_env_override";

type Env = "preview" | "published" | "local";

const detectEnv = (): Env => {
  if (typeof window === "undefined") return "published";
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return "local";
  if (host.includes("id-preview--") || host.includes("lovableproject.com")) {
    return "preview";
  }
  return "published";
};

export const BuildVersionBanner = () => {
  const { isAdmin } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [realEnv] = useState<Env>(() => detectEnv());
  const [override, setOverride] = useState<Env | null>(() => {
    if (typeof window === "undefined") return null;
    const v = localStorage.getItem(ENV_OVERRIDE_KEY);
    return v === "preview" || v === "published" || v === "local" ? v : null;
  });
  const env: Env = override ?? realEnv;

  useEffect(() => {
    const ts = localStorage.getItem(DISMISS_KEY);
    if (ts) {
      // re-show after 1 hour
      const ageMs = Date.now() - parseInt(ts, 10);
      if (ageMs < 60 * 60 * 1000) setDismissed(true);
    }
  }, []);

  if (!isAdmin || dismissed) return null;

  const buildTime = (() => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return new Date(__BUILD_TIME__).toLocaleString("fa-IR");
    } catch {
      return "نامشخص";
    }
  })();

  const isPreview = env === "preview";

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setDismissed(true);
  };

  const cycleOverride = () => {
    // Cycle: real -> preview -> published -> local -> real
    const order: (Env | null)[] = [null, "preview", "published", "local"];
    const currentIdx = order.indexOf(override);
    const next = order[(currentIdx + 1) % order.length];
    if (next === null) {
      localStorage.removeItem(ENV_OVERRIDE_KEY);
    } else {
      localStorage.setItem(ENV_OVERRIDE_KEY, next);
    }
    setOverride(next);
  };


};