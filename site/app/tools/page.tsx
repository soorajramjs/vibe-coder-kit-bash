import { Suspense } from "react";
import Browse from "@/components/Browse";
import { browseData } from "@/lib/catalog";

export const metadata = { title: "Browse tools" };

export default function ToolsPage() {
  return (
    <Suspense>
      <Browse {...browseData()} />
    </Suspense>
  );
}
