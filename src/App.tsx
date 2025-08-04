import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./layouts/DashboardLayout";
import Index from "./pages/Index";
import Tithes from "./pages/Tithes";
import Offerings from "./pages/Offerings";
import Donations from "./pages/Donations";
import Members from "./pages/Members";
import MonthlySummary from "./pages/MonthlySummary";
import NotFound from "./pages/NotFound";
import { initializeMockData } from "./lib/mockData";

const queryClient = new QueryClient();

// Initialize mock data on app start
initializeMockData();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <DashboardLayout>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/tithes" element={<Tithes />} />
            <Route path="/offerings" element={<Offerings />} />
            <Route path="/donations" element={<Donations />} />
            <Route path="/members" element={<Members />} />
            <Route path="/summary" element={<MonthlySummary />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </DashboardLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
