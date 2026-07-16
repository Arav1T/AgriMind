import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import AppLayout from '../Components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../Components/ui/Card';
import { Input } from '../Components/ui/Input';
import { Badge } from '../Components/ui/Badge';
import { CardSkeleton } from '../Components/ui/Skeleton';
import api from '../services/api';

export default function KnowledgeBase() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { loadDocs(); }, []);

  const loadDocs = async (q) => {
    setLoading(true);
    try {
      const res = await api.get('/knowledge', { params: { search: q } });
      setDocs(res.data.data);
    } catch { setDocs([]); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><BookOpen className="h-6 w-6" /> Knowledge Base</h2>
          <p className="text-muted-foreground">Agricultural documents with semantic search</p>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadDocs(search)}
          />
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(i => <CardSkeleton key={i} />)}</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {docs.map((doc) => (
              <Card key={doc._id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base">{doc.title}</CardTitle>
                    <Badge variant="outline">{doc.category}</Badge>
                  </div>
                  <CardDescription className="line-clamp-2">{doc.summary}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to={`/ai-chat`} className="text-sm text-primary hover:underline">Ask AI about this →</Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
