"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

export function ScoreRadar({ score }: { score: Record<string, number> }) {
  const data = [
    { metric: "POS", value: score.performance_output_score || 0 },
    { metric: "CS", value: score.consistency_score || 0 },
    { metric: "TAS", value: score.task_alignment_score || 0 },
    { metric: "Benchmark", value: score.benchmark_score || 0 },
    { metric: "SS", value: score.sustainability_score || 0 },
    { metric: "AI", value: score.ai_rubric_score || 0 },
  ];

  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="metric" />
          <PolarRadiusAxis domain={[0, 100]} />
          <Radar name="Score" dataKey="value" stroke="#1f6f8b" fill="#1f6f8b" fillOpacity={0.4} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendChart({ rows }: { rows: Array<{ date: string; final: number; stress: number }> }) {
  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <LineChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis yAxisId="score" domain={[0, 100]} />
          <YAxis yAxisId="stress" orientation="right" domain={[0, 5]} />
          <Tooltip />
          <Legend />
          <Line yAxisId="score" type="monotone" dataKey="final" stroke="#1f6f8b" strokeWidth={2} />
          <Line yAxisId="stress" type="monotone" dataKey="stress" stroke="#c75044" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BenchmarkBars({ rows }: { rows: Array<{ metric: string; employee: number; median: number }> }) {
  return (
    <div style={{ width: "100%", height: 260 }}>
      <ResponsiveContainer>
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="metric" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="employee" fill="#1f6f8b" />
          <Bar dataKey="median" fill="#f4b860" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
