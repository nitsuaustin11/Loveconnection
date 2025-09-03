import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import PersonalityTest from "@/pages/personality-test";
import EmotionalResponse from "@/pages/emotional-response";
import ProfilePage from "@/pages/profile";
import ChatRoomsPage from "@/pages/chat-rooms";
import NotFound from "@/pages/not-found";
import LoginForm from "@/components/LoginForm";
import Navigation from "@/components/Navigation";
import { MobileNavigation } from "@/components/MobileNavigation";
import TermsAndConditions, { CURRENT_TERMS_VERSION } from "@/components/TermsAndConditions";
import IntroductionScreen from "@/components/IntroductionScreen";
import { useEffect, useState } from "react";

function Router() {
  const { user, isLoading, needsTermsAcceptance, shouldShowIntro, acceptTerms, hideIntro } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Show terms if user needs to accept them
  useEffect(() => {
    if (user && needsTermsAcceptance) {
      setShowTerms(true);
    }
  }, [user, needsTermsAcceptance]);

  // Show intro if user should see it (after terms are accepted)
  useEffect(() => {
    if (user && shouldShowIntro && !needsTermsAcceptance) {
      setShowIntro(true);
    }
  }, [user, shouldShowIntro, needsTermsAcceptance]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm onSuccess={() => window.location.reload()} />;
  }

  const handleAcceptTerms = async () => {
    const success = await acceptTerms(CURRENT_TERMS_VERSION);
    if (success) {
      setShowTerms(false);
    }
  };

  const handleDeclineTerms = () => {
    // Log user out if they decline terms
    window.location.href = '/';
  };

  const handleHideIntro = async () => {
    const success = await hideIntro();
    if (success) {
      setShowIntro(false);
    }
  };

  const handleCloseIntro = () => {
    setShowIntro(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {!isMobile && <Navigation />}
      <div className={isMobile ? "mobile-content" : ""}>
        <Switch>
          <Route path="/" component={PersonalityTest} />
          <Route path="/emotional-response" component={EmotionalResponse} />
          <Route path="/chat-rooms" component={ChatRoomsPage} />
          <Route path="/profile" component={ProfilePage} />
          <Route component={NotFound} />
        </Switch>
      </div>
      {isMobile && <MobileNavigation />}
      
      {/* Terms and Conditions Modal */}
      <TermsAndConditions
        isOpen={showTerms}
        onAccept={handleAcceptTerms}
        onDecline={handleDeclineTerms}
      />
      
      {/* Introduction Screen Modal */}
      <IntroductionScreen
        isOpen={showIntro}
        onClose={handleCloseIntro}
        onHideForever={handleHideIntro}
      />
    </div>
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
