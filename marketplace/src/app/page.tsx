"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { Search, Download, Star, User, Menu, X, Package } from "lucide-react";

interface Skill {
  name: string;
  displayName: string;
  description: string;
  category: string;
  downloads: number;
  stars: number;
  author: string;
  tags: string[];
}

const categories = [
  { id: "all", label: "All" },
  { id: "automation", label: "Automation" },
  { id: "productivity", label: "Productivity" },
  { id: "integration", label: "Integrations" },
  { id: "ai", label: "AI & ML" },
  { id: "developer", label: "Developer Tools" },
  { id: "community", label: "Community" },
];

export default function Home() {
  const { data: session } = useSession();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, [category, search]);

  async function fetchSkills() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== "all") params.set("category", category);
      if (search) params.set("search", search);
      
      const res = await fetch(`/api/skills?${params}`);
      const data = await res.json();
      setSkills(data.skills || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <nav className="nav">
        <div className="container">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Link href="/" className="nav-brand">
              <Package size={24} />
              <span>Boop Marketplace</span>
            </Link>
            
            <button 
              className="btn btn-secondary" 
              style={{ display: "none", mobile: "flex" }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu size={20} />
            </button>
            
            <div className="nav-links" style={{ display: mobileMenuOpen ? "flex" : undefined }}>
              <Link href="/" className="nav-link">Browse</Link>
              <Link href="/publish" className="nav-link">Publish</Link>
              <Link href="/docs" className="nav-link">Docs</Link>
              
              {session ? (
                <>
                  <Link href="/my-skills" className="nav-link">My Installs</Link>
                  <button onClick={() => signOut()} className="btn btn-secondary">
                    <img 
                      src={session.user?.image || ""} 
                      alt="" 
                      style={{ width: 20, height: 20, borderRadius: "50%" }} 
                    />
                    Sign Out
                  </button>
                </>
              ) : (
                <button onClick={() => signIn("github")} className="btn btn-primary">
                  <User size={16} />
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="container">
            <h1>Skills for your AI agent</h1>
            <p>
              Discover, install, and share skills that extend your Boop agent's capabilities.
              Install with a single command.
            </p>
            
            <div className="search-bar">
              <div style={{ position: "relative" }}>
                <Search 
                  size={20} 
                  style={{ 
                    position: "absolute", 
                    left: "1rem", 
                    top: "50%", 
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)"
                  }} 
                />
                <input
                  type="text"
                  placeholder="Search skills..."
                  className="input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ paddingLeft: "3rem" }}
                />
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="container">
            <div className="category-list">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`category-btn ${category === cat.id ? "active" : ""}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="card" style={{ height: 160 }} />
                ))}
              </div>
            ) : skills.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem 0", color: "var(--text-muted)" }}>
                No skills found. Be the first to publish!
              </div>
            ) : (
              <div className="grid">
                {skills.map((skill) => (
                  <Link key={skill.name} href={`/skill/${skill.name}`} className="skill-card">
                    <div className="card">
                      <h3>{skill.displayName}</h3>
                      <p>{skill.description}</p>
                      
                      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                        {skill.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="tag">{tag}</span>
                        ))}
                      </div>
                      
                      <div className="skill-meta">
                        <span>by {skill.author}</span>
                        <div className="skill-stats">
                          <span className="stat">
                            <Download size={14} />
                            {skill.downloads}
                          </span>
                          <span className="stat">
                            <Star size={14} />
                            {skill.stars}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <p>Boop Marketplace — Open source skills for AI agents</p>
        </div>
      </footer>
    </>
  );
}