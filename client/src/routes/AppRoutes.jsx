import { Navigate, Route, Routes } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';
import OverviewPage from '../pages/OverviewPage';
import ProductsPage from '../pages/ProductsPage';
import ProductOnboardingPage from '../pages/ProductOnboardingPage';
import SettingsPage from '../pages/SettingsPage';
import VideoAdGeneratorPage from '../pages/VideoAdGeneratorPage';
import ImageAdGeneratorPage from '../pages/ImageAdGeneratorPage';
import PostGeneratorPage from '../pages/PostGeneratorPage';
import ProductDashboardPage from '../pages/ProductDashboardPage';
import AddProductPage from '../pages/AddProductPage';
import CampaignManagerPage from '../pages/CampaignManagerPage';
import AnalyticsDashboardPage from '../pages/AnalyticsDashboardPage';
import AudienceInsightsPage from '../pages/AudienceInsightsPage';

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/add-product" element={<AddProductPage />} />

      {/* Auth */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      {/* Product Dashboard */}
      <Route path="/products/:productId/dashboard" element={<ProductDashboardPage />} />

      {/* Main Dashboard */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="campaigns" element={<CampaignManagerPage />} />
        <Route path="image-generator" element={<ImageAdGeneratorPage />} />
        <Route path="video-generator" element={<VideoAdGeneratorPage />} />
        <Route path="analytics" element={<AnalyticsDashboardPage />} />
        <Route path="audience" element={<AudienceInsightsPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="add-product" element={<ProductOnboardingPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
