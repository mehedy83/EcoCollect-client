"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const CHART_COLORS = ["#059669", "#84cc16", "#0ea5e9", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#f43f5e"];

function ChartCard({ title, data, children, emptyLabel = "No data yet — charts appear once records exist." }) {
  return (
    <Card className="h-full">
      <CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader>
      <CardContent>
        {data?.length ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center text-center text-sm text-muted-foreground">
            {emptyLabel}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const axisProps = { tick: { fontSize: 12, fill: "currentColor" }, tickLine: false, axisLine: false };

export function BarChartCard({ title, data, color = "#059669" }) {
  return (
    <ChartCard title={title} data={data}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.35} />
        <XAxis dataKey="name" {...axisProps} interval={0} angle={data.length > 6 ? -25 : 0} textAnchor={data.length > 6 ? "end" : "middle"} height={data.length > 6 ? 56 : 30} />
        <YAxis {...axisProps} />
        <Tooltip />
        <Bar dataKey="value" fill={color} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}

export function LineChartCard({ title, data, color = "#059669" }) {
  return (
    <ChartCard title={title} data={data}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.35} />
        <XAxis dataKey="name" {...axisProps} />
        <YAxis {...axisProps} />
        <Tooltip />
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={3} dot={{ r: 3 }} />
      </LineChart>
    </ChartCard>
  );
}

export function PieChartCard({ title, data }) {
  const clean = (data || []).filter((d) => Number(d.value) > 0);
  return (
    <ChartCard title={title} data={clean}>
      <PieChart>
        <Pie data={clean} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={2}>
          {clean.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ChartCard>
  );
}
