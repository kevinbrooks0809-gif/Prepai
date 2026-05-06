"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut, History, Settings, Home } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import type { UserProfile } from "@/types";
import ProModal from "./ProModal";

interface DashboardNavProps {
  user: User;
  profile: UserProfile | null;
}

export default function DashboardNav({ user, profile }: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [showProModal, setShowProModal] = useState(false);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const isPro = profile?.subscription_status === "pro";

  return (
    <>
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/home" className="text-xl font-semibold text-gray-900">
            prep<span className="text-[#1a56db]">.ai</span>
          </Link>

          <div className="flex items-center gap-1">
            <NavLink href="/home" active={pathname === "/home"}>
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </NavLink>
            <NavLink href="/history" active={pathname === "/history"}>
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">History</span>
            </NavLink>
            <NavLink href="/settings" active={pathname === "/settings"}>
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </NavLink>

            {!isPro && (
              <button
                onClick={() => setShowProModal(true)}
                className="ml-2 text-xs bg-[#1a56db] text-white px-3 py-1.5 rounded-full font-medium hover:bg-blue-700 transition-colors"
              >
                Upgrade
              </button>
            )}

            <button
              onClick={handleLogout}
              className="ml-2 p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-50"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <ProModal isOpen={showProModal} onClose={() => setShowProModal(false)} />
    </>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-blue-50 text-[#1a56db]"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      {children}
    </Link>
  );
}
