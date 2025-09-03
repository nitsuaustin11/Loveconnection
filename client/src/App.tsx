import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import PersonalityTest from "@/pages/personality-test";
import EmotionalResponse from "@/pages/emotional-response";
import ProfilePage from "@/pages/profile";
import ChatRoomsPage from "@/pages/chat-rooms";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import DevLogin from "@/components/DevLogin";
import Navigation from "@/components/Navigation";
import { MobileNavigation } from "@/components/MobileNavigation";
import { useEffect, useState } from "react";

function Router() {
  const { isAuthenticated, isLoading, isReplitAuth, user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  console.log('Router state:', { isAuthenticated, isLoading, isReplitAuth, user: !!user });

  return (
    <Switch>
      {isLoading ? (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-secondary">Loading...</p>
          </div>
        </div>
      ) : !isAuthenticated ? (
        isReplitAuth ? <Route path="/" component={Landing} /> : <Route path="/" component={DevLogin} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/personality-test" component={PersonalityTest} />
          <Route path="/emotional-response" component={EmotionalResponse} />
          <Route path="/chat-rooms" component={ChatRoomsPage} />
          <Route path="/profile" component={ProfilePage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
