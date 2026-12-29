import { BackToDashboard } from "@/components/back-to-dashboard";

export default function AdminLayout({ children }: LayoutProps<"/[locale]/admin">) {
  return (
    <>
      <BackToDashboard />
      {children}
    </>
  );
}
