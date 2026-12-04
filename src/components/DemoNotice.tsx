import { DEMO_DATA_NOTICE } from "@/config/benchmarks";

export function DemoNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/10 px-4 py-1.5 text-sm font-medium text-orange ${className}`}>
      <span aria-hidden>●</span> {DEMO_DATA_NOTICE}
    </p>
  );
}
