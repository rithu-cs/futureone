import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Moon, Sun, Menu, X, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const desktopLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/courses", label: "Courses" },
  { to: "/#placement-section", label: "Placement Support", hash: true },
  { to: "/contact", label: "Contact Us" },
];

const mobileInline = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header data-testid="main-navbar" className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-12 h-20 md:h-28 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 group flex-shrink-0" data-testid="brand-logo-link">
          <img
            src={theme === "dark"
              ? "https://customer-assets.emergentagent.com/job_edtech-nexus/artifacts/uxmbi1jc_545017A3-2125-4356-BA4A-817CEC77F462.PNG"
              : "https://customer-assets.emergentagent.com/job_edtech-nexus/artifacts/o9tgb3pq_0B56CCB9-E072-4C42-8712-ED85EAAFE638.PNG"}
            alt="FutureOne"
            className="h-14 sm:h-16 md:h-20 w-auto object-contain"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {desktopLinks.map((l) => (
            l.hash ? (
              <a key={l.to} href={l.to} data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g,'-')}`}
                className="px-3 py-2 text-base font-semibold rounded-md text-foreground/80 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                {l.label}
              </a>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g,'-')}`}
                className={({ isActive }) =>
                  `relative px-3 py-2 text-base font-semibold rounded-md transition-colors ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400 after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:bg-blue-600 after:rounded-full"
                      : "text-foreground/80 hover:text-blue-600 dark:hover:text-blue-400"
                  }`
                }
              >
                {l.label}
              </NavLink>
            )
          ))}
        </nav>

        {/* Mobile inline: Home · Courses · Theme · Login · Hamburger */}
        <div className="flex md:hidden items-center gap-2 flex-1 justify-end">
          {mobileInline.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              data-testid={`mobile-inline-${l.label.toLowerCase()}`}
              className={({ isActive }) =>
                `text-xs font-semibold transition-colors px-1 ${
                  isActive ? "text-blue-600" : "text-foreground/80 hover:text-blue-600"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <button
            onClick={toggle}
            data-testid="mobile-theme-toggle-inline"
            aria-label="Toggle theme"
            className="h-8 w-8 rounded-full border border-border bg-background/60 flex items-center justify-center hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors flex-shrink-0"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5 text-blue-400" /> : <Moon className="h-3.5 w-3.5 text-blue-600" />}
          </button>
          {user ? (
            <Button size="sm" variant="ghost" className="px-2 h-8 text-xs" onClick={async () => { await logout(); navigate("/"); }} data-testid="mobile-logout-btn">Logout</Button>
          ) : (
            <Button size="sm" className="px-3 h-8 text-xs flex-shrink-0" onClick={() => navigate("/login")} data-testid="mobile-login-btn">
              <LogIn className="h-3 w-3 mr-1" /> Login
            </Button>
          )}
          <button className="p-1 flex-shrink-0" onClick={() => setOpen(!open)} data-testid="mobile-menu-btn" aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Desktop right cluster */}
        <div className="hidden md:flex items-center gap-2 flex-shrink-0">
          <button
            onClick={toggle}
            data-testid="theme-toggle-btn"
            aria-label="Toggle theme"
            className="h-10 w-10 rounded-full border border-border bg-background/60 flex items-center justify-center hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all hover:-translate-y-0.5"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-blue-400" /> : <Moon className="h-4 w-4 text-blue-600" />}
          </button>
          {user ? (
            <Button variant="ghost" onClick={async () => { await logout(); navigate("/"); }} data-testid="nav-logout-btn">Logout</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate("/login")} data-testid="nav-login-btn">Login</Button>
              <Button onClick={() => navigate("/register")} data-testid="nav-register-btn" className="glow-primary">Register</Button>
            </>
          )}
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl p-4 flex flex-col gap-1" data-testid="mobile-menu-drawer">
          <Link to="/about" onClick={() => setOpen(false)} className="text-sm font-medium text-foreground py-2 hover:text-blue-600"
            data-testid="mobile-nav-about">About Us</Link>
          <a href="/#placement-section" onClick={() => setOpen(false)} className="text-sm font-medium text-foreground py-2 hover:text-blue-600"
            data-testid="mobile-nav-placement">Placement Support</a>
          <Link to="/contact" onClick={() => setOpen(false)} className="text-sm font-medium text-foreground py-2 hover:text-blue-600"
            data-testid="mobile-nav-contact">Contact Us</Link>
          <Link to="/verify" onClick={() => setOpen(false)} className="text-sm font-medium text-foreground py-2 hover:text-blue-600"
            data-testid="mobile-nav-verify">Verify Certificate</Link>
          {!user && (
            <Button className="mt-2 w-full" onClick={() => { setOpen(false); navigate("/register"); }} data-testid="mobile-nav-register">Register</Button>
          )}
        </div>
      )}
    </header>
  );
}
