"use client";
import Link from "next/link";
import { navFor } from "@/components/Shell";
import { Title } from "@/components/ui";
import { SITE_URL } from "@/lib/config";
import { useSession } from "@/lib/session";

export default function MorePage() {
  const { user } = useSession();
  if (!user) return null;
  return (
    <>
      <Title>More</Title>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {navFor(user.role).map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="panel flex min-h-16 items-center gap-3 font-bold">
              <Icon className="text-river" aria-hidden="true" /> {label}
            </Link>
          </li>
        ))}
      </ul>
      <a href={SITE_URL} target="_blank" rel="noreferrer" className="btn btn-line mt-4 w-full">
        View website
      </a>
    </>
  );
}
