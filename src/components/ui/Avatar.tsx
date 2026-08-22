import { cn } from "@/lib/utils";

export function Avatar({ name, url, className }: { name: string; url?: string; className?: string }) {
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-xs font-bold text-indigo-700", className)}>{url ? <img src={url} alt={`${name} profile`} className="h-full w-full object-cover" /> : initials}</span>;
}
