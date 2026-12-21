import { privatePage } from "@/lib/site";

export const metadata = privatePage("Account");

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
