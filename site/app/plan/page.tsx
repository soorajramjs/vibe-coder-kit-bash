import { Suspense } from "react";
import Planner from "@/components/Planner";

export const metadata = { title: "Plan my app" };

export default function PlanPage() {
  return (
    <Suspense>
      <Planner />
    </Suspense>
  );
}
