import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./contexts/CartContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Index from "./pages/Index";
import Shop from "./pages/Shop";
import Credit from "./pages/Credit";
import Product from "./pages/Product";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import OTPAuth from "./pages/OTPAuth";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import CRM from "./pages/admin/CRM";
import CreditApplications from "./pages/admin/CreditApplications";
import CreditPlans from "./pages/admin/CreditPlans";
import Products from "./pages/admin/Products";
import Stories from "./pages/admin/Stories";
import Orders from "./pages/admin/Orders";
import AdminLogin from "./pages/admin/AdminLogin";
import ActivityLogs from "./pages/admin/ActivityLogs";
import Categories from "./pages/admin/Categories";
import Banners from "./pages/admin/Banners";
import Seller from "./pages/Seller";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import CreditCalculator from "./pages/CreditCalculator";
import NotFound from "./pages/NotFound";
import { BuildVersionBanner } from "./components/BuildVersionBanner";
import About from "./pages/About";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import FAQ from "./pages/FAQ";
import Contact from "./pages/Contact";
import SitePages from "./pages/admin/SitePages";
import FAQs from "./pages/admin/FAQs";
import ContactMessages from "./pages/admin/ContactMessages";

const App = () => (
  <CartProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <BuildVersionBanner />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/credit" element={<Credit />} />
          <Route path="/credit-calculator" element={<CreditCalculator />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/otp-auth" element={<OTPAuth />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute requireAuth>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/cart" 
            element={
              <ProtectedRoute requireAuth>
                <Cart />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/checkout" 
            element={
              <ProtectedRoute requireAuth>
                <Checkout />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Users />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/crm" 
            element={
              <ProtectedRoute requiredRole="admin">
                <CRM />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/products" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Products />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/credit-plans" 
            element={
              <ProtectedRoute requiredRole="admin">
                <CreditPlans />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/stories" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Stories />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/orders" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Orders />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/credit-applications" 
            element={
              <ProtectedRoute requiredRole="admin">
                <CreditApplications />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/activity-logs" 
            element={
              <ProtectedRoute requiredRole="admin">
                <ActivityLogs />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/categories" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Categories />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/banners" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Banners />
              </ProtectedRoute>
            } 
          />
          <Route path="/admin/site-pages" element={<ProtectedRoute requiredRole="admin"><SitePages /></ProtectedRoute>} />
          <Route path="/admin/faqs" element={<ProtectedRoute requiredRole="admin"><FAQs /></ProtectedRoute>} />
          <Route path="/admin/contact" element={<ProtectedRoute requiredRole="admin"><ContactMessages /></ProtectedRoute>} />
          <Route 
            path="/seller" 
            element={
              <ProtectedRoute requiredRole="seller">
                <Seller />
              </ProtectedRoute>
            } 
          />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </CartProvider>
);

export default App;
