import { Link, useLocation } from "wouter";
import { User, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import MealSpinnerLogo from "./meal-spinner-logo";

export default function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-coral-400/20 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-1">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer">
              <div className="w-8 h-8 rounded-xl geometric-shadow">
                <MealSpinnerLogo size={32} />
              </div>
              <h1 className="text-lg font-bold text-gray-800">Meal Spinner</h1>
            </div>
          </Link>
          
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
        </div>
      </div>
    </nav>
  );
}