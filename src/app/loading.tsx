export default function Loading() {
  return <main className="min-h-screen bg-[#f7f8fc] p-6 lg:pl-80"><div className="mx-auto max-w-[1320px] animate-pulse"><div className="h-8 w-48 rounded-lg bg-slate-200" /><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-36 rounded-2xl border bg-white" />)}</div><div className="mt-6 h-80 rounded-2xl border bg-white" /></div></main>;
}
