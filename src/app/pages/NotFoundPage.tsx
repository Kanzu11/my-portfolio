import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="site-main page-main not-found-main">
      <section className="not-found-section">
        <p className="eyebrow">404 / Route not found</p>
        <h1>This page doesn’t exist.</h1>
        <p className="section-description">
          The route you tried to open isn’t part of this portfolio. Head back to the home page or browse selected
          projects.
        </p>
        <div className="hero-actions">
          <Link to="/" className="button button-primary">
            <ArrowLeft size={16} aria-hidden="true" /> Back to home
          </Link>
          <Link to="/projects" className="button button-quiet">
            View projects
          </Link>
        </div>
      </section>
    </main>
  );
}
