import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Bug, Camera } from 'lucide-react';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../Components/ui/Card';
import { Button } from '../Components/ui/Button';
import { Badge } from '../Components/ui/Badge';
import { Progress } from '../Components/ui/Progress';
import { Input, Label } from '../Components/ui/Input';
import api from '../services/api';

function DiseaseDetectionContent() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [cropName, setCropName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState('');
  const fileRef = useRef();

  useEffect(() => { loadReports(); }, []);

  const loadReports = async () => {
    try {
      const res = await api.get('/disease/reports');
      setReports(res.data.data);
    } catch { /* optional */ }
  };

  const handleFile = (f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDetect = async () => {
    if (!file) return setError('Please upload a crop image');
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('cropName', cropName);
    try {
      const res = await api.post('/disease/detect', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data.data);
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || 'Detection failed');
    } finally {
      setLoading(false);
    }
  };

  const detection = result?.detection;
  const treatment = result?.treatment;
  const explanation = result?.aiExplanation;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><Bug className="h-6 w-6" /> Disease Detection</h2>
          <p className="text-muted-foreground">Upload crop images for AI-powered disease identification and treatment</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Crop Image</CardTitle>
            <CardDescription>Camera, gallery, or drag & drop</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Crop Name (optional)</Label>
              <Input value={cropName} onChange={(e) => setCropName(e.target.value)} placeholder="e.g. Tomato, Wheat" />
            </div>
            <div
              className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary"
              onClick={() => fileRef.current?.click()}
              onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
              onDragOver={(e) => e.preventDefault()}
            >
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
              ) : (
                <>
                  <Camera className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Upload crop image</p>
                </>
              )}
              <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={(e) => handleFile(e.target.files[0])} />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button onClick={handleDetect} loading={loading} className="w-full">Detect Disease</Button>
          </CardContent>
        </Card>

        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {result.imageUrl && (
                <Card>
                  <CardContent className="p-4">
                    <img src={result.imageUrl} alt="Analyzed" className="rounded-lg w-full" />
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader>
                  <CardTitle>{detection?.diseaseName || 'Analysis Result'}</CardTitle>
                  <CardDescription>{explanation?.summary}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant={detection?.severity === 'high' ? 'danger' : 'warning'}>{detection?.severity} severity</Badge>
                    <Badge variant="outline">{Math.round((detection?.confidence || 0) * 100)}% confidence</Badge>
                  </div>
                  <Progress value={(detection?.confidence || 0) * 100} showLabel />
                  <p className="text-sm"><strong>Cause:</strong> {detection?.cause}</p>
                  <p className="text-sm"><strong>Reasoning:</strong> {explanation?.reasoning}</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><CardTitle>Treatment Recommendations</CardTitle></CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-2">Organic Treatment</h4>
                  <ul className="text-sm space-y-1">{(treatment?.organic || []).map((t, i) => <li key={i}>• {t}</li>)}</ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Chemical Treatment</h4>
                  <ul className="text-sm space-y-1">{(treatment?.chemical || []).map((t, i) => <li key={i}>• {t}</li>)}</ul>
                </div>
              </CardContent>
            </Card>

            {(explanation?.nextSteps || []).length > 0 && (
              <Card>
                <CardHeader><CardTitle>Next Steps</CardTitle></CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-1">{explanation.nextSteps.map((s, i) => <li key={i}>• {s}</li>)}</ul>
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}

        {reports.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Detection History</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {reports.map((r) => (
                <div key={r._id} className="flex gap-3 p-3 rounded-lg border border-border">
                  <img src={r.imageUrl} alt="" className="h-16 w-16 rounded object-cover" />
                  <div>
                    <p className="font-medium text-sm">{r.detection?.diseaseName}</p>
                    <p className="text-xs text-muted-foreground">{r.cropName}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

export default function DiseaseDetection() {
  return (
    <ProtectedRoute roles={['farmer', 'buyer']}>
      <DiseaseDetectionContent />
    </ProtectedRoute>
  );
}
