
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer, Legend } from 'recharts';

const triageData = [
  { name: 'Low', value: 120, fill: 'hsl(var(--chart-1))' },
  { name: 'Medium', value: 75, fill: 'hsl(var(--chart-2))' },
  { name: 'High', value: 45, fill: 'hsl(var(--chart-3))' },
];

const bedDemandData = [
  { day: 'Mon', demand: 85 },
  { day: 'Tue', demand: 90 },
  { day: 'Wed', demand: 92 },
  { day: 'Thu', demand: 88 },
  { day: 'Fri', demand: 95 },
  { day: 'Sat', demand: 98 },
  { day: 'Sun', demand: 96 },
];

const patientRiskData = [
  { risk: 'Low', patients: 150, fill: 'hsl(var(--chart-1))' },
  { risk: 'Moderate', patients: 80, fill: 'hsl(var(--chart-2))' },
  { risk: 'High', patients: 50, fill: 'hsl(var(--chart-4))' },
  { risk: 'Critical', patients: 20, fill: 'hsl(var(--chart-5))' },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Hospital Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">Live analytics for Indraprastha Apollo Hospital</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Live Triage Distribution</CardTitle>
            <CardDescription>Current patient distribution by triage level.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie
                    data={triageData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    labelLine={false}
                    label={({
                      cx,
                      cy,
                      midAngle,
                      innerRadius,
                      outerRadius,
                      value,
                      index,
                    }) => {
                      const RADIAN = Math.PI / 180;
                      const radius = 25 + innerRadius + (outerRadius - innerRadius);
                      const x = cx + radius * Math.cos(-midAngle * RADIAN);
                      const y = cy + radius * Math.sin(-midAngle * RADIAN);

                      return (
                        <text
                          x={x}
                          y={y}
                          className="fill-muted-foreground text-xs"
                          textAnchor={x > cx ? 'start' : 'end'}
                          dominantBaseline="central"
                        >
                          {triageData[index].name} ({value})
                        </text>
                      );
                    }}
                  >
                    {triageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bed Demand Forecast (Next 7 Days)</CardTitle>
            <CardDescription>Projected need for hospital beds.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bedDemandData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[80, 100]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="demand" stroke="hsl(var(--primary))" strokeWidth={2} name="Projected Demand (%)" />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient Risk Analytics</CardTitle>
          <CardDescription>Distribution of inpatients by risk level.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={patientRiskData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="risk" type="category" width={80} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="patients" name="Number of Patients" layout="vertical">
                    {patientRiskData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
