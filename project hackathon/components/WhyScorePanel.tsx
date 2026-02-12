export function WhyScorePanel({ explanation }: { explanation: any }) {
  if (!explanation) return null;
  return (
    <details className="card">
      <summary>Why this score?</summary>
      <h4>Top Positive Contributors</h4>
      <ul>
        {(explanation.top_positive || []).map((x: any, idx: number) => (
          <li key={idx}>{x.factor}: {x.delta} ({x.note})</li>
        ))}
      </ul>
      <h4>Top Negative Contributors</h4>
      <ul>
        {(explanation.top_negative || []).map((x: any, idx: number) => (
          <li key={idx}>{x.factor}: {x.delta} ({x.note})</li>
        ))}
      </ul>
      <h4>Task Alignment Notes</h4>
      <ul>
        {(explanation.task_alignment_notes || []).map((n: string, idx: number) => <li key={idx}>{n}</li>)}
      </ul>
      <h4>AI Evidence</h4>
      <ul>
        {(explanation.ai_evidence_snippets?.accomplishments || []).map((n: string, idx: number) => <li key={idx}>{n}</li>)}
      </ul>
    </details>
  );
}
