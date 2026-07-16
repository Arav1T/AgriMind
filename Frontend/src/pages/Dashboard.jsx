// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { motion } from 'framer-motion';
// import { Sprout, Cloud, FlaskConical, Bug, MessageSquare, ShoppingCart, AlertTriangle } from 'lucide-react';
// import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
// // import AppLayout from '../components/layout/AppLayout';
// import AppLayout from '../Components/layout/AppLayout';
// import ProtectedRoute from '../Components/layout/ProtectedRoute';
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../Components/ui/Card';
// import { Button } from '../Components/ui/Button';
// import { Badge } from '../Components/ui/Badge';
// import { CircularGauge } from '../Components/ui/Progress';
// import { DashboardSkeleton } from '../Components/ui/Skeleton';
// import { useAuthStore } from '../store';
// import api from '../services/api';
// import Weather from '../User/Weather';

// function DashboardContent() {
//   const { user, initFromStorage } = useAuthStore();
//   const [loading, setLoading] = useState(true);
//   const [analytics, setAnalytics] = useState(null);
//   const [recommendations, setRecommendations] = useState([]);
//   const [farmHealth, setFarmHealth] = useState(null);
//   const [weatherIntel, setWeatherIntel] = useState(null);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     initFromStorage();
//     loadDashboard();
//   }, []);

//   const loadDashboard = async () => {
//     setLoading(true);
//     setError('');
//     try {
//       const [analyticsRes, recRes, healthRes] = await Promise.allSettled([
//         api.get('/analytics/dashboard'),
//         api.post('/crops/recommend', { location: {} }),
//         api.get('/analytics/farm-health'),
//       ]);

//       if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value.data.data);
//       if (recRes.status === 'fulfilled') setRecommendations(recRes.value.data.data.recommendations || []);
//       if (healthRes.status === 'fulfilled') setFarmHealth(healthRes.value.data.data);

//       try {
       
//       navigator.geolocation.getCurrentPosition(
//         async (position) =>{
//           console.log(position,"positionintell")
//           const params={ lat: position.coords.latitude, lon: position.coords.longitude }
// const wRes = await api.get('/weather/intelligence',{params});
//         console.log(wRes.data.data,"loadDaashoard")
//         setWeatherIntel(wRes.data.data);},
//       );
    
//         console.log("weartherintell")
        
//       } catch {
//         // weather intel optional without location
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || 'Failed to load dashboard');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const quickActions = [
//     { to: '/soil-analysis', icon: FlaskConical, label: 'Upload Soil Report', color: 'bg-amber-500' },
//     { to: '/disease-detection', icon: Bug, label: 'Detect Disease', color: 'bg-red-500' },
//     { to: '/ai-chat', icon: MessageSquare, label: 'Ask AI', color: 'bg-blue-500' },
//     { to: '/uproducts', icon: ShoppingCart, label: 'Marketplace', color: 'bg-purple-500' },
//   ];

//   if (loading) {
//     return (
//       <AppLayout>
//         <DashboardSkeleton />
//       </AppLayout>
//     );
//   }

//   return (
//     <AppLayout>
//       <div className="space-y-6">
//         <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
//           <div>
//             <h2 className="text-2xl font-bold">Welcome back, {user?.name || 'Farmer'} 👋</h2>
//             <p className="text-muted-foreground">How can AI help you make better decisions today?</p>
//           </div>
//           <Badge variant="success">{new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</Badge>
//         </motion.div>

//         {error && (
//           <div className="rounded-lg border border-yellow-500/50 bg-yellow-50 dark:bg-yellow-950 p-4 text-sm flex items-center gap-2">
//             <AlertTriangle className="h-4 w-4" />
//             {error}
//           </div>
//         )}

//         <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
//           {quickActions.map(({ to, icon: Icon, label, color }, i) => (
//             <motion.div key={to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
//               <Link to={to}>
//                 <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
//                   <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
//                     <div className={`rounded-full p-3 ${color} text-white`}>
//                       <Icon className="h-5 w-5" />
//                     </div>
//                     <span className="text-sm font-medium">{label}</span>
//                   </CardContent>
//                 </Card>
//               </Link>
//             </motion.div>
//           ))}
//         </div>

//         <div className="grid gap-6 lg:grid-cols-3">
//           <Card className="lg:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2"><Cloud className="h-5 w-5" /> Weather Intelligence</CardTitle>
//             </CardHeader>
//             <CardContent><Weather /></CardContent>
//           </Card>

//           <Card>
//             <CardHeader>
//               <CardTitle>Farm Health Score</CardTitle>
//               <CardDescription>Overall farm condition</CardDescription>
//             </CardHeader>
//             <CardContent className="flex flex-col items-center gap-4">
//               <CircularGauge value={farmHealth?.overallScore || 75} label="Health Score" />
//               {farmHealth?.recommendations?.slice(0, 2).map((r, i) => (
//                 <p key={i} className="text-xs text-muted-foreground text-center">{r}</p>
//               ))}
//             </CardContent>
//           </Card>
//         </div>

//         <Card>
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2"><Sprout className="h-5 w-5" /> AI Crop Recommendations</CardTitle>
//             <CardDescription>Personalized suggestions with reasoning</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <div className="flex gap-4 overflow-x-auto pb-2">
//               {recommendations.length ? recommendations.map((rec, i) => (
//                 <motion.div
//                   key={i}
//                   initial={{ opacity: 0, x: 20 }}
//                   animate={{ opacity: 1, x: 0 }}
//                   transition={{ delay: i * 0.1 }}
//                   className="min-w-[240px] rounded-lg border border-border p-4 space-y-2"
//                 >
//                   <div className="flex justify-between items-start">
//                     <h4 className="font-semibold">{rec.cropName}</h4>
//                     <Badge variant="success">{rec.suitabilityScore}%</Badge>
//                   </div>
//                   <p className="text-xs text-muted-foreground line-clamp-3">{rec.reasoning}</p>
//                   <div className="flex gap-2 flex-wrap">
//                     <Badge variant="outline">{rec.riskLevel || 'low'} risk</Badge>
//                     <Badge variant="secondary">{rec.waterRequirement}</Badge>
//                   </div>
//                   <p className="text-xs font-medium text-primary">{rec.nextAction}</p>
//                 </motion.div>
//               )) : (
//                 <p className="text-muted-foreground text-sm">Enable location for personalized recommendations</p>
//               )}
//             </div>
//           </CardContent>
//         </Card>

//         {weatherIntel?.insights && (
//           <Card>
//             <CardHeader>
//               <CardTitle>AI Weather Alerts</CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-2">
//               {(weatherIntel.insights.alerts || []).map((alert, i) => (
//                 <div key={i} className="flex items-start gap-2 text-sm">
//                   <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" /> hello
//                   <span>{alert}</span>
//                 </div>
//               ))}
//               <p className="text-sm text-muted-foreground">{weatherIntel.insights.summary}</p>
//             </CardContent>
//           </Card>
//         )}

//         {analytics?.cropDistribution?.length > 0 && (
//           <Card>
//             <CardHeader><CardTitle>Crop Distribution</CardTitle></CardHeader>
//             <CardContent className="h-64">
//               <ResponsiveContainer width="100%" height="100%">
//                 <BarChart data={analytics.cropDistribution}>
//                   <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
//                   <YAxis />
//                   <Tooltip />
//                   <Bar dataKey="count" fill="hsl(142, 76%, 36%)" radius={[4, 4, 0, 0]} />
//                 </BarChart>
//               </ResponsiveContainer>
//             </CardContent>
//           </Card>
//         )}
//       </div>
//     </AppLayout>
//   );
// }

// export default function Dashboard() {
//   return (
//     <ProtectedRoute roles={['farmer', 'buyer']}>
//       <DashboardContent />
//     </ProtectedRoute>
//   );
// }
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, Cloud, FlaskConical, Bug, MessageSquare, ShoppingCart, AlertTriangle, HeartPulse, Wallet, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
// import AppLayout from '../components/layout/AppLayout';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../Components/ui/Card';
import { Button } from '../Components/ui/Button';
import { Badge } from '../Components/ui/Badge';
import { CircularGauge } from '../Components/ui/Progress';
import { DashboardSkeleton } from '../Components/ui/Skeleton';
import { useAuthStore } from '../store';
import api from '../services/api';
import Weather from '../User/Weather';
import { cn } from '../lib/utils';

function DashboardContent() {
  const { user, initFromStorage } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [farmHealth, setFarmHealth] = useState(null);
  const [weatherIntel, setWeatherIntel] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    initFromStorage();
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsRes, recRes, healthRes] = await Promise.allSettled([
        api.get('/analytics/dashboard'),
        api.post('/crops/recommend', { location: {} }),
        api.get('/analytics/farm-health'),
      ]);

      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value.data.data);
      if (recRes.status === 'fulfilled') setRecommendations(recRes.value.data.data.recommendations || []);
      if (healthRes.status === 'fulfilled') setFarmHealth(healthRes.value.data.data);

      try {
       
      navigator.geolocation.getCurrentPosition(
        async (position) =>{
          console.log(position,"positionintell")
          const params={ lat: position.coords.latitude, lon: position.coords.longitude }
const wRes = await api.get('/weather/intelligence',{params});
        console.log(wRes.data.data,"loadDaashoard")
        setWeatherIntel(wRes.data.data);},
      );
    
        console.log("weartherintell")
        
      } catch {
        // weather intel optional without location
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { to: '/soil-analysis', icon: FlaskConical, label: 'Upload Soil Report', gradient: 'from-amber-500 to-orange-600' },
    { to: '/disease-detection', icon: Bug, label: 'Detect Disease', gradient: 'from-red-500 to-rose-600' },
    { to: '/ai-chat', icon: MessageSquare, label: 'Ask AI', gradient: 'from-blue-500 to-indigo-600' },
    { to: '/uproducts', icon: ShoppingCart, label: 'Marketplace', gradient: 'from-purple-500 to-fuchsia-600' },
  ];

  const statCards = [
    {
      label: 'Farm Health',
      value: `${farmHealth?.overallScore ?? 75}%`,
      sub: farmHealth?.status || 'Looking good',
      icon: HeartPulse,
      gradient: 'bg-gradient-to-br from-primary to-emerald-600',
    },
    {
      label: 'AI Recommendations',
      value: recommendations.length || 0,
      sub: 'Crops suited to your farm',
      icon: Sprout,
      gradient: 'bg-gradient-to-br from-teal-500 to-cyan-600',
    },
    {
      label: 'Active Orders',
      value: analytics?.ordersCount ?? 0,
      sub: 'In marketplace pipeline',
      icon: Package,
      gradient: 'bg-gradient-to-br from-purple-500 to-violet-600',
    },
    {
      label: 'Revenue Tracked',
      value: analytics?.revenue ? `₹${analytics.revenue}` : '₹0',
      sub: 'This season',
      icon: Wallet,
      gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
    },
  ];

  if (loading) {
    return (
      <AppLayout>
        <DashboardSkeleton />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-emerald-600 to-green-700 p-6 text-white shadow-lg shadow-primary/20"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 right-24 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold">Welcome back, {user?.name || 'Farmer'} 👋</h2>
              <p className="text-white/85">How can AI help you make better decisions today?</p>
            </div>
            <Badge className="w-fit bg-white/20 text-white backdrop-blur-sm">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Badge>
          </div>
        </motion.div>

        {error && (
          <div className="rounded-xl border border-yellow-500/50 bg-yellow-50 dark:bg-yellow-950 p-4 text-sm flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {statCards.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className={cn('relative overflow-hidden border-0 text-white shadow-md', s.gradient)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-white/80">{s.label}</p>
                      <p className="mt-1 text-2xl font-bold">{s.value}</p>
                    </div>
                    <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                      <s.icon className="h-5 w-5" />
                    </div>
                  </div>
                  {s.sub && <p className="mt-2 text-xs text-white/75">{s.sub}</p>}
                </CardContent>
                <div className="pointer-events-none absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-white/10 blur-xl" />
              </Card>
            </motion.div>
          ))}
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Quick Actions</h3>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
            {quickActions.map(({ to, icon: Icon, label, gradient }, i) => (
              <motion.div key={to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={to}>
                  <Card className="group h-full cursor-pointer border-border/60 bg-card/70 backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                    <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                      <div className={cn('rounded-2xl bg-gradient-to-br p-3 text-white shadow-sm transition-transform group-hover:scale-110', gradient)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-medium">{label}</span>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/60 bg-card/70 backdrop-blur-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Cloud className="h-5 w-5 text-primary" /> Weather Intelligence</CardTitle>
            </CardHeader>
            <CardContent><Weather /></CardContent>
          </Card>

          <Card className="border-border/60 bg-card/70 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Farm Health Score</CardTitle>
              <CardDescription>Overall farm condition</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <CircularGauge value={farmHealth?.overallScore || 75} label="Health Score" />
              {farmHealth?.recommendations?.slice(0, 2).map((r, i) => (
                <p key={i} className="text-xs text-muted-foreground text-center">{r}</p>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/60 bg-card/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sprout className="h-5 w-5 text-primary" /> AI Crop Recommendations</CardTitle>
            <CardDescription>Personalized suggestions with reasoning</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {recommendations.length ? recommendations.map((rec, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="min-w-[240px] space-y-2 rounded-xl border border-border/60 bg-gradient-to-b from-card to-secondary/30 p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-semibold">{rec.cropName}</h4>
                    <Badge variant="success">{rec.suitabilityScore}%</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">{rec.reasoning}</p>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline">{rec.riskLevel || 'low'} risk</Badge>
                    <Badge variant="secondary">{rec.waterRequirement}</Badge>
                  </div>
                  <p className="text-xs font-medium text-primary">{rec.nextAction}</p>
                </motion.div>
              )) : (
                <p className="text-muted-foreground text-sm">Enable location for personalized recommendations</p>
              )}
            </div>
          </CardContent>
        </Card>

        {weatherIntel?.insights && (
          <Card className="border-border/60 bg-card/70 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>AI Weather Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {(weatherIntel.insights.alerts || []).map((alert, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <span>{alert}</span>
                </div>
              ))}
              <p className="text-sm text-muted-foreground">{weatherIntel.insights.summary}</p>
            </CardContent>
          </Card>
        )}

        {analytics?.cropDistribution?.length > 0 && (
          <Card className="border-border/60 bg-card/70 backdrop-blur-sm">
            <CardHeader><CardTitle>Crop Distribution</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.cropDistribution}>
                  <defs>
                    <linearGradient id="cropBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(142, 76%, 45%)" />
                      <stop offset="100%" stopColor="hsl(142, 76%, 30%)" />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="url(#cropBarGradient)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute roles={['farmer', 'buyer']}>
      <DashboardContent />
    </ProtectedRoute>
  );
}
