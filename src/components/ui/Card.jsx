import { cn } from "@/lib/utils";

const Card = ({ className, ...props }) => (
  <div
    className={cn(
      "rounded-3xl border border-sand-200 bg-white/90 p-6 shadow-card",
      className
    )}
    {...props}
  />
);

export default Card;
