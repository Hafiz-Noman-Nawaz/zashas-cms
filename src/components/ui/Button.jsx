import { cn } from "@/lib/utils";

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-ink-900/30";

const variants = {
  primary: "bg-ink-900 text-sand-50 hover:bg-ink-900/90",
  outline: "border border-ink-900/20 text-ink-900 hover:bg-sand-100",
  ghost: "text-ink-900 hover:bg-sand-100"
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm"
};

const Button = ({
  variant = "primary",
  size = "md",
  className,
  ...props
}) => (
  <button
    className={cn(baseStyles, variants[variant], sizes[size], className)}
    {...props}
  />
);

export default Button;
