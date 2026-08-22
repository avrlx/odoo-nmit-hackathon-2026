"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDayflow } from "@/components/providers/DayflowProvider";

export default function Home() {
  const { ready, currentUser } = useDayflow();
  const router = useRouter();
  useEffect(() => { if (ready) router.replace(currentUser ? (currentUser.role === "admin" ? "/admin" : "/dashboard") : "/login"); }, [currentUser, ready, router]);
  return <div className="min-h-screen bg-[#f7f8fc]" />;
}
