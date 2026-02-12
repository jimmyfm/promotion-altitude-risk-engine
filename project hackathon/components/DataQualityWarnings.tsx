export function DataQualityWarnings({ flags }: { flags: string[] }) {
  if (!flags || flags.length === 0) return <small className="note">No critical data quality warnings.</small>;
  return (
    <div className="card">
      <h4>Data Quality Warnings</h4>
      <ul className="warn-list">
        {flags.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </div>
  );
}
