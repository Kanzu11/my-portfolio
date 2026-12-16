import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import Header from "./Header";
import Footer from "./Footer";

const routeTitles: Record<string, string> = {
  "/": "Kanzedin Akmel — Full-Stack, Mobile & AI Developer",
  "/projects": "Projects — Kanzedin Akmel",
  "/about": "About — Kanzedin Akmel",
  "/contacts": "Contact — Kanzedin Akmel",
};

export default function RootLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = routeTitles[pathname] ?? "Kanzedin Akmel — Portfolio";
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return (
    <div className="site-shell">
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}
