import { useState, useEffect } from 'react';
import { Landmark, Sparkles } from 'lucide-react';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../Components/ui/Card';
import { Button } from '../Components/ui/Button';
import { Badge } from '../Components/ui/Badge';
import { CardSkeleton } from '../Components/ui/Skeleton';
import api from '../services/api';

function SchemesContent() {
  const [schemes, setSchemes] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);

  useEffect(() => { loadSchemes(); }, []);

  const loadSchemes = async () => {
    try {
      const res = await api.get('/schemes');
      setSchemes(res.data.data);
    } catch { setSchemes([]); }
    finally { setLoading(false); }
  };

  const getRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await api.post('/schemes/recommend', { state: 'All India' });
      setRecommendations(res.data.data.recommendations || []);
    } catch { /* optional */ }
    finally { setRecLoading(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2"><Landmark className="h-6 w-6" /> Government Schemes</h2>
            <p className="text-muted-foreground">AI-recommended schemes based on your profile</p>
          </div>
          <Button onClick={getRecommendations} loading={recLoading}>
            <Sparkles className="mr-2 h-4 w-4" /> Get AI Recommendations
          </Button>
        </div>

        {recommendations.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Recommended for You</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {recommendations.map((rec, i) => (
                <div key={i} className="p-4 rounded-lg border border-border">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium">{rec.title}</h4>
                    <Badge variant="success">{rec.matchScore}% match</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{rec.reasoning}</p>
                  <p className="text-xs text-primary mt-2">{rec.nextAction}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">{[1,2].map(i => <CardSkeleton key={i} />)}</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {schemes.map((scheme) => (
              <Card key={scheme._id}>
                <CardHeader>
                  <div className="flex justify-between">
                    <CardTitle className="text-base">{scheme.title}</CardTitle>
                    <Badge variant="outline">{scheme.state}</Badge>
                  </div>
                  <CardDescription>{scheme.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <p className="text-xs font-medium mb-1">Benefits</p>
                    <ul className="text-sm text-muted-foreground">{(scheme.benefits || []).map((b, i) => <li key={i}>• {b}</li>)}</ul>
                  </div>
                  {scheme.officialLink && (
                    <a href={scheme.officialLink} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
                      Official Link →
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default function Schemes() {
  return (
    <ProtectedRoute roles={['farmer', 'buyer', 'admin']}>
      <SchemesContent />
    </ProtectedRoute>
  );
}
