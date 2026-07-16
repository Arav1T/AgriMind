import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useAuthStore, useThemeStore } from './store';

import Home from './Components/Home';
import Ulogin from './User/Ulogin';
import Usignup from './User/Usignup';
import Alogin from './Admin/Alogin';
import Asignup from './Admin/Asignup';
import Uhome from './User/Uhome';
import ViewCropData from './User/ViewCropData';
import Uproducts from './User/Uproducts';
import BuyProduct from './User/BuyProduct';
import Mybookings from './User/MyBookings';
import AddFarm from './User/FarmManagement/AddFarm';
import GetFarms from './User/FarmManagement/GetFarms';
import UpdateFarm from './User/FarmManagement/UpdateFarm';
import AddCrop from './User/CropManagement/AddCrop';
import GetCrops from './User/CropManagement/GetCrops';
import UpdateCrop from './User/CropManagement/UpdateCrop';
import Ahome from './Admin/Ahome';
import Users from './Admin/Users';
import UserEdit from './Admin/UserEdit';
import AddProduct from './Admin/AddProduct';
import GetProducts from './Admin/GetProducts';
import EditProduct from './Admin/EditProduct';
// import ProtectedRoute from './components/layout/ProtectedRoute';
import ProtectedRoute from './Components/layout/ProtectedRoute';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const SoilAnalysis = lazy(() => import('./pages/SoilAnalysis'));
const DiseaseDetection = lazy(() => import('./pages/DiseaseDetection'));
const AIChat = lazy(() => import('./pages/AIChat'));
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'));
const Schemes = lazy(() => import('./pages/Schemes'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Settings = lazy(() => import('./pages/Settings'));
const CropRecommendations = lazy(() => import('./pages/CropRecommendations'));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

function AppInitializer({ children }) {
  const initAuth = useAuthStore((s) => s.initFromStorage);
  const initTheme = useThemeStore((s) => s.initTheme);

  useEffect(() => {
    initAuth();
    initTheme();
  }, []);

  return children;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInitializer>
        <BrowserRouter>
          <Toaster position="top-right" />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />

              {/* Auth */}
              <Route path="/ulogin" element={<Ulogin />} />
              <Route path="/usignup" element={<Usignup />} />
              <Route path="/alogin" element={<Alogin />} />
              <Route path="/asignup" element={<Asignup />} />

              {/* New AI Platform Pages */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/soil-analysis" element={<SoilAnalysis />} />
              <Route path="/disease-detection" element={<DiseaseDetection />} />
              <Route path="/ai-chat" element={<AIChat />} />
              <Route path="/knowledge" element={<KnowledgeBase />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/crop-recommendations" element={<CropRecommendations />} />

              {/* Legacy User Routes (preserved) */}
              <Route path="/uhome" element={<ProtectedRoute><Uhome /></ProtectedRoute>} />
              <Route path="/crop/:name" element={<ViewCropData />} />
              <Route path="/uproducts" element={<Uproducts />} />
              <Route path="/buyproduct/:id" element={<ProtectedRoute><BuyProduct /></ProtectedRoute>} />
              <Route path="/mybookings" element={<ProtectedRoute><Mybookings /></ProtectedRoute>} />
              <Route path="/addfarm" element={<ProtectedRoute><AddFarm /></ProtectedRoute>} />
              <Route path="/getfarms" element={<ProtectedRoute><GetFarms /></ProtectedRoute>} />
              <Route path="/updatefarm/:id" element={<ProtectedRoute><UpdateFarm /></ProtectedRoute>} />
              <Route path="/addcrop" element={<ProtectedRoute><AddCrop /></ProtectedRoute>} />
              <Route path="/getcrops" element={<ProtectedRoute><GetCrops /></ProtectedRoute>} />
              <Route path="/updatecrop/:id" element={<ProtectedRoute><UpdateCrop /></ProtectedRoute>} />

              {/* Legacy Admin Routes (preserved) */}
              <Route path="/ahome" element={<ProtectedRoute roles={['admin']}><Ahome /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
              <Route path="/useredit/:id" element={<ProtectedRoute roles={['admin']}><UserEdit /></ProtectedRoute>} />
              <Route path="/addproduct" element={<ProtectedRoute roles={['admin']}><AddProduct /></ProtectedRoute>} />
              <Route path="/getproducts" element={<ProtectedRoute roles={['admin']}><GetProducts /></ProtectedRoute>} />
              <Route path="/editproduct/:id" element={<ProtectedRoute roles={['admin']}><EditProduct /></ProtectedRoute>} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppInitializer>
    </QueryClientProvider>
  );
}

export default App;
