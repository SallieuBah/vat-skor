import { DEMO_DATA_NOTICE } from "@/config/benchmarks";

export function DemoNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/10 px-4 py-1.5 text-sm font-medium text-orange ${className}`}>
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-orange" />
      </span>
      {DEMO_DATA_NOTICE}
    </p>
  );
}
