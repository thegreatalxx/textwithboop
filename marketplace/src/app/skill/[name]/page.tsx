"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { 
  ArrowLeft, Download, Star, GitBranch, Check, 
  ExternalLink, Clock, Tag, User 
} from "lucide-react";

interface Skill {
  name: string;
  displayName: string;
  description: string;
  fullDescription: string;
  category: string;
  tags: string[];
  author: string;
  authorUrl: string;
  repoUrl: string;
  npmPackage: string;
  version: string;
  downloads: number;
  stars: number;
  featured: boolean;
}

export default function SkillPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [loading, setLoading] = useState(true);
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    fetchSkill();
  }, [params.name]);

  async function fetchSkill() {
    try {
      const res = await fetch(`/api/skills/${params.name}`);
      const data = await res.json();
      setSkill(data.skill);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function installSkill() {
    if (!session) return;
    
    setInstalling(true);
    try {
      await fetch(`/api/skills/install`, {
        method: "POST",
        body: JSON.stringify({ skillName: params.name }),
      });
      setInstalled(true);
    } catch (e) {
      console.error(e);
    } finally {
      setInstalling(false);
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        Loading...
      </div>
    );
  }

  if (!skill) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        <h1>Skill not found</h1>
        <Link href="/" className="btn btn-primary">Back to Marketplace</Link>
      </div>
    );
  }

  return (
    <>
      <nav className="nav">
        <div className="container">
          <Link href="/" className="nav-brand" style={{ gap: "0.5rem" }}>
            <ArrowLeft size={20} />
            <span>Back to Marketplace</span>
          </Link>
        </div>
      </nav>

      <main>
        <div className="container" style={{ padding: "2rem 0" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "2rem" }}>
            <div>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                <span className="badge">{skill.category}</span>
                {skill.featured && (
                  <span className="badge" style={{ background: "var(--accent)", color: "white" }}>
                    Featured
                  </span>
                )}
              </div>
              
              <h1 style={{ fontSize: "2.5rem", margin: "0 0 1rem" }}>{skill.displayName}</h1>
              <p style={{ fontSize: "1.25rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                {skill.description}
              </p>

              <div style={{ display: "flex", gap: "1.5rem", marginBottom: "2rem", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <User size={16} />
                  <a href={skill.authorUrl} target="_blank" rel="noopener">{skill.author}</a>
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <Download size={16} />
                  {skill.downloads} downloads
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <Star size={16} />
                  {skill.stars} stars
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <GitBranch size={16} />
                  v{skill.version}
                </span>
              </div>

              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem" }}>
                {skill.tags.map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>

              <div className="card" style={{ marginBottom: "2rem" }}>
                <h3 style={{ marginTop: 0 }}>About this skill</h3>
                <p style={{ whiteSpace: "pre-wrap" }}>{skill.fullDescription || skill.description}</p>
              </div>

              <div className="card">
                <h3 style={{ marginTop: 0 }}>Installation</h3>
                <p>Install this skill using the Boop CLI:</p>
                <pre style={{ 
                  background: "var(--bg)", 
                  padding: "1rem", 
                  borderRadius: "0.5rem",
                  overflow: "auto"
                }}>
                  <code>boop install {skill.name}</code>
                </pre>
                
                <p style={{ marginTop: "1rem", marginBottom: 0 }}>Or via npm:</p>
                <pre style={{ 
                  background: "var(--bg)", 
                  padding: "1rem", 
                  borderRadius: "0.5rem",
                  overflow: "auto"
                }}>
                  <code>npm install @boop/skills-{skill.name}</code>
                </pre>
              </div>
            </div>

            <div>
              <div className="card" style={{ position: "sticky", top: "1rem" }}>
                <button 
                  onClick={installSkill}
                  disabled={!session || installing || installed}
                  className={`btn ${installed ? "btn-secondary" : "btn-primary"}`}
                  style={{ width: "100%", justifyContent: "center", marginBottom: "1rem" }}
                >
                  {installing ? (
                    <>Installing...</>
                  ) : installed ? (
                    <>
                      <Check size={16} />
                      Installed
                    </>
                  ) : (
                    <>
                      <Download size={16} />
                      Install Skill
                    </>
                  )}
                </button>
                
                {session && installed === false && (
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center" }}>
                    Sign in to install
                  </p>
                )}

                <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "1.5rem 0" }} />
                
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem", fontSize: "0.875rem" }}>
                  <a href={skill.repoUrl} target="_blank" rel="noopener" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <GitBranch size={16} />
                    View Source
                    <ExternalLink size={14} />
                  </a>
                  
                  {skill.npmPackage && (
                    <a href={`https://npmjs.com/package/${skill.npmPackage}`} target="_blank" rel="noopener" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <Tag size={16} />
                      npm package
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}