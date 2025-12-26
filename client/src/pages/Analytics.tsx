import { Shell } from "@/components/layout/Shell";
import { useTasks } from "@/hooks/use-tasks";
import { useFocus } from "@/hooks/use-focus";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function AnalyticsPage() {
  const { tasks } = useTasks();
  const { sessions } = useFocus();

  // Task Status Data for Pie Chart
  const completed = tasks?.filter(t => t.completed).length || 0;
  const active = (tasks?.length || 0) - completed;
  
  const statusData = [
    { name: 'Completed', value: completed, color: '#7C3AED' }, // Primary purple
    { name: 'Active', value: active, color: '#1E293B' },      // Slate 800
  ];

  // Focus Sessions by Day (Mock Data Logic)
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const focusData = days.map(day => ({
    name: day,
    minutes: Math.floor(Math.random() * 120) // Mock random data for visual
  }));

  return (
    <Shell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">Insights into your productivity patterns.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Productivity Overview */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Task Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#F1F5F9' }}
                    itemStyle={{ color: '#F1F5F9' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span>Completed ({completed})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-800" />
                <span>Active ({active})</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Focus Time */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Weekly Focus Time (Minutes)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={focusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#94A3B8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#94A3B8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#1E293B' }}
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#F1F5F9' }}
                  />
                  <Bar dataKey="minutes" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </Shell>
  );
}
