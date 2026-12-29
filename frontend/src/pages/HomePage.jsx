import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import NodeGraph from "../components/NodeGraph";
import ThemeToggle from "../components/ThemeToggle";
import "./HomePage.css";

const SECTION_IDS = ["home", "courses", "about", "contact"];

const COURSES = [
  {
    code: "PAI-101",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Python for Data & AI",
    desc: "Core syntax, data structures and clean-code habits, taught against real datasets instead of toy exercises.",
    chips: ["Syntax & OOP", "File I/O", "Git"],
    duration: "8 weeks",
  },
  {
    code: "PAI-140",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Data Analysis with Pandas",
    desc: "Wrangle, clean and visualise real-world data — the groundwork every ML course after this one assumes.",
    chips: ["Pandas", "NumPy", "Matplotlib"],
    duration: "6 weeks",
  },
  {
    code: "PAI-220",
    level: "applied",
    levelLabel: "Applied",
    title: "Machine Learning Fundamentals",
    desc: "Regression through gradient-boosted trees — build, evaluate and explain models you'd defend to a stakeholder.",
    chips: ["scikit-learn", "Feature Eng.", "Model Eval"],
    duration: "10 weeks",
  },
  {
    code: "PAI-310",
    level: "applied",
    levelLabel: "Applied",
    title: "Deep Learning & Neural Networks",
    desc: "CNNs, RNNs and transformers from first principles, with every architecture implemented by hand once.",
    chips: ["PyTorch", "CNN/RNN", "Transformers"],
    duration: "12 weeks",
  },
  {
    code: "PAI-410",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Generative AI & LLM Systems",
    desc: "Fine-tuning, RAG pipelines and agent orchestration — ending in a deployed project, not a slide deck.",
    chips: ["LLM APIs", "RAG", "Agents"],
    duration: "10 weeks",
  },
  {
    code: "PAI-430",
    level: "advanced",
    levelLabel: "Advanced",
    title: "MLOps & Production Deployment",
    desc: "Ship what you trained — CI/CD for models, monitoring, drift detection and serving at scale.",
    chips: ["Docker", "CI/CD", "Monitoring"],
    duration: "8 weeks",
  },
];

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" rx="17" fill="#1E2158" />
      <circle cx="16" cy="24" r="5.5" fill="#F0923A" />
      <circle cx="40" cy="24" r="5.5" fill="#F0923A" />
      <circle cx="50" cy="13" r="4.5" fill="#2BBFA0" />
      <path d="M40 24 L50 13" stroke="#2BBFA0" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 24 H44" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M24 24 V46" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M38 24 C38 38 38 44 34 46" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function HomePage() {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    const visible = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.set(entry.target.id, entry.intersectionRatio);
        }
        let topId = activeSection;
        let topRatio = 0;
        for (const [id, ratio] of visible) {
          if (ratio > topRatio) {
            topRatio = ratio;
            topId = id;
          }
        }
        if (topRatio > 0) setActiveSection(topId);
      },
      { rootMargin: "-88px 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="home">
      <header className="site-nav">
        <div className="nav-inner">
          <a className="brand" href="#home" aria-label="P-AI Trainings home">
            <BrandMark />
            <div>
              <div className="brand-word">
                P<span>-</span>AI
              </div>
              <div className="brand-sub">TRAININGS</div>
            </div>
          </a>

          <nav className="menu" aria-label="Primary">
            <a href="#home" className={activeSection === "home" ? "active" : ""}>
              Home
            </a>
            <a href="#courses" className={activeSection === "courses" ? "active" : ""}>
              Courses
            </a>
            <a href="#about" className={activeSection === "about" ? "active" : ""}>
              About Us
            </a>
            <a href="#contact" className={activeSection === "contact" ? "active" : ""}>
              Contact
            </a>
          </nav>

          <div className="nav-cta">
            <ThemeToggle />
            {user ? (
              <>
                {(user.role === "Admin" || user.role === "SuperAdmin") && (
                  <Link className="btn btn-ghost" to="/dashboard">
                    Dashboard
                  </Link>
                )}
                <button className="btn btn-solid" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-ghost" to="/login">
                  Log in
                </Link>
                <Link className="btn btn-solid" to="/register">
                  Enroll now
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">Python · Machine Learning · Generative AI</span>
              <h1>
                Learn to build with AI, <em>taught by people who ship it.</em>
              </h1>
              <p className="lede">
                P-AI Trainings runs small, mentor-led batches that take you from your first <code>for</code> loop to
                deploying production machine-learning systems — with a syllabus rebuilt every quarter alongside
                working engineers.
              </p>
              <div className="hero-actions">
                <a className="btn btn-solid btn-lg" href="#courses">
                  Explore courses
                </a>
                <a className="btn btn-outline-light btn-lg" href="#contact">
                  Talk to an advisor
                </a>
              </div>
              <div className="stat-row">
                <div className="stat">
                  <b>38</b>
                  <span>batches graduated</span>
                </div>
                <div className="stat">
                  <b>1,200+</b>
                  <span>alumni placed</span>
                </div>
                <div className="stat">
                  <b>4.8/5</b>
                  <span>mentor rating</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <NodeGraph nodeCount={26} speed={0.18} linkDist={130} lineAlpha={0.22} />
              <span className="tag" style={{ top: "9%", left: "8%" }}>
                Python
              </span>
              <span className="tag" style={{ top: "14%", right: "10%" }}>
                GenAI
              </span>
              <span className="tag" style={{ bottom: "12%", left: "12%" }}>
                Pandas
              </span>
              <span className="tag" style={{ bottom: "20%", right: "8%" }}>
                ML Ops
              </span>
            </div>
          </div>
        </section>

        <section className="block" id="courses">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Curriculum</span>
                <h2>Five tracks. One progression.</h2>
              </div>
              <p>Every track maps to the next — start wherever your background places you, and move up as batches complete.</p>
            </div>

            <div className="course-grid">
              {COURSES.map((c) => (
                <article className="course-card" key={c.code}>
                  <div className="course-top">
                    <span className="course-code">{c.code}</span>
                    <span className={`level-pill level-${c.level}`}>{c.levelLabel}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <p className="desc">{c.desc}</p>
                  <div className="topic-chips">
                    {c.chips.map((chip) => (
                      <span className="chip" key={chip}>
                        {chip}
                      </span>
                    ))}
                  </div>
                  <div className="course-meta">
                    <span className="dur">{c.duration}</span>
                    <a href="#contact">Enroll →</a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block" id="about">
          <div className="wrap about-grid">
            <div>
              <span className="eyebrow">About us</span>
              <p className="about-quote" style={{ marginTop: "1.1rem" }}>
                "We stopped hiring <span className="hl">trainers</span> and started hiring{" "}
                <span className="hl">practitioners</span> — every mentor here still ships models for a living."
              </p>
              <p className="about-body">
                P-AI Trainings started in 2021 as a weekend study group for working engineers switching into machine
                learning. Four years on, we're still run the same way: small batches, mentors who are in industry
                right now, and a syllabus that gets rewritten whenever the field moves — which, lately, is often.
              </p>

              <dl className="fact-list">
                <div>
                  <dt>12</dt>
                  <dd>mentors, all practicing engineers</dd>
                </div>
                <div>
                  <dt>18</dt>
                  <dd>max students per batch</dd>
                </div>
                <div>
                  <dt>2021</dt>
                  <dd>founded, Hyderabad</dd>
                </div>
                <div>
                  <dt>94%</dt>
                  <dd>batch completion rate</dd>
                </div>
              </dl>
            </div>

            <div className="about-visual">
              <NodeGraph nodeCount={16} speed={0.1} linkDist={150} lineAlpha={0.18} />
            </div>
          </div>
        </section>

        <section className="block" id="contact">
          <div className="wrap contact-grid">
            <div>
              <span className="eyebrow">Contact</span>
              <h2 style={{ marginTop: "0.8rem", fontSize: "clamp(1.8rem,2.6vw,2.2rem)" }}>
                Still deciding on a track?
              </h2>
              <p style={{ color: "var(--text-muted)", marginTop: "0.9rem", lineHeight: 1.6, maxWidth: "40ch" }}>
                Tell us where you're starting from and where you want to land — an advisor will map a track to it
                within one working day.
              </p>

              <div className="contact-info-list">
                <div className="contact-info-item">
                  <span className="dot">@</span>
                  <div>
                    <strong>admissions@paitrainings.com</strong>
                    <span>General enquiries &amp; enrolment</span>
                  </div>
                </div>
                <div className="contact-info-item">
                  <span className="dot">#</span>
                  <div>
                    <strong>+91 98765 43210</strong>
                    <span>Mon–Sat, 10:00–19:00 IST</span>
                  </div>
                </div>
                <div className="contact-info-item">
                  <span className="dot">&gt;</span>
                  <div>
                    <strong>Hyderabad, India</strong>
                    <span>Cohort sessions held on-site &amp; online</span>
                  </div>
                </div>
              </div>
            </div>

            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <div className="brand-word">
              P<span style={{ color: "#f0923a" }}>-</span>AI{" "}
              <span style={{ color: "#8d92ad", fontWeight: 400 }}>Trainings</span>
            </div>
            <p>Mentor-led Python, machine learning and generative AI programs for people who intend to ship, not just learn.</p>
          </div>
          <div className="footer-col">
            <h4>Site</h4>
            <ul>
              <li>
                <a href="#home">Home</a>
              </li>
              <li>
                <a href="#courses">Courses</a>
              </li>
              <li>
                <a href="#about">About Us</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Tracks</h4>
            <ul>
              <li>
                <a href="#courses">Foundation</a>
              </li>
              <li>
                <a href="#courses">Applied</a>
              </li>
              <li>
                <a href="#courses">Advanced</a>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              <li>
                <Link to="/login">Log in</Link>
              </li>
              <li>
                <Link to="/register">Enroll now</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© 2026 P-AI Trainings. All rights reserved.</span>
          <span>Hyderabad, India</span>
        </div>
      </footer>
    </div>
  );
}

function ContactForm() {
  function handleSubmit(e) {
    e.preventDefault();
  }

  return (
    <form className="contact-card" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="field">
          <label htmlFor="cf-name">Name</label>
          <input id="cf-name" type="text" placeholder="Your full name" required />
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email</label>
          <input id="cf-email" type="email" placeholder="you@email.com" required />
        </div>
      </div>
      <div className="field">
        <label htmlFor="cf-track">Track you're interested in</label>
        <select id="cf-track">
          <option>Python for Data &amp; AI — PAI-101</option>
          <option>Machine Learning Fundamentals — PAI-220</option>
          <option>Deep Learning &amp; Neural Networks — PAI-310</option>
          <option>Generative AI &amp; LLM Systems — PAI-410</option>
          <option>Not sure yet — advise me</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="cf-msg">Message</label>
        <textarea id="cf-msg" placeholder="Current background, goals, timeline..." />
      </div>
      <button className="btn btn-solid" type="submit">
        Send message
      </button>
    </form>
  );
}
