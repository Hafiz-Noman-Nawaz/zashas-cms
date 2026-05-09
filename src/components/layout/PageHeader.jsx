const PageHeader = ({ title, description, action }) => (
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h2 className="text-2xl font-semibold text-ink-900">{title}</h2>
      {description ? (
        <p className="mt-1 text-sm text-sand-600">{description}</p>
      ) : null}
    </div>
    {action ? <div>{action}</div> : null}
  </div>
);

export default PageHeader;
