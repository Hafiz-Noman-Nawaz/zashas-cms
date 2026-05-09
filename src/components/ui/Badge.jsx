import { cn } from "@/lib/utils";

const tones = {
  default: "bg-sand-100 text-sand-700",
  success: "bg-jade-500/15 text-jade-600",
  warning: "bg-ember-500/15 text-ember-600"
};

const Badge = ({ tone = "default", className, ...props }) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
      tones[tone],
      className
    )}
    {...props}
  />
);

export default Badge;
