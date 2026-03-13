import { Link, Outlet, useLocation } from "react-router-dom";
import { Plane, History, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function MainLayout() {
  const location = useLocation();

  const navItems = [
    { to: "/", label: "Szukaj", icon: Search },
    { to: "/history", label: "Historia", icon: History },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container flex h-14 items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <Plane className="h-5 w-5" />
            Loty
          </Link>
          <nav className="flex items-center gap-4">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-foreground",
                  location.pathname === item.to
                    ? "text-foreground"
                    : "text-muted-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="container py-6">
        <Outlet />
      </main>
    </div>
  );
}
