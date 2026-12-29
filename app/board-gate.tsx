"use client";

import { lazy, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { isBoardRoute } from "./board-route";

// The Board pulls in every question bank, the progress code and the drawer. Loading it here only on the
// home route keeps /about, /notes and the other content pages light (issue #145).
const QuizSelector = lazy(() => import("./quiz-selector"));

export default function BoardGate() {
  const pathname = usePathname();
  const params = useSearchParams();
  if (!isBoardRoute(pathname, params)) return null;
  return (
    <Suspense fallback={null}>
      <QuizSelector />
    </Suspense>
  );
}
