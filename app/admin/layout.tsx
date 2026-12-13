import type { ReactNode } from "react";
import { Suspense } from "react";
import OwnerOperationsNavigation from "../../components/OwnerOperationsNavigation";

export default function AdminLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <OwnerOperationsNavigation />
      </Suspense>

      {children}
    </>
  );
}
