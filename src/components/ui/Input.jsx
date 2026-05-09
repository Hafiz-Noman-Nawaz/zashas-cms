import { cn } from "@/lib/utils";

const Input = ({ label, error, className, ...props }) => (
  <label className="flex flex-col gap-2 text-sm text-ink-900">
    {label ? <span className="text-xs uppercase tracking-[0.3em]">{label}</span> : null}
    <input
      className={cn(
        "rounded-2xl border border-sand-200 bg-white px-4 py-2 text-sm text-ink-900 shadow-sm focus:border-ink-900/40 focus:outline-none",
        className
      )}
      {...props}
    />
    {error ? <span className="text-xs text-ember-600">{error}</span> : null}
  </label>
);

export default Input;
