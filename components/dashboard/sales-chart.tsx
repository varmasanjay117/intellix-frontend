"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const salesData = [
  { date: "1 Jul", grossMargin: 35, revenue: 52 },
  { date: "2 Jul", grossMargin: 28, revenue: 41 },
  { date: "3 Jul", grossMargin: 45, revenue: 61 },
  { date: "4 Jul", grossMargin: 52, revenue: 68 },
  { date: "5 Jul", grossMargin: 38, revenue: 55 },
  { date: "6 Jul", grossMargin: 42, revenue: 58 },
  { date: "7 Jul", grossMargin: 55, revenue: 65 },
  { date: "8 Jul", grossMargin: 48, revenue: 62 },
  { date: "9 Jul", grossMargin: 32, revenue: 48 },
  { date: "10 Jul", grossMargin: 58, revenue: 70 },
  { date: "11 Jul", grossMargin: 44, revenue: 59 },
  { date: "12 Jul", grossMargin: 52, revenue: 63 },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-lg">
        <p className="mb-1.5 text-xs text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-gray-900">
          Gross margin{" "}
          <span className="text-gray-700">${(payload[0].value * 1000).toLocaleString()}</span>{" "}
          <span className="text-green-500 text-xs font-medium">▲ 2.5%</span>
        </p>
        <p className="text-sm font-semibold text-gray-900 mt-0.5">
          Revenue{" "}
          <span className="text-gray-700">${(payload[1]?.value * 1000).toLocaleString()}</span>
        </p>
      </div>
    )
  }
  return null
}

export function SalesChart() {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={salesData} barCategoryGap="30%" barGap={4}>
        <CartesianGrid vertical={false} stroke="#f1f5f9" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v) => `${v}K`}
          tick={{ fontSize: 12, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
          domain={[0, 70]}
          ticks={[0, 10, 20, 30, 40, 50, 60, 70]}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc", radius: 4 }} />
        <Bar dataKey="grossMargin" fill="#6366f1" radius={[4, 4, 0, 0]} name="Gross margin" />
        <Bar dataKey="revenue" fill="#f97316" radius={[4, 4, 0, 0]} name="Revenue" />
      </BarChart>
    </ResponsiveContainer>
  )
}