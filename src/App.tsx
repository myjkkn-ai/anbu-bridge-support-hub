import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import AdminDashboard from "./pages/AdminDashboard";
import DonorDashboard from "./pages/DonorDashboard";
import NeedsBoard from "./pages/NeedsBoard";
import FacilityDetail from "./pages/FacilityDetail";
import ServiceDetail from "./pages/ServiceDetail";
import ChildrensDayEvent from "./pages/ChildrensDayEvent";
import PongalEvent from "./pages/PongalEvent";
import RepublicDayEvent from "./pages/RepublicDayEvent";
import BlackThunderTrip from "./pages/BlackThunderTrip";
import AnnualDayEvent from "./pages/AnnualDayEvent";
import SportsDayEvent from "./pages/SportsDayEvent";
import AIChat from "./pages/AIChat";
import SupportModule from "./pages/SupportModule";
import ContentReader from "./pages/ContentReader";
import AdminFacilityManager from "./pages/AdminFacilityManager";
import CourierModule from "./pages/CourierModule";
import Profile from "./pages/Profile";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

const RequireVerifiedSignIn = () => {
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [isAllowed, setIsAllowed] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkAccess = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!isMounted) return;
      setIsAllowed(Boolean(user?.email_confirmed_at));
      setIsChecking(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      void checkAccess();
    });
    void checkAccess();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (isChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" aria-label="Checking sign-in">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAllowed) {
    const requestedPath = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(requestedPath)}`} replace />;
  }

  return <Outlet />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            {/* Legacy auth routes redirect to unified login */}
            <Route path="/admin-auth" element={<Navigate to="/login" replace />} />
            <Route path="/donor-auth" element={<Navigate to="/login" replace />} />
            <Route element={<RequireVerifiedSignIn />}>
              <Route path="/" element={<Index />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/facilities" element={<AdminFacilityManager />} />
              <Route path="/donor-dashboard" element={<DonorDashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/needs" element={<NeedsBoard />} />
              <Route path="/facilities/:facilityId" element={<FacilityDetail />} />
              <Route path="/services/:serviceId" element={<ServiceDetail />} />
              <Route path="/courier/:moduleKey" element={<CourierModule />} />
              <Route path="/chat" element={<AIChat />} />
              <Route path="/support/:moduleKey" element={<SupportModule />} />
              <Route path="/support/:moduleKey/read/:contentId" element={<ContentReader />} />
              <Route path="/chat/:threadId" element={<AIChat />} />
              <Route path="/events/childrens-day" element={<ChildrensDayEvent />} />
              <Route path="/events/pongal" element={<PongalEvent />} />
              <Route path="/events/republic-day" element={<RepublicDayEvent />} />
              <Route path="/events/black-thunder-trip" element={<BlackThunderTrip />} />
              <Route path="/events/annual-day" element={<AnnualDayEvent />} />
              <Route path="/events/sports-day" element={<SportsDayEvent />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
