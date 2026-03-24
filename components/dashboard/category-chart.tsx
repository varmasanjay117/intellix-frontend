"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"

const categoryData = [
  { name: "Living room", value: 25, color: "#6366f1" },
  { name: "Kids", value: 17, color: "#f97316" },
  { name: "Office", value: 13, color: "#22c55e" },
  { name: "Bedroom", value: 12, color: "#06b6d4" },
  { name: "Kitchen", value: 9, color: "#f43f5e" },
  { name: "Bathroom", value: 8, color: "#a855f7" },
  { name: "Dining room", value: 6, color: "#eab308" },
  { name: "Decor", value: 5, color: "#14b8a6" },
  { name: "Lighting", value: 3, color: "#64748b" },
  { name: "Outdoor", value: 2, color: "#84cc16" },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-gray-100 bg-white px-3 py-2 shadow-lg">
        <p className="text-xs font-semibold text-gray-900">{payload[0].name}</p>
        <p className="text-xs text-gray-500">{payload[0].value}%</p>
      </div>
    )
  }
  return null
}

function CategoryLegend() {
  const half = Math.ceil(categoryData.length / 2)
  const col1 = categoryData.slice(0, half)
  const col2 = categoryData.slice(half)

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
      {[col1, col2].map((col, ci) =>
        col.map((item) => (
          <div key={`${ci}-${item.name}`} className="flex items-center gap-2">
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate text-xs text-gray-500">{item.name}</span>
            <span className="ml-auto text-xs font-semibold text-gray-700">{item.value}%</span>
          </div>
        ))
      )}
    </div>
  )
}

export function CategoryChart() {
  return (
    <div className="flex items-center gap-4">
      {/* Legend */}
      <div className="flex-1">
        <CategoryLegend />
      </div>

      {/* Donut */}
      <div className="shrink-0" style={{ width: 160, height: 160 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              innerRadius={44}
              outerRadius={72}
              paddingAngle={2}
              dataKey="value"
              strokeWidth={0}
            >
              {categoryData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}