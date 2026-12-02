import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function ActivityChart({ data, height = 220, dataKey = "minutes", label = "الوقت" }) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E3EDF6" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#7A93AC" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#7A93AC" }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ borderRadius: 14, border: "1px solid #DCEBF7", fontSize: 12, fontFamily: "Tajawal, sans-serif" }}
            formatter={(value) => [`${value}`, label]}
          />
          <Bar dataKey={dataKey} fill="#7FC8F8" radius={[8, 8, 0, 0]} maxBarSize={38} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}