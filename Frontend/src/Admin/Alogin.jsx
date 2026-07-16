import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Nav from '../Components/Nav';
// import { Button } from '../components/ui/Button';
import { Button } from '../Components/ui/Button';
// import { Input, Label } from '../components/ui/Input';
import { Input, Label } from '../Components/ui/Input';
import api, { legacyApi } from '../services/api';
import { useAuthStore } from '../store';
import toast, { Toaster } from 'react-hot-toast';


const Alogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/admin/login', { email, password });
      const data = res.data.data;
      setAuth({ ...data, user: { ...data.user, role: 'admin' } });
      toast.success('Admin login successful');
      navigate('/ahome');
    } catch {
      try {
        const legacy = await legacyApi.post('/alogin', { email, password });
        if (legacy.data.Status === 'Success') {
          const user = { ...legacy.data.user, role: 'admin' };
          localStorage.setItem('user', JSON.stringify(user));
          if (legacy.data.tokens) setAuth({ user, ...legacy.data.tokens });
          toast.success('Admin login successful');
          navigate('/ahome');
        } else {
          toast.error('Wrong credentials');
        }
      } catch {
        toast.error('Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />
      {/* <Nav /> */}
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-center mb-2">Admin Portal</h2>
          <p className="text-center text-muted-foreground text-sm mb-6">AgriMind AI Administration</p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <Label>Email</Label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" loading={loading}>Admin Login</Button>
            <p className="text-center text-sm text-muted-foreground">
              <button type="button" onClick={() => navigate('/asignup')} className="text-primary hover:underline">Create admin account</button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Alogin;
