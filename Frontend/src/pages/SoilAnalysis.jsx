import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, FlaskConical } from 'lucide-react';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../Components/ui/Card';
import { Button } from '../Components/ui/Button';
import { Badge } from '../Components/ui/Badge';
import { CircularGauge, Progress } from '../Components/ui/Progress';
import { CardSkeleton } from '../Components/ui/Skeleton';
import api from '../services/api';

function SoilAnalysisContent() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const loadReports = async () => {
    try {
      const res = await api.get('/soil/reports');
      setReports(res.data.data);
    } catch {
      // optional
    }
  };

  useEffect(() => { loadReports(); }, []);

  const handleAnalyze = async () => {
    if (!file) return setError('Please select a soil report file');
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/soil/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data.data);
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const analysis = result?.analysis;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><FlaskConical className="h-6 w-6" /> Soil Intelligence</h2>
          <p className="text-muted-foreground">Upload soil reports for AI-powered analysis and recommendations</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Soil Report</CardTitle>
            <CardDescription>Supports PDF, TXT, and image files</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); setFile(e.dataTransfer.files[0]); }}
            >
              <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">{file ? file.name : 'Drag & drop or click to upload'}</p>
              <input ref={fileRef} type="file" className="hidden" accept=".pdf,.txt,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])} />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button onClick={handleAnalyze} loading={loading} className="w-full">Analyze Soil Report</Button>
          </CardContent>
        </Card>

        {loading && <CardSkeleton />}

        {analysis && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Analysis Results</CardTitle>
                <CardDescription>{analysis.summary}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <CircularGauge value={analysis.healthScore || 70} label="Soil Health" />
                  <div className="space-y-3">
                    {[
                      { label: 'pH', value: analysis.ph, max: 14 },
                      { label: 'Nitrogen', value: analysis.nitrogen, max: 100 },
                      { label: 'Phosphorus', value: analysis.phosphorus, max: 100 },
                      { label: 'Potassium', value: analysis.potassium, max: 100 },
                    ].map(({ label, value, max }) => (
                      <div key={label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{label}</span>
                          <span>{value ?? 'N/A'}</span>
                        </div>
                        <Progress value={value ? (value / max) * 100 : 0} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex gap-2 flex-wrap">
                  <Badge variant={analysis.riskLevel === 'low' ? 'success' : 'warning'}>{analysis.riskLevel} risk</Badge>
                  <Badge variant="outline">{Math.round((analysis.confidence || 0.8) * 100)}% confidence</Badge>
                </div>
                <p className="mt-4 text-sm"><strong>Reasoning:</strong> {analysis.reasoning}</p>
                <p className="mt-2 text-sm font-medium text-primary"><strong>Next Action:</strong> {analysis.nextAction}</p>
                <ul className="mt-3 space-y-1">
                  {(analysis.recommendations || []).map((r, i) => (
                    <li key={i} className="text-sm text-muted-foreground">• {r}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {reports.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Report History</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {reports.map((r) => (
                <div key={r._id} className="flex justify-between items-center p-3 rounded-lg border border-border">
                  <span className="text-sm">{r.fileName || 'Soil Report'}</span>
                  <Badge variant={r.status === 'analyzed' ? 'success' : 'secondary'}>{r.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

export default function SoilAnalysis() {
  return (
    <ProtectedRoute roles={['farmer', 'buyer']}>
      <SoilAnalysisContent />
    </ProtectedRoute>
  );
}
