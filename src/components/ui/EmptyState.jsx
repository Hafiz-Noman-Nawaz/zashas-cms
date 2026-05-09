const EmptyState = ({ title, description }) => (
  <div className="rounded-3xl border border-dashed border-sand-200 bg-sand-50 p-6 text-center">
    <p className="text-lg font-semibold text-ink-900">{title}</p>
    <p className="mt-2 text-sm text-sand-600">{description}</p>
  </div>
);

export default EmptyState;
