export function ConfidenceBadge({ value }: { value: number }) {
  const level = value >= 80 ? "high" : value >= 50 ? "moderate" : "low";
  const text = level === "high" ? "High" : level === "moderate" ? "Moderate" : "Low";
  return (
    <span className={`badge ${level}`} title="Based on log count, field completeness, and AI confidence.">
      Confidence: {text} ({value.toFixed(0)})
    </span>
  );
}
