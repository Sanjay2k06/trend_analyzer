"use client";

import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from "recharts";

interface SentimentPieProps {
  positive: number;
  negative: number;
  neutral: number;
}

const COLORS = ["#19c37d", "#ff5f5f", "#d8bf9a"];

export function SentimentPie({ positive, negative, neutral }: SentimentPieProps) {
  const data = [
    { name: "Positive", value: positive },
    { name: "Negative", value: negative },
    { name: "Neutral", value: neutral },
  ];

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" innerRadius={62} outerRadius={95} paddingAngle={3}>
            {data.map((item, index) => (
              <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#11161d",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#f0e7d5",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
