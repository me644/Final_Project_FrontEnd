import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Droplet, Leaf, LayoutDashboard, History, BookOpen, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useLogout } from "@workspace/api-client-react";

export function Navbar() {
  const { isAuthenticated, setToken } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const logoutMutation = useLogout();
const handleLogout = () => {
  localStorage.removeItem('token');  // ← ضيف السطر ده
  setToken(null);
  setLocation("/login");
};

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };

  const cycleTheme = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("hc");
    else setTheme("light");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <Leaf className="h-6 w-6" />
            <span>{t("app.name")}</span>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="text-sm font-medium transition-colors hover:text-primary">
                {t("nav.dashboard")}
              </Link>
              <Link href="/detect/image" className="text-sm font-medium transition-colors hover:text-primary">
                {t("nav.detect")}
              </Link>
              <Link href="/diseases" className="text-sm font-medium transition-colors hover:text-primary">
                {t("nav.diseases")}
              </Link>
              <Link href="/history" className="text-sm font-medium transition-colors hover:text-primary">
                {t("nav.history")}
              </Link>
              <Link href="/report" className="text-sm font-medium transition-colors hover:text-primary">
  Report
</Link>
            </>
          ) : (
            <Link href="/diseases" className="text-sm font-medium transition-colors hover:text-primary">
              {t("nav.diseases")}
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleLanguage} aria-label="Toggle language">
            <span className="font-bold">{language === "en" ? "AR" : "EN"}</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={cycleTheme} aria-label="Cycle theme">
            <Droplet className="h-5 w-5" />
          </Button>

          {isAuthenticated ? (
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" />
              <span>{t("nav.logout")}</span>
            </Button>
          ) : (
            <Button size="sm" onClick={() => setLocation("/login")}>
              {t("nav.login")}
            </Button>
          )}
        </div>

        {/* Mobile Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t p-4 flex flex-col gap-4 bg-background">
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={toggleLanguage} className="w-full mr-2">
              {language === "en" ? "عربي" : "English"}
            </Button>
            <Button variant="outline" onClick={cycleTheme} className="w-full ml-2">
              Theme
            </Button>
          </div>

          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="p-2 border-b" onClick={() => setMobileOpen(false)}>{t("nav.dashboard")}</Link>
              <Link href="/detect/image" className="p-2 border-b" onClick={() => setMobileOpen(false)}>{t("nav.detect")}</Link>
              <Link href="/diseases" className="p-2 border-b" onClick={() => setMobileOpen(false)}>{t("nav.diseases")}</Link>
              <Link href="/history" className="p-2 border-b" onClick={() => setMobileOpen(false)}>{t("nav.history")}</Link>
               <Link href="/report" className="p-2 border-b" onClick={() => setMobileOpen(false)}>Report</Link>
              <Button variant="destructive" onClick={() => { handleLogout(); setMobileOpen(false); }} className="mt-2">
                {t("nav.logout")}
              </Button>
            </>
          ) : (
            <>
              <Link href="/diseases" className="p-2 border-b" onClick={() => setMobileOpen(false)}>{t("nav.diseases")}</Link>
              <Button onClick={() => { setLocation("/login"); setMobileOpen(false); }} className="mt-2">
                {t("nav.login")}
              </Button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
