import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { isLoggedIn } from "@/lib/authGate";

export const Route = createFileRoute("/_guard")({
  ssr: false,
  beforeLoad: () => {
    if (!isLoggedIn()) throw redirect({ to: "/login" });
  },
  component: GuardLayout,
});

function GuardLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}