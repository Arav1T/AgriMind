import { useState, useEffect } from 'react';
import { BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '../Components/ui/Card';
import { DashboardSkeleton } from '../Components/ui/Skeleton';
import api from '../services/api';

const COLORS = ['#22c55e', '#3b82f6', '#eab308', '#ef4444', '#8b5cf6'];

function AnalyticsContent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout><DashboardSkeleton /></AppLayout>;

  const stats = data?.stats || {};

  return (
    <AppLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="h-6 w-6" /> Analytics</h2>

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Farms', value: stats.farms },
            { label: 'Orders', value: stats.orders },
            { label: 'AI Chats', value: stats.aiChats },
            { label: 'Soil Reports', value: stats.soilReports },
          ].map(({ label, value }) => (
            <Card key={label}>
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-3xl font-bold">{value ?? 0}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {data?.cropDistribution?.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Crop Distribution</CardTitle></CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.cropDistribution}>
                    <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>AI Usage</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Chats', value: stats.aiChats || 0 },
                      { name: 'Recommendations', value: stats.aiRecommendations || 0 },
                      { name: 'Soil Reports', value: stats.soilReports || 0 },
                      { name: 'Disease Scans', value: stats.diseaseReports || 0 },
                    ]}
                    cx="50%" cy="50%" outerRadius={80} dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {[0, 1, 2, 3].map((i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

export default function Analytics() {
  return (
    <ProtectedRoute>
      <AnalyticsContent />
    </ProtectedRoute>
  );
}
