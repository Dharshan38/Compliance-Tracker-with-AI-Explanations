import React from 'react'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'

function DonutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="rounded-lg border border-[#E8EBEF] bg-white px-2.5 py-1.5 shadow-[0_8px_20px_rgba(32,38,46,0.1)] text-[12px]">
      <span className="font-medium text-[#20262E]">{item.name}: </span>
      <span className="tabular-nums text-[#535F6D]">{item.value} tasks</span>
    </div>
  )
}

export function ComplianceHealthDonut({ completed = 0, pending = 0, overdue = 0, score = 0 }) {
  const segments = [
    { name: 'Completed', value: completed, color: '#2E8B64' },
    { name: 'Pending / Active', value: pending, color: '#426BCE' },
    { name: 'Overdue', value: overdue, color: '#C44A4A' },
  ].filter((s) => s.value > 0)

  const chartData = segments.length > 0 ? segments : [{ name: 'No tasks', value: 1, color: '#E8EBEF' }]

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[180px] w-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              innerRadius={62}
              outerRadius={80}
              paddingAngle={segments.length > 1 ? 3 : 0}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-[28px] font-semibold text-[#20262E] tabular-nums leading-none">
            {score}%
          </span>
          <span className="mt-1 text-[11.5px] font-medium text-[#788391]">Health score</span>
        </div>
      </div>

      <div className="mt-4 w-full space-y-2">
        {[
          { label: 'Completed', value: completed, color: '#2E8B64' },
          { label: 'Pending / Active', value: pending, color: '#426BCE' },
          { label: 'Overdue', value: overdue, color: '#C44A4A' },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between text-[12.5px]">
            <span className="flex items-center gap-2 text-[#535F6D]">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: row.color }} />
              {row.label}
            </span>
            <span className="font-medium text-[#20262E] tabular-nums">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
