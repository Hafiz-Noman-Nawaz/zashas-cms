import Card from "@/components/ui/Card";

const StatCard = ({ label, value, hint }) => (
  <Card className="space-y-2">
    <p className="text-xs uppercase tracking-[0.3em] text-sand-500">{label}</p>
    <p className="text-3xl font-semibold text-ink-900">{value}</p>
    {hint ? <p className="text-sm text-sand-500">{hint}</p> : null}
  </Card>
);

export default StatCard;
