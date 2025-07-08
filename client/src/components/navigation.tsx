import { Link, useLocation } from "wouter";
import { Utensils, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-coral-400/20 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center space-x-3 cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-coral-500 to-coral-600 rounded-xl flex items-center justify-center geometric-shadow">
                <Utensils className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-800">Meal Spinner</h1>
            </div>
          </Link>
          
          {/* Profile Button */}
          <Link href="/profile">
            <Button
              variant={location === "/profile" ? "default" : "ghost"}
              size="icon"
              className={`w-10 h-10 rounded-full transition-all ${
                location === "/profile"
                  ? "bg-coral-500 text-white hover:bg-coral-600 geometric-shadow" 
                  : "text-gray-600 hover:text-coral-500 hover:bg-coral-50"
              }`}
            >
              <User className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}