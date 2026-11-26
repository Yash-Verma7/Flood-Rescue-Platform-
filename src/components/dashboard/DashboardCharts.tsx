"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ChartDatum {
  name: string;
  value: number;
  color?: string;
}

interface DailyDatum {
  date: string;
  requests: number;
}

export function DashboardCharts({
  statusData,
  urgencyData,
  dailyData,
}: {
  statusData: ChartDatum[];
  urgencyData: ChartDatum[];
  dailyData: DailyDatum[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Requests by Status (Pie) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Requests by Status
        </h2>
        {statusData.every((d) => d.value === 0) ? (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            No request data yet
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {statusData
                    .filter((d) => d.value > 0)
                    .map((entry, idx) => (
                      <Cell
                        key={`status-${idx}`}
                        fill={entry.color || "#3b82f6"}
                      />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Requests by Urgency (Bar) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Requests by Urgency
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={urgencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" name="Requests" radius={[6, 6, 0, 0]}>
                {urgencyData.map((entry, idx) => (
                  <Cell key={`urg-${idx}`} fill={entry.color || "#2563eb"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Requests Per Day (Line) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm lg:col-span-2">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Rescue Requests Per Day
        </h2>
        {dailyData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            No daily time-series data yet
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="requests"
                  name="Requests Submitted"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
