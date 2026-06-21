import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Moon, Sun, GraduationCap, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const links = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const isAdmin = user && (user.role === "super_admin" || user.role === "staff_admin" || user.role === "trainer");

  return (
    <header data-testid="main-navbar" className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-36 md:h-44 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group" data-testid="brand-logo-link">
          <img
            src={theme === "dark"
              ? "https://customer-assets.emergentagent.com/job_edtech-nexus/artifacts/uxmbi1jc_545017A3-2125-4356-BA4A-817CEC77F462.PNG"
              : "https://customer-assets.emergentagent.com/job_edtech-nexus/artifacts/o9tgb3pq_0B56CCB9-E072-4C42-8712-ED85EAAFE638.PNG"}
            alt="FutureOne"
            className="h-28 md:h-36 w-auto object-contain"
          />
          <span className="hidden sm:block text-[11px] md:text-xs tracking-[0.18em] uppercase font-semibold text-muted-foreground border-l border-border pl-3">Build Skills.<br/>Build Careers.</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              data-testid={`nav-${l.label.toLowerCase()}`}
              className={({ isActive }) =>
                `relative px-4 py-2 text-base font-semibold rounded-md transition-colors ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400 after:absolute after:bottom-0 after:left-4 after:right-4 after:h-0.5 after:bg-blue-600 after:rounded-full"
                    : "text-foreground/80 hover:text-blue-600 dark:hover:text-blue-400 hover:-translate-y-0.5"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} data-testid="theme-toggle-btn" aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {user ? (
            <>
              {isAdmin && (
                <Button variant="outline" onClick={() => navigate("/admin")} data-testid="nav-admin-btn">Admin</Button>
              )}
              <Button variant="outline" onClick={() => navigate("/dashboard")} data-testid="nav-dashboard-btn">Dashboard</Button>
              <Button variant="ghost" onClick={async () => { await logout(); navigate("/"); }} data-testid="nav-logout-btn">Logout</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate("/login")} data-testid="nav-login-btn">Login</Button>
              <Button onClick={() => navigate("/register")} data-testid="nav-register-btn" className="glow-primary">Register</Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)} data-testid="mobile-menu-btn">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl p-4 flex flex-col gap-3">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-sm text-foreground py-2"
              data-testid={`mobile-nav-${l.label.toLowerCase()}`}>
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2 border-t border-border">
            <Button variant="ghost" size="icon" onClick={toggle} data-testid="mobile-theme-toggle">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            {user ? (
              <>
                <Button className="flex-1" variant="outline" onClick={() => { setOpen(false); navigate("/dashboard"); }}>Dashboard</Button>
                <Button className="flex-1" variant="ghost" onClick={async () => { setOpen(false); await logout(); navigate("/"); }}>Logout</Button>
              </>
            ) : (
              <>
                <Button className="flex-1" variant="ghost" onClick={() => { setOpen(false); navigate("/login"); }}>Login</Button>
                <Button className="flex-1" onClick={() => { setOpen(false); navigate("/register"); }}>Register</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
