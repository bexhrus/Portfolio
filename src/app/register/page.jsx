import { Suspense } from "react";
import AccountAccess from "@/components/order-ui/AccountAccess";

export const metadata = { title: "Ro‘yxatdan o‘tish", robots: { index: false, follow: false } };

export default function Page() {
  return <Suspense><AccountAccess mode="register" /></Suspense>;
}
