import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import NodeGraph from "../components/NodeGraph";
import ThemeToggle from "../components/ThemeToggle";
import "./HomePage.css";

const SECTION_IDS = ["home", "courses", "about", "contact"];

const LEVEL_ORDER = [
  { level: "foundation", label: "Foundation" },
  { level: "applied", label: "Applied" },
  { level: "advanced", label: "Advanced" },
];

const COURSES = [
  {
    code: "CA-101",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Claude 101",
    desc: "A hands-on first look at collaborating with Claude — from your first message to a shareable result, with room to extend what Claude can do.",
    chips: ["Collaborate Effectively", "Extend Capabilities", "Daily Workflow"],
    duration: "1.5 hours",
  },
  {
    code: "CA-102",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Claude Code 101",
    desc: "Set up and use Claude Code on a real codebase, covering installation, prompting, daily workflows and customization.",
    chips: ["Agentic Loop", "First Prompt", "Daily Workflows", "Customization"],
    duration: "1.5 hours",
  },
  {
    code: "CA-103",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Introduction to Claude Cowork",
    desc: "Hand Claude a whole task across your files and apps, and get back a document, spreadsheet or deck ready to review.",
    chips: ["Setup", "Customization", "Chrome & M365", "Security"],
    duration: "2.5 hours",
  },
  {
    code: "CA-104",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Introduction to Claude Tag",
    desc: "Work with Claude inside your team's Slack workspace, from a single question to an ongoing task Claude looks after for weeks.",
    chips: ["Slack Basics", "Channel Customization", "Task Delegation"],
    duration: "2.5 hours",
  },
  {
    code: "CA-105",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Claude Platform 101",
    desc: "Bridge the gap between chatting with Claude and shipping production software, from your first API call to an autonomous agent.",
    chips: ["API Fundamentals", "Agent Loops", "MCP & Skills", "Managed Agents"],
    duration: "1.5 hours",
  },
  {
    code: "CA-106",
    level: "applied",
    levelLabel: "Applied",
    title: "Claude Code in Action",
    desc: "Configure Claude Code to work for hours unsupervised, then verify and ship what it produced.",
    chips: ["Long Sessions", "Permissions", "Automation", "Verification"],
    duration: "1 hour",
  },
  {
    code: "CA-107",
    level: "applied",
    levelLabel: "Applied",
    title: "Build an MCP Server",
    desc: "Connect Claude to an API so it can look up information and take action on your team's behalf, using the Model Context Protocol.",
    chips: ["Tool Descriptions", "Resources & Prompts", "Remote Deployment"],
    duration: "2.5 hours",
  },
  {
    code: "CA-108",
    level: "applied",
    levelLabel: "Applied",
    title: "Introduction to Model Context Protocol",
    desc: "Build MCP servers and clients from scratch with the Python SDK, covering the tools, resources and prompts that connect Claude to external services.",
    chips: ["MCP Architecture", "Servers", "Clients"],
    duration: "1 hour",
  },
  {
    code: "CA-109",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Model Context Protocol: Advanced Topics",
    desc: "Go beyond MCP basics into sampling, notifications and roots, for engineers building production MCP servers.",
    chips: ["Sampling", "Transports", "Production MCP"],
    duration: "1.5 hours",
  },
  {
    code: "CA-110",
    level: "applied",
    levelLabel: "Applied",
    title: "Introduction to Subagents",
    desc: "Delegate tasks to subagents in Claude Code so your main conversation stays focused on the work that matters.",
    chips: ["Subagent Basics", "Design", "Delegation"],
    duration: "30 minutes",
  },
  {
    code: "CA-111",
    level: "applied",
    levelLabel: "Applied",
    title: "Introduction to Agent Skills",
    desc: "Teach Claude Code how you want a task done once, then reuse that knowledge across every future session.",
    chips: ["Creating Skills", "Multi-file Config", "Sharing & Troubleshooting"],
    duration: "1 hour",
  },
  {
    code: "CA-112",
    level: "advanced",
    levelLabel: "Advanced",
    title: "The AI-Native SDLC Playbook",
    desc: "Bring Claude into every stage of the software development lifecycle, from planning through deployment and maintenance.",
    chips: ["Plan & Design", "Build & Test", "Deploy & Maintain"],
    duration: "1.5 hours",
  },
  {
    code: "CA-113",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Deploying Claude Enterprise with Confidence",
    desc: "Decide how Claude works at your company across five key decisions, and leave with a rollout plan for stakeholders.",
    chips: ["Structure & Access", "Governance", "Spend & Visibility"],
    duration: "2.5 hours",
  },
  {
    code: "CA-114",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency: Framework and Foundations",
    desc: "Learn to collaborate with AI effectively, efficiently, ethically and safely using the 4D framework — Delegation, Description, Discernment and Diligence.",
    chips: ["4D Framework", "Prompting Techniques", "Discernment Loop"],
    duration: "4 hours",
  },
  {
    code: "CA-115",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Capabilities and Limitations",
    desc: "Understand why AI gets some things right and others wrong, so you know when to trust an answer and how to fix a bad one.",
    chips: ["Next-Token Prediction", "Knowledge & Memory", "Steerability"],
    duration: "3.5 hours",
  },
  {
    code: "CA-116",
    level: "foundation",
    levelLabel: "Foundation",
    title: "Building Effective Human-Agent Teams",
    desc: "Prepare your team for multiplayer AI, where people and agents work side by side toward a shared goal.",
    chips: ["Multiplayer AI", "Agent Teammates", "Org Readiness"],
    duration: "45 minutes",
  },
  {
    code: "CA-117",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for Scientists",
    desc: "Put AI to work on your research a few minutes a day, while the thinking and the decisions stay yours.",
    chips: ["Context & Goals", "Agentic Workflows", "Benchmarks"],
    duration: "3 hours",
  },
  {
    code: "CA-118",
    level: "applied",
    levelLabel: "Applied",
    title: "AI Fluency for Builders",
    desc: "Build with AI from a customer problem to a shipped product, applying the 4D framework through a hands-on project.",
    chips: ["4D for Builders", "Discernment", "Shipping"],
    duration: "3 hours",
  },
  {
    code: "CA-119",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for Creative Work",
    desc: "Decide whether, where and how to use AI in your creative practice, while protecting what makes the work yours.",
    chips: ["Creative Lenses", "Inner/Outer Loop", "AI Use Policy"],
    duration: "5 hours",
  },
  {
    code: "CA-120",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for Educators",
    desc: "Design courses and learning materials with AI, guided by your teaching expertise and the 4D framework.",
    chips: ["Course Design", "Learning Materials", "4D Framework"],
    duration: "1.5 hours",
  },
  {
    code: "CA-121",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for K-12 Educators",
    desc: "Use AI to support student learning while staying true to your values, built with Teach For America.",
    chips: ["4D Framework", "Responsible AI Use", "Classroom Practice"],
    duration: "3 hours",
  },
  {
    code: "CA-122",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for K-12 Train the Trainer",
    desc: "Lead an AI Fluency workshop for your colleagues with a ready-to-run kit built with the American Federation of Teachers.",
    chips: ["Facilitator Guide", "Workshop Kit", "4D Framework"],
    duration: "45 minutes",
  },
  {
    code: "CA-123",
    level: "applied",
    levelLabel: "Applied",
    title: "Teaching AI Fluency",
    desc: "Teach and assess AI Fluency with lessons, rubrics and assignments built for your own discipline.",
    chips: ["Teaching Approaches", "Assessment", "Disciplinary Impact"],
    duration: "4.5 hours",
  },
  {
    code: "CA-124",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for Nonprofits",
    desc: "Use AI for research, grant writing and data analysis while staying true to your mission and values.",
    chips: ["Grant Research", "Description-Discernment", "Delegation-Diligence"],
    duration: "4 hours",
  },
  {
    code: "CA-125",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for Small Businesses",
    desc: "Use AI for research, customer data and daily operations while staying true to your business's values.",
    chips: ["Market Research", "Data Protection", "Daily Operations"],
    duration: "3.5 hours",
  },
  {
    code: "CA-126",
    level: "foundation",
    levelLabel: "Foundation",
    title: "AI Fluency for Students",
    desc: "Use AI for studying and career planning while keeping the thinking — and the integrity — your own.",
    chips: ["Learning Partner", "Career Planning", "4D Framework"],
    duration: "3 hours",
  },
  {
    code: "CA-127",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Building with the Claude API",
    desc: "The full spectrum of working with Claude via the API — prompting, tool use, RAG, agents, MCP and production patterns.",
    chips: ["Prompt Engineering", "Tool Use", "RAG & Agents", "MCP"],
    duration: "9 hours",
  },
  {
    code: "CA-128",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Tool Use with the Messages API",
    desc: "Make Claude's tool calls faster, cheaper and more reliable, and add the tools Anthropic provides out of the box.",
    chips: ["Reliable Calls", "Parallel Tool Use", "Cost Optimization"],
    duration: "1.5 hours",
  },
  {
    code: "CA-129",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Give Claude the Right Context",
    desc: "Send Claude files efficiently, manage token usage, and keep long-running agents inside their context window.",
    chips: ["File Uploads", "Citations", "Token Management"],
    duration: "2 hours",
  },
  {
    code: "CA-130",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Introduction to Evals",
    desc: "Test Claude on your own data so you know which model and prompt to use, and how to keep it honest in production.",
    chips: ["Model Selection", "Eval Design", "CI & Drift"],
    duration: "1 hour",
  },
  {
    code: "CA-131",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Claude with Amazon Bedrock",
    desc: "Integrate and deploy Claude through Amazon Bedrock — API basics, tool use, RAG pipelines, agents and production patterns on AWS.",
    chips: ["Bedrock API", "RAG Pipelines", "Agents on AWS"],
    duration: "8 hours",
  },
  {
    code: "CA-132",
    level: "advanced",
    levelLabel: "Advanced",
    title: "Claude on Google Cloud",
    desc: "Work with Claude through Google Cloud's Agent Platform — setup, prompting, tool use, RAG, agents and production deployment.",
    chips: ["Agent Platform Setup", "Tool Use", "Production Deployment"],
    duration: "8.5 hours",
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
                <h2>Three tracks. One progression.</h2>
              </div>
              <p>Every track maps to the next — start wherever your background places you, and move up as batches complete.</p>
            </div>

            {LEVEL_ORDER.map(({ level, label }) => {
              const levelCourses = COURSES.filter((c) => c.level === level);
              if (levelCourses.length === 0) return null;
              return (
                <div className="level-group" key={level}>
                  <h3 className="level-heading">
                    <span className={`level-pill level-${level}`}>{label}</span>
                  </h3>
                  <div className="course-grid">
                    {levelCourses.map((c) => (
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
              );
            })}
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
          <option>Claude 101 — CA-101</option>
          <option>Claude Code 101 — CA-102</option>
          <option>Building with the Claude API — CA-127</option>
          <option>AI Fluency: Framework and Foundations — CA-114</option>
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
