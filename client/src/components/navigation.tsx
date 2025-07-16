import { Link, useLocation } from "wouter";
import { User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import logoImage from "@assets/ChatGPT Image 2025年7月16日 上午11_28_40_1752636647859.png";

export default function Navigation() {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-coral-400/20 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-1">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center space-x-3 cursor-pointer">
              <img 
                src={logoImage} 
                alt="Meal Spinner Logo" 
                className="w-10 h-10 object-contain"
              />
              <h1 className="text-lg font-bold text-gray-800">Meal Spinner</h1>
            </div>
          </Link>
          
          <div className="flex items-center space-x-2">
            {/* User info */}
            {user && (
              <div className="flex items-center space-x-2">
                {user.profileImageUrl && (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <span className="text-sm text-gray-700 hidden sm:block">
                  {user.firstName || user.email || 'User'}
                </span>
              </div>
            )}
            
            {/* Profile Button */}
            <Link href="/profile">
              <Button
                variant={location === "/profile" ? "default" : "ghost"}
                size="icon"
                className={`w-9 h-9 rounded-full transition-all ${
                  location === "/profile"
                    ? "bg-coral-500 text-white hover:bg-coral-600 geometric-shadow" 
                    : "text-gray-600 hover:text-coral-500 hover:bg-coral-50"
                }`}
              >
                <User className="w-4 h-4" />
              </Button>
            </Link>
            
            {/* Logout Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.location.href = '/api/logout'}
              className="w-9 h-9 rounded-full text-gray-600 hover:text-red-500 hover:bg-red-50 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}