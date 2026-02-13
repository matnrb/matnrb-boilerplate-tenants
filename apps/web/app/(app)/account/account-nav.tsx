"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";

const navItems = [
  { label: "General", href: "/account/general" },
  { label: "Profile", href: "/account/profile" },
  { label: "Team", href: "/account/team" },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <aside className="space-y-6">
      <div className="relative">
        <Input placeholder="Search..." />
      </div>
      <div className="space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Button
              key={item.href}
              asChild
              variant={isActive ? "secondary" : "ghost"}
              className="w-full justify-start"
            >
              <Link href={item.href}>{item.label}</Link>
            </Button>
          );
        })}
      </div>
    </aside>
  );
}
