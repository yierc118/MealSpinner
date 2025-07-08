import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Favorites from "@/pages/favorites";
import NotFound from "@/pages/not-found";
import Navigation from "@/components/navigation";
import BottomTabBar from "@/components/bottom-tab-bar";

function Router() {
  const [activeTab, setActiveTab] = useState<'spinner' | 'favorite'>('spinner');

  const handleTabChange = (tab: 'spinner' | 'favorite') => {
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50">
      {/* Main app container with max width */}
      <div className="max-w-[420px] mx-auto bg-white/5 min-h-screen">
        <Navigation />
        
        {/* Main content area with tab-based navigation */}
        <div className="pb-20"> {/* Add padding to avoid content being hidden behind tab bar */}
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
