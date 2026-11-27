'use client'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { monthlyPoints } from '@/lib/preview/mock-data'

export function LuxPointsChart() {
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-4 text-[13px] font-semibold text-lux-ink">
        <span className="flex items-center gap-2"><span className="size-3 rounded-full bg-lux-violet" aria-hidden="true" />Issued</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded-full bg-lux-gold-bright" aria-hidden="true" />Redeemed</span>
      </div>
      <div className="h-64 w-full" role="img" aria-label="Bar chart of points issued versus redeemed over the last 6 months">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyPoints} barGap={6} margin={{ left: -12, right: 4, top: 4 }}>
            <CartesianGrid vertical={false} stroke="#ECE7DF" strokeDasharray="4 4" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#66666E', fontSize: 13, fontWeight: 600 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: '#66666E', fontSize: 12 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
            <Tooltip
              cursor={{ fill: 'rgba(197,155,39,0.08)' }}
              contentStyle={{ borderRadius: 16, border: '1px solid #ECE7DF', boxShadow: '0 12px 32px -12px rgba(0,0,0,0.2)', fontWeight: 600 }}
              formatter={(v, name) => [`${Number(v).toLocaleString('en-IN')} pts`, name === 'issued' ? 'Issued' : 'Redeemed']}
            />
            <Bar dataKey="issued" fill="#5B3DF5" radius={[8, 8, 0, 0]} maxBarSize={28} />
            <Bar dataKey="redeemed" fill="#C59B27" radius={[8, 8, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
