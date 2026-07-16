import { useState } from 'react';
import { Sprout } from 'lucide-react';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../Components/ui/Card';
import { Button } from '../Components/ui/Button';
import { Badge } from '../Components/ui/Badge';
import { Input, Label } from '../Components/ui/Input';
import api from '../services/api';

function CropRecommendationsContent() {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [location, setLocation] = useState({ state: '', district: '' });

  const generate = async () => {
    setLoading(true);
    try {
      const res = await api.post('/crops/recommend', { location });
      setRecommendations(res.data.data.recommendations || []);
    } catch { /* handle */ }
    finally { setLoading(false); }
  };

  const useGeolocation = () => {
    navigator.geolocation?.getCurrentPosition(async (pos) => {
      setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2"><Sprout className="h-6 w-6" /> Crop Recommendations</h2>

        <Card>
          <CardHeader>
            <CardTitle>Generate Recommendations</CardTitle>
            <CardDescription>AI analyzes season, weather, location, and soil data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div><Label>State</Label><Input value={location.state} onChange={(e) => setLocation({ ...location, state: e.target.value })} /></div>
              <div><Label>District</Label><Input value={location.district} onChange={(e) => setLocation({ ...location, district: e.target.value })} /></div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={useGeolocation}>Use My Location</Button>
              <Button onClick={generate} loading={loading}>Get Recommendations</Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((rec, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle>{rec.cropName}</CardTitle>
                  <Badge variant="success">{rec.suitabilityScore}%</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-muted-foreground">{rec.reasoning}</p>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline">Yield: {rec.expectedYield}</Badge>
                  <Badge variant="outline">Profit: {rec.profitabilityScore}%</Badge>
                </div>
                <p className="font-medium text-primary">{rec.nextAction}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

export default function CropRecommendations() {
  return (
    <ProtectedRoute roles={['farmer']}>
      <CropRecommendationsContent />
    </ProtectedRoute>
  );
}
