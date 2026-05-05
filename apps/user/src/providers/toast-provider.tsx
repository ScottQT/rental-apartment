"use client";

import * as React from "react";
import { Toaster } from "sonner";

/** Sonner injects DOM that can differ between SSR and first client paint; render only after mount. */
export function ToastProvider() {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <Toaster richColors position="top-right" />;
}

