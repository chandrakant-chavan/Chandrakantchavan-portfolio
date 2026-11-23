import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Mail, Menu, X } from 'lucide-react';
import {
  FaLinkedinIn,
  FaGithub,
  FaFacebookF,
  FaInstagram,
  FaWhatsapp
} from 'react-icons/fa';

const navItems = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "certifications", label: "Certs" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" }
];

// Luxury CC Monogram Logo matching user reference style
const MonogramLogo = ({ size = 42 }) => (
  <svg
    viewBox="0 0 100 100"
    width={size}
    height={size}
    className="rounded-2xl transition-transform duration-300 group-hover:scale-105 drop-shadow-xs"
  >
    <defs>
      <linearGradient id="monogramGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="26" fill="#fffdf7" stroke="#fde68a" strokeWidth="3.5" />
    <text
      x="36"
      y="67"
      fontFamily="'Playfair Display', Georgia, serif"
      fontSize="52"
      fontWeight="700"
      fill="#111827"
      textAnchor="middle"
      letterSpacing="-0.04em"
    >
      C
    </text>
    <text
      x="64"
      y="67"
      fontFamily="'Playfair Display', Georgia, serif"
      fontSize="52"
      fontWeight="700"
      fill="url(#monogramGold)"
      textAnchor="middle"
      letterSpacing="-0.04em"
    >
      C
    </text>
  </svg>
);

export default function Navbar({ activeSection, setActiveSection }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const portfolio = usePortfolio();
  const personalInfo = portfolio?.personalInfo || {};

  const scrollToSection = (id) => {
    setActiveSection(id);
    const elem = document.getElementById(id);
    if (elem) {
      const offset = 80;
      const top = elem.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
    setMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
        {/* Brand logo & title matching Image 1 */}
        <button
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            setActiveSection("about");
          }}
          className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none cursor-pointer"
          aria-label="Scroll to top"
        >
          <div className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 shrink-0">
            <img
              src={personalInfo?.logoImage || "/clogo.webp"}
              alt={`${personalInfo?.brandName || "Chandrakant"} Logo`}
              width="56"
              height="56"
              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.target.src = "/clogo.webp";
              }}
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-gray-900 group-hover:text-amber-600 transition-colors leading-tight">
              Chandrakant<span className="text-amber-500">.</span>dev
            </span>
            <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-widest text-gray-500 font-bold leading-tight">
              FULL-STACK &amp; AI
            </span>
          </div>
        </button>

        {/* Center Desktop Navigation Capsule matching Image 1 */}
        <div className="hidden md:flex items-center space-x-1 p-1 bg-gray-100/90 rounded-full border border-gray-200/60 shadow-inner backdrop-blur-sm">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`relative px-4 py-1.5 rounded-full font-semibold text-sm transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "text-amber-700 font-bold bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-amber-300/80"
                    : "text-gray-600 hover:text-gray-900 font-medium"
                }`}
                aria-label={`Navigate to ${item.label} section`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl bg-gray-100/90 text-gray-700 hover:bg-gray-200 hover:text-gray-900 active:scale-95 transition-all duration-200 cursor-pointer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Desktop Social Icons matching exact Image 1 order */}
        <div className="hidden md:flex items-center space-x-1">
          {/* Email */}
          <a
            href={`mailto:${personalInfo.email || "chandrakant150805@gmail.com"}`}
            aria-label="Email Chandrakant Chavan"
            className="p-2 rounded-full text-gray-600 hover:text-amber-600 hover:bg-amber-50 hover:scale-110 active:scale-95 transition-all duration-200"
            title="Email"
          >
            <Mail size={17} />
          </a>
          {/* LinkedIn */}
          <a
            href={personalInfo.socials?.linkedin || "https://www.linkedin.com/in/chandrakant-chavan-5572563b3"}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit LinkedIn Profile"
            className="p-2 rounded-full text-gray-600 hover:text-amber-600 hover:bg-amber-50 hover:scale-110 active:scale-95 transition-all duration-200"
            title="LinkedIn"
          >
            <FaLinkedinIn size={16} />
          </a>
          {/* GitHub */}
          <a
            href={personalInfo.socials?.github || "https://github.com/chandrakant-chavan"}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit GitHub Profile"
            className="p-2 rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-100 hover:scale-110 active:scale-95 transition-all duration-200"
            title="GitHub"
          >
            <FaGithub size={16} />
          </a>
          {/* Facebook */}
          <a
            href={personalInfo.socials?.facebook || "https://facebook.com/"}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Facebook Profile"
            className="p-2 rounded-full text-gray-600 hover:text-amber-600 hover:bg-amber-50 hover:scale-110 active:scale-95 transition-all duration-200"
            title="Facebook"
          >
            <FaFacebookF size={15} />
          </a>
          {/* Instagram */}
          <a
            href={personalInfo.socials?.instagram || "https://www.instagram.com/c_4_crazyboy"}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Instagram Profile"
            className="p-2 rounded-full text-gray-600 hover:text-amber-600 hover:bg-amber-50 hover:scale-110 active:scale-95 transition-all duration-200"
            title="Instagram"
          >
            <FaInstagram size={16} />
          </a>
          {/* WhatsApp */}
          <a
            href={personalInfo.socials?.whatsapp || "https://wa.me/919373817433?text=Hi%20Chandrakant!%20I%20came%20across%20your%20portfolio%20and%20would%20like%20to%20connect%20regarding%20a%20project%20%2F%20opportunity."}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Connect on WhatsApp"
            className="p-2 rounded-full text-gray-600 hover:text-amber-600 hover:bg-amber-50 hover:scale-110 active:scale-95 transition-all duration-200"
            title="WhatsApp"
          >
            <FaWhatsapp size={16} />
          </a>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/98 backdrop-blur-md border-t border-gray-200 shadow-lg relative z-50 transition-all duration-300">
          <div className="px-6 py-4 space-y-3 relative z-50">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      scrollToSection(item.id);
                    }}
                    className={`block w-full text-left px-4 py-3 rounded-xl font-semibold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                        : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    {item.label}
                  </button>
                </div>
              );
            })}

            {/* Social icons row in mobile menu */}
            <div className="flex flex-wrap justify-center gap-3 pt-4 border-t border-gray-200">
              <a
                href={`mailto:${personalInfo.email || "chandrakant150805@gmail.com"}`}
                aria-label="Email Chandrakant Chavan"
                className="p-3 rounded-full bg-gray-100 text-gray-600 hover:text-amber-600 hover:bg-amber-50 active:scale-95 transition-all"
              >
                <Mail size={18} />
              </a>
              <a
                href={personalInfo.socials?.linkedin || "https://www.linkedin.com/in/chandrakant-chavan-5572563b3"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit LinkedIn Profile"
                className="p-3 rounded-full bg-gray-100 text-gray-600 hover:text-amber-600 hover:bg-amber-50 active:scale-95 transition-all"
              >
                <FaLinkedinIn size={18} />
              </a>
              <a
                href={personalInfo.socials?.github || "https://github.com/chandrakant-chavan"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit GitHub Profile"
                className="p-3 rounded-full bg-gray-100 text-gray-700 hover:text-gray-900 hover:bg-gray-200 active:scale-95 transition-all"
              >
                <FaGithub size={18} />
              </a>
              <a
                href={personalInfo.socials?.facebook || "https://facebook.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Facebook Profile"
                className="p-3 rounded-full bg-gray-100 text-gray-700 hover:text-amber-600 hover:bg-amber-50 active:scale-95 transition-all"
              >
                <FaFacebookF size={18} />
              </a>
              <a
                href={personalInfo.socials?.instagram || "https://www.instagram.com/c_4_crazyboy"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Instagram Profile"
                className="p-3 rounded-full bg-gray-100 text-gray-700 hover:text-amber-600 hover:bg-amber-50 active:scale-95 transition-all"
              >
                <FaInstagram size={18} />
              </a>
              <a
                href={personalInfo.socials?.whatsapp || "https://wa.me/919373817433?text=Hi%20Chandrakant!%20I%20came%20across%20your%20portfolio%20and%20would%20like%20to%20connect%20regarding%20a%20project%20%2F%20opportunity."}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect on WhatsApp"
                className="p-3 rounded-full bg-gray-100 text-gray-700 hover:text-amber-600 hover:bg-amber-50 active:scale-95 transition-all"
              >
                <FaWhatsapp size={18} />
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
