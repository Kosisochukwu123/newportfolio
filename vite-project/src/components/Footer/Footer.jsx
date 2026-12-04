import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getLenis } from "../../utils/smoothScroll";
import SocialIcon from "../Contact/SocialIcon"; // fix the path to where you put SocialIcon.jsx
import BugReportModal from "./BugReportModal";
import "./Footer.css";

const DEFAULT_COMPANY = {
  name: "GH Studios",
  email: "Kosiogbunuko@gmail.com",
  location: "Uyo, Nigeria",
  timezone: "Africa/Lagos",
  availableForWork: true,
  socials: [
    { label: "GitHub", url: "#" }, // put your real links in the admin
    { label: "LinkedIn", url: "#" },
    { label: "Instagram", url: "#" },
  ],
};

const NAV = [
  { label: "Home", to: "/#hero" },
  { label: "About", to: "/#about" },
  { label: "Projects", to: "/#cases" },
  { label: "Team", to: "/team" },
  { label: "Contact", to: "/contact" },
];

const DEFAULT_SERVICES = [
  "Web Development",
  "Cyber Security",
  "Backend Systems",
  "UI / UX Design",
  "Videography & Motion",
];

const MAX_BRAND_PX = 260; // the watermark never grows past this, however short the name

const formatTime = (timeZone) => {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return "";
  }
};

export default function Footer({ company = {} }) {
  const c = {
    ...DEFAULT_COMPANY,
    ...company,
    // use the defaults when the admin has no social links saved yet
    socials: company.socials?.length
      ? company.socials
      : DEFAULT_COMPANY.socials,
  };

  const available = c.availableForWork ?? c.available ?? true;
  const timezone = c.timezone || c.timeZone || DEFAULT_COMPANY.timezone;

  const socials = (c.socials || [])
    .map((social) => ({ ...social, href: social.url || social.href || "" }))
    .filter((social) => social.href);

  const services = c.services?.length > 0 ? c.services : DEFAULT_SERVICES;

  // The huge name at the bottom. Normally the company name; set `brandText` on the
  // company to show something else (for example "God's Hand Studios").
  const brandText = c.brandText || c.name;

  const footerRef = useRef(null);
  const brandRef = useRef(null);
  const brandInnerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [bugModalOpen, setBugModalOpen] = useState(false);
  const [time, setTime] = useState(() => formatTime(timezone));

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const updateTime = () => setTime(formatTime(timezone));
    updateTime();
    const id = setInterval(updateTime, 30000);
    return () => clearInterval(id);
  }, [timezone]);

  // Make the whole name fit on one line, at any length and any screen width. (Before, a
  // long name was wider than the screen and got cropped at both ends, so only the middle
  // of it showed.)
  useLayoutEffect(() => {
    const box = brandRef.current;
    const inner = brandInnerRef.current;
    if (!box || !inner) return;

    const fit = () => {
      inner.style.fontSize = "100px";
      const natural = inner.getBoundingClientRect().width; // the whole name, at 100px
      const available = box.clientWidth - 32; // minus the side padding
      if (!natural || available <= 0) return;
      inner.style.fontSize = `${Math.min((available / natural) * 100, MAX_BRAND_PX).toFixed(1)}px`;
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit); // widths change once the font loads
    return () => ro.disconnect();
  }, [brandText]);

  const scrollToTop = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // a soft lime glow follows the cursor over the dark card (CSS variables, no re-render)
  const onHeroMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--fx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--fy", `${e.clientY - r.top}px`);
  };

  // the services line is shown twice, so the scrolling loop has no gap
  const marquee = [...services, ...services];

  return (
    <footer ref={footerRef} className={`footer${inView ? " is-in" : ""}`}>
      <div className="footer-container">
        {/* ---------- dark call-to-action card ---------- */}
        <div
          className="footer-hero ft-rise"
          style={{ "--d": 0 }}
          onMouseMove={onHeroMove}
        >
          <div
            className={`footer-hero-grid${socials.length ? "" : " is-single"}`}
          >
            <div className="footer-left">
              <div className="ft-rise" style={{ "--d": 1 }}>
                <p className="footer-status">
                  <span
                    className={`footer-dot${available ? "" : " is-off"}`}
                    aria-hidden="true"
                  />
                  {available
                    ? "Available for new projects"
                    : "Fully booked right now"}
                  <span className="footer-status-sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="footer-time">
                    {c.location} {time}
                  </span>
                </p>
              </div>

              <h2 className="footer-heading ft-rise" style={{ "--d": 2 }}>
                Let&rsquo;s build something
                <span className="footer-accent"> great.</span>
              </h2>

              <p className="footer-description ft-rise" style={{ "--d": 3 }}>
                Looking for web development, cybersecurity solutions, backend
                systems, or digital product design? Let&rsquo;s create something
                users actually remember.
              </p>

              <div className="footer-buttons ft-rise" style={{ "--d": 4 }}>
                <Link to="/contact" className="btn btn-primary footer-cta">
                  Start a project
                  <span className="footer-cta-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>

                <button
                  type="button"
                  className="btn btn-outline footer-bug"
                  onClick={() => setBugModalOpen(true)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M9 7a3 3 0 0 1 6 0M8 10h8v5a4 4 0 0 1-8 0zM4 12h4M16 12h4M5 19l3-2M19 19l-3-2M5 6l3 2M19 6l-3 2" />
                  </svg>
                  Report a bug
                </button>
              </div>
            </div>

            {/* the social links, with each platform's own logo */}
            {socials.length > 0 && (
              <aside className="footer-connect ft-rise" style={{ "--d": 4 }}>
                <p className="footer-connect-label">Follow along</p>
                <div className="footer-connect-icons">
                  {socials.map((social, index) => (
                    <SocialIcon
                      key={`${social.label}-${index}`}
                      social={social}
                      className="is-lg"
                    />
                  ))}
                </div>
                <p className="footer-connect-note">
                  Find us online for launches, case studies and new work.
                </p>
              </aside>
            )}
          </div>

          {/* slow scrolling line of services */}
          <div className="footer-marquee" aria-hidden="true">
            <div className="footer-marquee-track">
              {marquee.map((service, index) => (
                <span key={`${service}-${index}`}>
                  {service}
                  <i>✦</i>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- links, on white ---------- */}
        <div className="footer-links">
          <nav
            className="footer-block ft-rise"
            style={{ "--d": 3 }}
            aria-label="Footer navigation"
          >
            <h4>Navigation</h4>
            {NAV.map((link) => (
              <Link key={link.label} to={link.to} className="footer-link">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="footer-block ft-rise" style={{ "--d": 4 }}>
            <h4>Services</h4>
            {services.map((service, index) => (
              <span key={`${service}-${index}`} className="footer-link">
                {service}
              </span>
            ))}
          </div>

          <div
            className="footer-block footer-block-contact ft-rise"
            style={{ "--d": 5 }}
          >
            <h4>Say hello</h4>

            {c.email && (
              <a href={`mailto:${c.email}`} className="footer-mail">
                {c.email}
                <span aria-hidden="true">↗</span>
              </a>
            )}

            <p className="footer-plain">{c.location}</p>
          </div>
        </div>

        {/* ---------- bottom bar ---------- */}
        <div className="footer-bottom ft-rise" style={{ "--d": 6 }}>
          <p>
            &copy; {new Date().getFullYear()} {c.name}
          </p>

          <div className="footer-bottom-right">
            {socials.length > 0 && (
              <div className="footer-socials">
                {socials.map((social, index) => (
                  <SocialIcon
                    key={`${social.label}-${index}`}
                    social={social}
                    className="is-sm"
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              className="footer-back-to-top"
              onClick={scrollToTop}
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <span className="footer-back-to-top-arrow" aria-hidden="true">
                ↑
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* the huge name: always shows in full, one letter at a time rising in */}
      <div className="footer-brand" ref={brandRef} aria-hidden="true">
        <div className="footer-brand-inner" ref={brandInnerRef}>
          {[...brandText].map((ch, index) => (
            <span
              key={index}
              className="footer-brand-letter"
              style={{ "--l": index }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </div>
      </div>

      {bugModalOpen && (
        <BugReportModal onClose={() => setBugModalOpen(false)} />
      )}
    </footer>
  );
}
