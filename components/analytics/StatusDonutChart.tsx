"use client"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface StatusData {
  name: string
  value: number
  color: string
}

interface StatusDonutChartProps {
  data?: StatusData[]
}

const DEFAULT_DATA: StatusData[] = [
  { name: "Applied", value: 45, color: "hsl(var(--primary))" },
  { name: "Under Review", value: 20, color: "hsl(var(--warning))" },
  { name: "Interview", value: 12, color: "hsl(var(--success))" },
  { name: "Offer", value: 3, color: "#22c55e" },
  { name: "Rejected", value: 18, color: "hsl(var(--destructive))" },
  { name: "Queued", value: 8, color: "hsl(var(--muted-foreground))" },
]

export function StatusDonutChart({ data }: StatusDonutChartProps) {
  const chartData = (data ?? DEFAULT_DATA).filter((d) => d.value > 0)

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={65}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          stroke="none"
        >
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--surface))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
            fontSize: "12px",
            color: "hsl(var(--foreground))",
          }}
          formatter={(value: number, name: string) => [`${value}`, name]}
        />
        <Legend
          wrapperStyle={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", paddingTop: "12px" }}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
