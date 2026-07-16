import { useState } from 'react';
import { Settings as SettingsIcon, Moon, Sun } from 'lucide-react';
import AppLayout from '../Components/layout/AppLayout';
import ProtectedRoute from '../Components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '../Components/ui/Card';
import { Button } from '../Components/ui/Button';
import { Input, Label } from '../Components/ui/Input';
import { useAuthStore, useThemeStore } from '../store';
import api from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

function SettingsContent() {
  const { user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api.patch('/auth/profile', { name, phone });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <Toaster position="top-right" />
      <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2"><SettingsIcon className="h-6 w-6" /> Settings</h2>

        <Card>
          <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><Label>Email</Label><Input value={user?.email || ''} disabled /></div>
            <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <Button onClick={saveProfile} loading={saving}>Save Profile</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
          <CardContent className="flex gap-2">
            <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme('light')}>
              <Sun className="mr-2 h-4 w-4" /> Light
            </Button>
            <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme('dark')}>
              <Moon className="mr-2 h-4 w-4" /> Dark
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

export default function Settings() {
  return (
    <ProtectedRoute>
      <SettingsContent />
    </ProtectedRoute>
  );
}
