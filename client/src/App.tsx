import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Favorites from "@/pages/favorites";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Navigation from "@/components/navigation";
import BottomTabBar from "@/components/bottom-tab-bar";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'spinner' | 'favorite'>('spinner');

  const handleTabChange = (tab: 'spinner' | 'favorite') => {
    setActiveTab(tab);
  };

  // Show landing page if not authenticated or still loading
  if (isLoading || !isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  // Show authenticated app
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50">
      <Navigation />
      
      {/* Main content area with tab-based navigation */}
      <div className="pb-14"> {/* Add padding to avoid content being hidden behind tab bar */}
        <Switch>
          <Route path="/profile" component={Profile} />
          <Route path="/" component={() => (
            <>
              {activeTab === 'spinner' && <Home />}
              {activeTab === 'favorite' && <Favorites />}
            </>
          )} />
          <Route component={NotFound} />
        </Switch>
      </div>
      
      {/* Only show bottom tab bar on home route */}
      <Switch>
        <Route path="/" component={() => (
          <BottomTabBar activeTab={activeTab} onTabChange={handleTabChange} />
        )} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
