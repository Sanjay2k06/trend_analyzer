"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface TimelinePoint {
  label: string;
  positive: number;
  negative: number;
  neutral: number;
}

export function TimelineChart({ data }: { data: TimelinePoint[] }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="label" stroke="#7A615C" />
          <YAxis stroke="#7A615C" />
          <Tooltip
            contentStyle={{
              background: "#11161d",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#f0e7d5",
            }}
          />
          <Line type="monotone" dataKey="positive" stroke="#19c37d" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="neutral" stroke="#d8bf9a" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="negative" stroke="#ff6b6b" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
