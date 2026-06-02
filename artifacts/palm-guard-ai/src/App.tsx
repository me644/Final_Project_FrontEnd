import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { TranslationProvider } from "@/hooks/use-translation";
import { ThemeProvider } from "@/components/theme-provider";
import { Layout } from "@/components/layout";
//import UserPalmChecks from "@/pages/UserPalmChecks"; // تأكد أن المسار مطابق لمكان ملفك
import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import DetectImage from "@/pages/detect-image";
import DiseaseDetail from "@/pages/disease-detail";

import DetectFeatures from "@/pages/detect-features";
import Diseases from "@/pages/diseases";
import PalmsPage from "@/pages/PalmsPage"; // هذا سيجلب المكون من الملفimport DiseaseDetail from "@/pages/disease-detail";
import History from "@/pages/history";
import HistoryDetail from "@/pages/history-detail";
import NotFound from "@/pages/not-found";
        import ReportPage from './pages/report';


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/detect/image" component={DetectImage} />
<Route path="/detect/features" component={DetectFeatures} />
        <Route path="/diseases" component={Diseases} />
        <Route path="/diseases/:id" component={DiseaseDetail} />
        <Route path="/history" component={History} />
        <Route path="/history/:id" component={HistoryDetail} />

// جوا الـ Routes
<Route path="/report" component={ReportPage} />
        {/* أضف هذا السطر فقط */}
        <Route path="/palms" component={PalmsPage} />
        
        <Route component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange themes={["light", "dark", "hc"]}>
      <TranslationProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <TooltipProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
              </WouterRouter>
              <Toaster />
            </TooltipProvider>
          </AuthProvider>
        </QueryClientProvider>
      </TranslationProvider>
    </ThemeProvider>
  );
}

export default App;
