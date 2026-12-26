import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  Mail,
  Building2,
  Briefcase,
  Compass,
  Landmark,
  HeartHandshake,
  LineChart,
  ArrowUpRight,
  ArrowDown,
  CheckCircle2,
  Send,
  MessageSquare,
  ExternalLink,
  Menu,
  X,
  AlertCircle,
  MapPin,
  Clock,
  FileText,
} from 'lucide-react';
import { useSiteContent } from './context/ContentContext';
import { Skiper10Preloader, SkiperTextRoll } from './components/SkiperComponents';
import { LogoIntro } from './components/LogoIntro';
import { submitInquiry } from './services/inquiryApi';
import type { InquiryResult } from './services/inquiryApi';
import {
  sanitizeText,
  validatePhoneNumber,
  checkSubmissionRateLimit,
  recordFormSubmission,
} from './utils/security';

const BlendedLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ size = 'md', className = '' }) => {
  const sizeMap = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12 sm:w-14 sm:h-14',
    lg: 'w-20 h-20 sm:w-24 sm:h-24',
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full select-none shrink-0 ${sizeMap[size]} ${className}`}
    >
      <img
        src="/whv-logo-clean.png?v=2"
        alt="White Horse Ventures Gold Emblem"
        className="relative z-10 w-full h-full object-contain rounded-full transition-transform duration-500"
      />
    </div>
  );
};

const SERVICES = [
  {
    num: '01/06',
    title: 'Real Estate Sales Management',
    tag: 'SALES MANAGEMENT',
    summary:
      'End-to-end residential project sales management, sales planning, lead management, customer engagement and transaction closures.',
    image: '/services/sales-management.jpg',
    icon: Building2,
  },
  {
    num: '02/06',
    title: 'Project Marketing & Branding',
    tag: 'POSITIONING',
    summary:
      'Strategic project positioning, brand development, marketing campaigns and promotional activities to maximise project visibility.',
    image: '/services/project-marketing.jpg',
    icon: Briefcase,
  },
  {
    num: '03/06',
    title: 'Sales-as-a-Service',
    tag: 'EXECUTION SUPPORT',
    summary:
      'Dedicated sales teams, structured sales processes and execution support that enable developers to achieve their sales objectives.',
    image: '/services/sales-as-a-service.jpg',
    icon: Landmark,
  },
  {
    num: '04/06',
    title: 'Channel Partner Management',
    tag: 'ALLIANCES',
    summary:
      'Building and managing channel partner networks, broker relationships and strategic sales alliances.',
    image: '/services/channel-partner.jpg',
    icon: HeartHandshake,
  },
  {
    num: '05/06',
    title: 'Property & Investment Consulting',
    tag: 'ADVISORY',
    summary:
      'Helping buyers and investors identify suitable residential and investment opportunities through market research and professional guidance.',
    image: '/services/investment-consulting.jpg',
    icon: LineChart,
  },
  {
    num: '06/06',
    title: 'Land & Apartment Transactions',
    tag: 'TRANSACTIONS',
    summary:
      'Professional assistance in land, residential apartment and property transactions, connecting the right opportunities with the right customers.',
    image: '/services/land-apartment.jpg',
    icon: Compass,
  },
];

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    handle: '@whitehorseventures',
    href: 'https://www.instagram.com/whitehorseventures?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    handle: 'White Horse Ventures',
    href: 'https://www.facebook.com/share/1Jnhy7ijhb/?mibextid=wwXIfr',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    handle: 'White Horse Ventures',
    href: 'https://www.linkedin.com/company/it-estates/home/',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
];

const NAV_LOADER_LABELS: Record<string, string> = {
  home: 'WHITE HORSE VENTURES',
  services: 'OUR SERVICES',
  about: 'ABOUT US',
  contact: 'CONTACT US',
  inquiry: 'INQUIRY REGISTRATION',
};

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Mandate Discovery',
    desc: 'We align on your capital horizon, asset preference, corridor thesis, and risk profile in a private briefing.',
  },
  {
    step: '02',
    title: 'Diligence & Structuring',
    desc: 'Rigorous legal title checks, RERA audits, valuation benchmarking, and transparent side-by-side advisory.',
  },
  {
    step: '03',
    title: 'Negotiation & Closure',
    desc: 'Direct developer or counterparty coordination through pricing negotiation, documentation, and registration.',
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function App() {
  const { content } = useSiteContent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inquiryPopupOpen, setInquiryPopupOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [loaderKey, setLoaderKey] = useState(0);
  const [loaderText, setLoaderText] = useState('WHITE HORSE VENTURES');
  // 'intro' is the first-load logo animation (also replayed by Home); 'section' is the Skiper loader for other nav items.
  const [loaderMode, setLoaderMode] = useState<'intro' | 'section'>('intro');
  const [introKey, setIntroKey] = useState(0);

  // Open enquiry popup every time the site loads/refreshes right after the opening logo intro
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setInquiryPopupOpen(true);
    }, 1700);
    return () => window.clearTimeout(timer);
  }, []);

  const closeInquiryPopup = () => {
    setInquiryPopupOpen(false);
  };

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    serviceOfInterest: 'Real Estate Sales Management',
    preferredTime: '11:00 AM - 01:00 PM',
    notes: '',
    website_hp: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedChannel, setSubmittedChannel] = useState<'whatsapp' | 'email' | null>(null);
  const [deliveryNotice, setDeliveryNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastValidLead, setLastValidLead] = useState<{
    name: string;
    phone: string;
    email: string;
    interest: string;
    slot: string;
    notes: string;
    summary: string;
  } | null>(null);

  const scrollToSection = (id: string, preselectedService?: string, withLoader: boolean = false) => {
    setMobileMenuOpen(false);
    setActiveSection(id);
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, serviceOfInterest: preselectedService }));
    }
    if (withLoader && NAV_LOADER_LABELS[id]) {
      setLoaderText(NAV_LOADER_LABELS[id]);
      setLoaderMode('section');
      setLoaderKey((k) => k + 1);
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      }, 450);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavClick = (id: string) => {
    if (id !== 'home') {
      scrollToSection(id, undefined, true);
      return;
    }
    setMobileMenuOpen(false);
    setActiveSection('home');
    setLoaderMode('intro');
    setIntroKey((k) => k + 1);
    window.setTimeout(() => {
      document.getElementById('home')?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
    }, 450);
  };

  const toWhatsAppNumber = (raw: string, fallback: string) => {
    const digits = (raw || fallback).replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits || fallback;
  };

  const advisoryWaNumber = toWhatsAppNumber(
    content.contact.whatsappNumber || content.contact.advisoryPhoneRaw,
    '916362906329'
  );
  const primaryEmail = (content.contact.email || 'info.whitehorseventures@gmail.com').trim();
  const ccEmailAddress = (content.contact.ccEmail || 'info@whitehorseventures.in').trim();

  const validateAndSanitizeForm = () => {
    if (formData.website_hp && formData.website_hp.trim().length > 0) {
      return { valid: false, name: '', phone: '', email: '' };
    }
    const rateCheck = checkSubmissionRateLimit(1500);
    if (!rateCheck.allowed) {
      setFormError('Please wait a moment before clicking again.');
      return { valid: false, name: '', phone: '', email: '' };
    }
    const sanitizedName = sanitizeText(formData.fullName, 60);
    if (!sanitizedName || sanitizedName.length < 2) {
      setFormError('Please enter your full name.');
      return { valid: false, name: '', phone: '', email: '' };
    }
    const phoneCheck = validatePhoneNumber(formData.phone);
    if (!phoneCheck.isValid) {
      setFormError('Please enter a valid 10-digit phone / WhatsApp number.');
      return { valid: false, name: '', phone: '', email: '' };
    }
    const formattedCustomerPhone =
      phoneCheck.cleaned.length === 10
        ? `+91 ${phoneCheck.cleaned.slice(0, 5)} ${phoneCheck.cleaned.slice(5)}`
        : phoneCheck.formatted;

    const cleanEmail = sanitizeText(formData.email, 100);
    setFormError(null);
    recordFormSubmission();
    return {
      valid: true,
      name: sanitizedName,
      phone: formattedCustomerPhone,
      email: cleanEmail,
    };
  };

  const buildMessageSummary = (validName: string, validPhone: string, validEmail: string) => {
    const interest = sanitizeText(formData.serviceOfInterest, 80);
    const slot = sanitizeText(formData.preferredTime, 40);
    const notes = sanitizeText(formData.notes, 300);

    const lines = [
      `*New Inquiry Registration — White Horse Ventures*`,
      `• *Full Name:* ${validName}`,
      `• *Phone / WhatsApp:* ${validPhone}`,
    ];
    if (validEmail) lines.push(`• *Email:* ${validEmail}`);
    lines.push(`• *Advisory Service:* ${interest}`);
    lines.push(`• *Preferred Slot:* ${slot}`);
    if (notes) lines.push(`• *Requirement Notes:* ${notes}`);
    return lines.join('\n');
  };

  const dispatchLead = async (
    name: string,
    phone: string,
    email: string,
    interest: string,
    slot: string,
    notes: string,
    channel: string
  ): Promise<InquiryResult> => {
    // The same-origin API is the only automatic delivery path. Never forward customer
    // data to an unconfigured third-party relay.
    const result = await submitInquiry({
      fullName: name,
      phone,
      email,
      serviceOfInterest: interest,
      preferredTime: slot,
      notes,
      website_hp: formData.website_hp,
      channel,
    });
    const deliveredTo = result.status === 'sent'
      ? [result.channels.gmail ? 'Gmail' : '', result.channels.whatsapp ? 'WhatsApp' : ''].filter(Boolean).join(' and ')
      : '';
    const partiallyDeliveredTo = result.status === 'partial'
      ? [result.channels.gmail ? 'Gmail' : '', result.channels.whatsapp ? 'WhatsApp' : ''].filter(Boolean).join(' and ')
      : '';
    const messages: Record<InquiryResult['status'], string> = {
      sent: deliveredTo
        ? `Inquiry ${result.status === 'sent' ? result.inquiryId : ''} delivered to ${deliveredTo}.`
        : 'Thank you. Your inquiry has been received.',
      partial: `Inquiry ${result.status === 'partial' ? result.inquiryId : ''} reached ${partiallyDeliveredTo || 'one channel'}. ${result.status === 'partial' ? result.failed.join(', ') : 'Another channel'} could not receive it. Retry by submitting again shortly.`,
      not_configured: 'The inquiry service is not configured yet. Please contact the advisory desk directly.',
      rejected: result.status === 'rejected' && result.error === 'rate_limited'
        ? `Too many requests. Please retry in ${result.retryAfter ?? 'a few'} seconds.`
        : 'The inquiry could not be sent. Please review the details and try again.',
      unreachable: 'The inquiry service could not be reached. Your details were not confirmed as delivered; please try again.',
    };
    setDeliveryNotice(messages[result.status]);
    return result;
  };

  const openExternalUrlReliably = (url: string, newTab: boolean = true) => {
    const link = document.createElement('a');
    link.href = url;
    if (newTab) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleWhatsAppSubmit = (
    e: React.FormEvent,
    targetNumber: string = advisoryWaNumber,
    channelKey: 'whatsapp' = 'whatsapp'
  ) => {
    e.preventDefault();
    if (isSubmitting) return;
    const checked = validateAndSanitizeForm();
    if (!checked.valid) return;

    const interest = sanitizeText(formData.serviceOfInterest, 80);
    const slot = sanitizeText(formData.preferredTime, 40);
    const notes = sanitizeText(formData.notes, 300);
    const summary = buildMessageSummary(checked.name, checked.phone, checked.email);

    setLastValidLead({
      name: checked.name,
      phone: checked.phone,
      email: checked.email,
      interest,
      slot,
      notes,
      summary,
    });
    setDeliveryNotice(null);
    setIsSubmitting(true);
    void dispatchLead(
      checked.name,
      checked.phone,
      checked.email,
      interest,
      slot,
      notes,
      channelKey
    ).catch(() => setDeliveryNotice('The inquiry could not be processed. Please try again.'))
      .finally(() => setIsSubmitting(false));
    openExternalUrlReliably(
      `https://wa.me/${targetNumber}?text=${encodeURIComponent(summary)}`,
      true
    );
    setSubmittedChannel(channelKey);
  };

  const handleEmailSubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const checked = validateAndSanitizeForm();
    if (!checked.valid) return;

    const interest = sanitizeText(formData.serviceOfInterest, 80);
    const slot = sanitizeText(formData.preferredTime, 40);
    const notes = sanitizeText(formData.notes, 300);
    const summary = buildMessageSummary(checked.name, checked.phone, checked.email);

    setLastValidLead({
      name: checked.name,
      phone: checked.phone,
      email: checked.email,
      interest,
      slot,
      notes,
      summary,
    });
    setDeliveryNotice(null);
    setIsSubmitting(true);
    void dispatchLead(
      checked.name,
      checked.phone,
      checked.email,
      interest,
      slot,
      notes,
      'email'
    ).catch(() => setDeliveryNotice('The inquiry could not be processed. Please try again.'))
      .finally(() => setIsSubmitting(false));

    const subject = encodeURIComponent(`Inquiry Registration: ${interest} — ${checked.name}`);
    const body = encodeURIComponent(summary.replace(/\*/g, ''));
    const ccParam = ccEmailAddress ? `&cc=${encodeURIComponent(ccEmailAddress)}` : '';
    openExternalUrlReliably(
      `mailto:${primaryEmail}?subject=${subject}${ccParam}&body=${body}`,
      false
    );
    setSubmittedChannel('email');
  };

  return (
    <div className="relative w-full min-h-screen overflow-x-clip text-[#231f18] selection:bg-[#d4af37]/25">
      {loaderMode === 'intro' ? (
        <LogoIntro key={`logo-intro-${introKey}`} />
      ) : (
        <Skiper10Preloader key={`skiper-loader-${loaderKey}`} brandText={loaderText} />
      )}

      <div className="minimal-bg" aria-hidden="true" />

      <div className="relative z-10 flex flex-col w-full">
        {/* Fixed Homebar — always visible above content and during section transitions */}
        <header className="fixed top-0 inset-x-0 z-[130] px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4 pointer-events-none">
          <div className="max-w-7xl mx-auto pointer-events-auto">
            <nav
              aria-label="Primary Navigation"
              className="bg-white/95 backdrop-blur-xl border border-[#0B1528]/15 rounded-full px-3 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-3 shadow-[0_10px_30px_-12px_rgba(11,21,40,0.16)]"
            >
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                aria-label="White Horse Ventures — Home"
                className="flex items-center gap-2 sm:gap-2.5 shrink-0 group focus:outline-none cursor-pointer"
              >
                <BlendedLogo
                  size="sm"
                  className="w-11 h-11 sm:w-12 sm:h-12 group-hover:scale-105 transition-transform duration-300"
                />
                <img
                  src="/whv-wordmark-hd.png?v=2"
                  alt="White Horse Ventures"
                  draggable={false}
                  className="h-6 sm:h-7 lg:h-8 w-auto object-contain select-none"
                />
              </button>

              <div className="hidden md:flex items-center gap-1 lg:gap-2">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'services', label: 'Services' },
                  { id: 'about', label: 'About Us' },
                  { id: 'contact', label: 'Contact' },
                ].map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`px-4 py-2 rounded-full text-[14px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0B1528] text-[#e8c96c] border border-[#d4af37]/40'
                          : 'text-[#0B1528] hover:text-[#9a7211] hover:bg-[#fbf6e8] border border-transparent'
                      }`}
                    >
                      <SkiperTextRoll>{item.label}</SkiperTextRoll>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollToSection('inquiry', undefined, true)}
                  className="ink-pill-btn px-4 sm:px-5 py-2 sm:py-2.5 text-[12.5px] sm:text-[13.5px] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Book Inquiry Registration</span>
                  <span className="sm:hidden">Inquiry</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label="Toggle Menu"
                  className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#0B1528] text-[#e8c96c] cursor-pointer shrink-0"
                >
                  {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </nav>

            {mobileMenuOpen && (
              <div className="md:hidden mt-2 minimal-panel border-[#0B1528]/15 p-3 flex flex-col gap-1.5">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'services', label: 'Services' },
                  { id: 'about', label: 'About Us' },
                  { id: 'contact', label: 'Contact' },
                  { id: 'inquiry', label: 'Book Inquiry Registration' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className="w-full text-left px-4 py-2.5 rounded-xl text-[14px] font-semibold text-[#0B1528] hover:bg-[#fbf6e8] hover:text-[#9a7211] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        <main className="w-full">
          {/* 1. CLEAN SPLIT EDITORIAL HERO — TEXT LEFT, SEPARATE VILLA IMAGE RIGHT */}
          <section
            id="home"
            className="scroll-mt-0 w-full pt-28 sm:pt-32 lg:pt-36 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-10"
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Brand Wordmark + Headline + CTAs + Metrics */}
              <div className="lg:col-span-6 text-left flex flex-col items-start">
                <div className="rise inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#d4af37]/50 text-[#7d5a0b] mb-5 sm:mb-6 shadow-[0_2px_12px_rgba(35,31,24,0.06)] max-w-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c59b27] shrink-0" />
                  <span className="text-[10.5px] sm:text-[11.5px] uppercase tracking-[0.16em] sm:tracking-[0.2em] font-semibold">
                    Sales-as-a-Service &amp; Strategic Real Estate Growth Partner
                  </span>
                </div>

                {/* Ultra-sharp 2× remastered metallic gold wordmark */}
                <div className="rise w-full mb-4 sm:mb-5" style={{ animationDelay: '80ms' }}>
                  <img
                    src="/whv-wordmark-hd.png?v=2"
                    alt="White Horse Ventures"
                    draggable={false}
                    className="w-full max-w-[320px] sm:max-w-[440px] lg:max-w-[490px] h-auto object-contain select-none drop-shadow-[0_3px_12px_rgba(184,134,11,0.14)]"
                  />
                </div>

                <h1
                  className="rise font-bold text-[34px] sm:text-[46px] lg:text-[54px] leading-[1.08] tracking-[-0.02em] text-[#0B1528] [text-wrap:balance]"
                  style={{ animationDelay: '140ms' }}
                >
                  Vision to <span className="text-[#9a7211]">Victory.</span>
                </h1>

                <p
                  className="rise mt-4 text-[15.5px] sm:text-[17px] leading-relaxed text-[#5c5240] max-w-lg"
                  style={{ animationDelay: '200ms' }}
                >
                  An independent real estate mandates and strategic advisory firm in Bengaluru —
                  combining market intelligence, legal rigor, and decisive execution across
                  residential, commercial, and land investments.
                </p>

                <div
                  className="rise mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto"
                  style={{ animationDelay: '260ms' }}
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection('inquiry', undefined, true)}
                    className="ink-pill-btn px-7 py-3.5 text-[14.5px] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <SkiperTextRoll>Book Inquiry Registration</SkiperTextRoll>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('services', undefined, true)}
                    className="px-7 py-3.5 rounded-full bg-[#0B1528] hover:bg-[#132542] text-[#fbfaf7] border border-[#d4af37]/40 text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <SkiperTextRoll>Explore Services</SkiperTextRoll>
                    <ArrowUpRight className="w-4 h-4 text-[#e8c96c]" />
                  </button>
                </div>

                {/* Metrics Strip */}
                <div
                  className="rise mt-9 sm:mt-10 w-full max-w-md border-y border-[#0B1528]/15 py-4 grid grid-cols-3 gap-4 text-left"
                  style={{ animationDelay: '320ms' }}
                >
                  <div>
                    <div className="font-bold text-[22px] sm:text-[28px] text-[#0B1528]">15+ yrs</div>
                    <div className="text-[10.5px] sm:text-[11.5px] uppercase tracking-[0.14em] text-[#6e6452] mt-0.5">
                      Experience
                    </div>
                  </div>
                  <div className="border-x border-[#0B1528]/12 px-3">
                    <div className="font-bold text-[22px] sm:text-[28px] text-[#9a7211]">100%</div>
                    <div className="text-[10.5px] sm:text-[11.5px] uppercase tracking-[0.14em] text-[#6e6452] mt-0.5">
                      Title Focus
                    </div>
                  </div>
                  <div className="pl-1">
                    <div className="font-bold text-[22px] sm:text-[28px] text-[#0B1528]">06</div>
                    <div className="text-[10.5px] sm:text-[11.5px] uppercase tracking-[0.14em] text-[#6e6452] mt-0.5">
                      Services
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Separate Clean Architectural Photograph */}
              <div className="rise lg:col-span-6 flex justify-center lg:justify-end" style={{ animationDelay: '160ms' }}>
                <div className="w-full max-w-[460px] lg:max-w-[500px] rounded-3xl overflow-hidden border border-[#d4af37]/35 shadow-[0_24px_60px_-20px_rgba(11,21,40,0.22)] bg-[#0B1528] aspect-[3/4] max-h-[600px]">
                  <img
                    src="/hero-villa.jpg?v=2"
                    alt="Luxury architectural residence at twilight"
                    className="w-full h-full object-cover object-center select-none"
                  />
                </div>
              </div>
            </div>

            {/* Scroll Cue */}
            <div className="mt-12 sm:mt-14 flex justify-center">
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="inline-flex flex-col items-center gap-1.5 text-[#0B1528]/70 hover:text-[#9a7211] transition-colors cursor-pointer group"
                aria-label="Scroll down to explore"
              >
                <span className="text-[10.5px] uppercase tracking-[0.28em] font-semibold">
                  Scroll to Explore
                </span>
                <span className="w-8 h-8 rounded-full border border-[#0B1528]/20 group-hover:border-[#c59b27] flex items-center justify-center animate-bounce">
                  <ArrowDown className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </section>

          {/* 2. ABOUT SECTION — FULL COMPANY PROFILE, FOUNDER, VISION & MISSION */}
          <section
            id="about"
            className="scroll-mt-24 py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
          >
            <div className="max-w-7xl mx-auto space-y-12 sm:space-y-16">
              {/* Company Narrative */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="lg:col-span-7 space-y-4"
                >
                  <div className="flux-kicker">ABOUT US</div>
                  <h2 className="font-bold text-[34px] sm:text-[48px] leading-[1.08] text-[#0B1528]">
                    White Horse Ventures
                  </h2>
                  <p className="text-[19px] sm:text-[22px] font-semibold text-[#9a7211]">
                    Turning Real Estate Vision into Victory.
                  </p>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#4f4636]">
                    White Horse Ventures is a Bengaluru-based real estate consulting, strategic
                    marketing and sales execution firm committed to creating value for real estate
                    developers, investors and property buyers.
                  </p>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#4f4636]">
                    We believe that successful real estate development goes beyond building
                    properties. It requires the right strategy, strong market positioning, effective
                    branding, customer engagement and a focused sales approach.
                  </p>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#4f4636]">
                    At White Horse Ventures, we bring these elements together through a
                    comprehensive, result-oriented approach to real estate business growth.
                  </p>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#4f4636]">
                    We work closely with real estate developers and promoters as their strategic
                    growth partners, offering end-to-end support across project positioning,
                    branding, marketing strategy, sales planning, channel partner development and
                    sales execution.
                  </p>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#4f4636]">
                    For property buyers and investors, we provide professional guidance, market
                    insights and carefully evaluated property opportunities to help them make
                    informed real estate decisions.
                  </p>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#4f4636]">
                    Driven by industry experience, market understanding and a commitment to
                    transparency, we aim to build long-term relationships and deliver measurable
                    business outcomes.
                  </p>
                  <div className="pt-3 border-t border-[#d4af37]/35">
                    <p className="font-bold text-[17px] text-[#0B1528]">
                      White Horse Ventures – Your Strategic Partner in Real Estate Growth.
                    </p>
                    <p className="text-[15px] font-semibold uppercase tracking-[0.18em] text-[#9a7211] mt-1">
                      Vision to Victory.
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="lg:col-span-5 lg:sticky lg:top-28"
                >
                  <div className="minimal-panel border-[#0B1528]/15 p-8 sm:p-10 text-center flex flex-col items-center">
                    <BlendedLogo size="lg" className="mb-5" />
                    <div className="text-[11px] uppercase tracking-[0.22em] text-[#9a7211] font-semibold">
                      Bengaluru HQ
                    </div>
                    <h3 className="mt-1.5 font-bold text-[24px] text-[#0B1528]">
                      White Horse Ventures
                    </h3>
                    <p className="mt-1 text-[14.5px] text-[#5c5240]">
                      Consulting • Strategic Marketing • Sales Execution
                    </p>
                    <div className="w-full border-t border-[#0B1528]/10 mt-6 pt-6 grid grid-cols-2 gap-4">
                      <div>
                        <div className="font-bold text-[30px] text-[#0B1528]">15+ yrs</div>
                        <div className="text-[11.5px] uppercase tracking-wider text-[#6e6452]">
                          Experience
                        </div>
                      </div>
                      <div className="border-l border-[#0B1528]/10">
                        <div className="font-bold text-[30px] text-[#9a7211]">100%</div>
                        <div className="text-[11.5px] uppercase tracking-wider text-[#6e6452]">
                          Transparency
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Meet Our Founder */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.12 }}
                className="navy-band rounded-3xl p-7 sm:p-12 border border-[#d4af37]/30 space-y-5"
              >
                <div>
                  <div className="text-[11px] uppercase tracking-[0.24em] text-[#e8c96c] font-semibold mb-2">
                    MEET OUR FOUNDER
                  </div>
                  <h3 className="font-bold text-[30px] sm:text-[40px] text-[#fbfaf7]">
                    B. Deepak Kumar
                  </h3>
                  <p className="text-[15px] sm:text-[16px] text-[#e8c96c] font-semibold mt-1">
                    Founder &amp; Managing Director | White Horse Ventures
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-[15px] sm:text-[15.5px] leading-relaxed text-[#dce2ee]">
                  <div className="space-y-4">
                    <p>
                      B. Deepak Kumar is a real estate professional and entrepreneur with over 15
                      years of collective industry experience in real estate sales, business
                      development, strategic marketing and project management.
                    </p>
                    <p>
                      With a strong understanding of the Bengaluru real estate market, he has been
                      actively involved in residential project sales, developer relationships,
                      business development, sales team management and strategic project positioning.
                    </p>
                    <p>
                      Throughout his professional journey, he has worked closely with developers,
                      channel partners, investors and homebuyers, gaining valuable insights into
                      the challenges and opportunities within the real estate industry.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <p>
                      Driven by an entrepreneurial vision, he founded White Horse Ventures with a
                      clear objective: to bridge the gap between real estate developers and
                      successful market execution.
                    </p>
                    <p>
                      His approach combines strategic thinking with hands-on execution, focusing on
                      identifying market opportunities, creating effective sales strategies,
                      strengthening project visibility and converting opportunities into successful
                      transactions.
                    </p>
                    <p>
                      Under his leadership, White Horse Ventures aims to become a trusted strategic
                      growth partner for real estate developers while delivering value-driven
                      property advisory services to customers and investors.
                    </p>
                  </div>
                </div>

                <blockquote className="mt-4 pt-5 border-t border-[#d4af37]/30">
                  <div className="text-[11px] uppercase tracking-[0.2em] text-[#e8c96c] font-semibold mb-2">
                    His Philosophy
                  </div>
                  <p className="text-[18px] sm:text-[21px] text-[#fbfaf7] font-semibold leading-relaxed">
                    &ldquo;Success in real estate is not just about selling properties. It is about
                    building trust, creating value and delivering results that stand the test of
                    time.&rdquo;
                  </p>
                </blockquote>
              </motion.div>

              {/* Vision & Mission */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="lg:col-span-5 minimal-panel border-[#0B1528]/15 p-7 sm:p-9"
                >
                  <span className="navy-pill inline-flex px-3 py-1 rounded-full text-[10.5px] uppercase tracking-[0.2em] font-semibold mb-4">
                    Our Vision
                  </span>
                  <p className="text-[17px] sm:text-[18.5px] leading-relaxed text-[#0B1528] font-medium">
                    To become a trusted and recognised real estate growth partner, transforming the
                    way real estate projects are positioned, marketed and sold through strategic
                    thinking, innovation and execution excellence.
                  </p>
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="lg:col-span-7 minimal-panel border-[#0B1528]/15 p-7 sm:p-9"
                >
                  <span className="navy-pill inline-flex px-3 py-1 rounded-full text-[10.5px] uppercase tracking-[0.2em] font-semibold mb-4">
                    Our Mission
                  </span>
                  <ul className="space-y-3 text-[15px] sm:text-[15.5px] text-[#4f4636]">
                    {[
                      'To empower real estate developers with effective sales and marketing strategies.',
                      'To create strong project identities through strategic branding and market positioning.',
                      'To deliver transparent, professional and customer-centric property advisory services.',
                      'To build sustainable business relationships with developers, channel partners and investors.',
                      'To drive measurable growth through structured sales processes and execution.',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#c59b27] shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 4. NUMBERED SERVICE CARDS (01/06 – 06/06) */}
          <section
            id="services"
            className="scroll-mt-24 py-16 sm:py-24 px-4 sm:px-6 lg:px-10 border-t border-[#0B1528]/10 bg-white/60"
          >
            <div className="max-w-7xl mx-auto">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
              >
                <div>
                  <div className="flux-kicker mb-2">OUR SERVICES</div>
                  <h2 className="font-bold text-[32px] sm:text-[46px] text-[#0B1528] leading-tight">
                    Structured Expertise, <span className="text-[#9a7211]">01/06</span>
                  </h2>
                </div>
                <p className="text-[15.5px] text-[#5c5240] max-w-md">
                  Comprehensive real estate sales management, marketing, consulting, and transaction
                  execution under one roof.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                {SERVICES.map((svc, idx) => {
                  const Icon = svc.icon;
                  return (
                    <motion.div
                      key={svc.num}
                      variants={fadeUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{ delay: (idx % 2) * 0.06 }}
                      className="minimal-panel border-[#0B1528]/12 p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start group"
                    >
                      <div className="w-full sm:w-36 md:w-40 h-44 sm:h-36 md:h-40 rounded-2xl overflow-hidden shrink-0 border border-[#0B1528]/10 relative">
                        <img
                          src={svc.image}
                          alt={svc.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="navy-pill absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold tracking-[0.12em]">
                          {svc.num}
                        </span>
                      </div>

                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] text-[#9a7211] font-semibold mb-1.5">
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{svc.tag}</span>
                          </div>
                          <h3 className="font-bold text-[21px] sm:text-[23px] text-[#0B1528] leading-snug">
                            {svc.title}
                          </h3>
                          <p className="mt-2 text-[14.5px] leading-relaxed text-[#5c5240]">
                            {svc.summary}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-[#0B1528]/10">
                          <button
                            type="button"
                            onClick={() => scrollToSection('inquiry', svc.title)}
                            className="skiper40-link text-[13.5px] text-[#0B1528] hover:text-[#9a7211]"
                          >
                            <span>Enquire for This Service</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. WHY PARTNER WITH WHITE HORSE VENTURES? (DARK NAVY THEME) */}
          <section className="navy-band py-20 sm:py-24 px-4 sm:px-6 lg:px-10">
            <div className="max-w-7xl mx-auto">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="max-w-3xl mb-12"
              >
                <div className="text-[11px] uppercase tracking-[0.24em] text-[#e8c96c] font-semibold mb-2">
                  OUR ADVANTAGE
                </div>
                <h2 className="font-bold text-[30px] sm:text-[44px] text-[#fbfaf7] leading-tight">
                  Why Partner With <span className="text-[#e8c96c]">White Horse Ventures?</span>
                </h2>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {[
                  {
                    num: '01',
                    title: 'Industry Experience',
                    desc: 'Over 15 years of collective real estate industry experience.',
                  },
                  {
                    num: '02',
                    title: 'Strategic Approach',
                    desc: 'Every project receives a structured and market-oriented sales strategy.',
                  },
                  {
                    num: '03',
                    title: 'Execution Expertise',
                    desc: 'We focus on implementation, not just recommendations.',
                  },
                  {
                    num: '04',
                    title: 'Developer Relationships',
                    desc: "We work as an extension of the developer's business team.",
                  },
                  {
                    num: '05',
                    title: 'Customer-Centric Approach',
                    desc: 'Transparency and trust remain central to every interaction.',
                  },
                  {
                    num: '06',
                    title: 'Performance Driven',
                    desc: 'Our focus is on business growth, sales efficiency and measurable results.',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.num}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ delay: (idx % 3) * 0.06 }}
                    className="navy-card p-6 sm:p-7"
                  >
                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-[11px] font-bold tracking-[0.16em] mb-4 bg-[#0B1528] text-[#e8c96c] border border-[#d4af37]/40">
                      {item.num}
                    </span>
                    <h3 className="font-bold text-[21px] text-[#fbfaf7]">{item.title}</h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#cfd6e3]">{item.desc}</p>
                  </motion.div>
                ))}
              </div>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="mt-10 sm:mt-12 pt-8 border-t border-[#d4af37]/30 text-center text-[18px] sm:text-[22px] font-semibold text-[#fbfaf7] max-w-3xl mx-auto leading-relaxed"
              >
                We don&apos;t just market properties. We create strategies, build opportunities and
                drive successful outcomes.
              </motion.p>
            </div>
          </section>

          {/* 6. 01–03 PROCESS STEPS (LIGHT IVORY THEME) */}
          <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-10">
            <div className="max-w-7xl mx-auto">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="max-w-2xl mb-12"
              >
                <div className="flux-kicker mb-2">HOW WE WORK</div>
                <h2 className="font-bold text-[30px] sm:text-[44px] text-[#0B1528] leading-tight">
                  From Mandate to <span className="text-[#9a7211]">Registered Closure.</span>
                </h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {PROCESS_STEPS.map((step, idx) => (
                  <motion.div
                    key={step.step}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: idx * 0.08 }}
                    className="minimal-panel border-[#0B1528]/15 p-7 sm:p-8"
                  >
                    <span className="navy-pill inline-flex items-center justify-center px-3.5 py-1.5 rounded-full text-[13px] font-bold tracking-[0.14em] mb-5">
                      {step.step}
                    </span>
                    <h3 className="font-bold text-[23px] text-[#0B1528]">{step.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#5c5240]">{step.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 7. CONTACT & ENQUIRY SECTION */}
          <section
            id="contact"
            className="scroll-mt-24 py-16 sm:py-24 px-4 sm:px-6 lg:px-10 border-t border-[#0B1528]/10 bg-white/60"
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Contact & HQ Info */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="lg:col-span-5 space-y-4"
              >
                <div className="mb-4 space-y-2.5">
                  <div className="flux-kicker mb-2">CONTACT &amp; HQ</div>
                  <h2 className="font-bold text-[30px] sm:text-[42px] text-[#0B1528] leading-tight">
                    Let&apos;s Build <span className="text-[#9a7211]">Success Together</span>
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#5c5240]">
                    Whether you are a real estate developer looking for a strategic sales partner,
                    a property owner exploring opportunities or an investor seeking the right real
                    estate investment, White Horse Ventures is here to help.
                  </p>
                  <p className="text-[15px] font-semibold text-[#0B1528]">
                    Let&apos;s connect and explore opportunities to grow together.
                  </p>
                </div>

                <a
                  href={`tel:+${advisoryWaNumber}`}
                  className="minimal-panel border-[#0B1528]/15 p-5 flex items-center gap-4 group"
                >
                  <div className="w-11 h-11 rounded-full bg-[#0B1528] text-[#e8c96c] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.16em] text-[#9a7211] font-semibold">
                      Advisory Desk
                    </div>
                    <div className="font-bold text-[19px] text-[#0B1528] group-hover:text-[#9a7211] transition-colors">
                      {content.contact.advisoryPhone}
                    </div>
                  </div>
                </a>

                <div className="grid grid-cols-1 gap-3.5">
                  <a
                    href={`mailto:${primaryEmail}?cc=${encodeURIComponent(ccEmailAddress)}`}
                    className="minimal-panel border-[#0B1528]/15 p-5 flex items-center gap-4 min-w-0 group"
                  >
                    <Mail className="w-5 h-5 text-[#c59b27] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-[0.18em] text-[#9a7211] font-semibold">
                        Primary Email
                      </div>
                      <div className="font-bold text-[16px] sm:text-[18px] text-[#0B1528] break-all group-hover:text-[#9a7211] transition-colors">
                        {primaryEmail}
                      </div>
                    </div>
                  </a>
                  <a
                    href={`mailto:${ccEmailAddress}?cc=${encodeURIComponent(primaryEmail)}`}
                    className="minimal-panel border-[#0B1528]/15 p-5 flex items-center gap-4 min-w-0 group"
                  >
                    <Mail className="w-5 h-5 text-[#c59b27] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-[0.18em] text-[#9a7211] font-semibold">
                        Corporate Desk
                      </div>
                      <div className="font-bold text-[16px] sm:text-[18px] text-[#0B1528] break-all group-hover:text-[#9a7211] transition-colors">
                        {ccEmailAddress}
                      </div>
                    </div>
                  </a>
                </div>

                <a
                  href={content.contact.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="minimal-panel border-[#0B1528]/15 p-5 flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#c59b27] shrink-0 mt-1" />
                    <div>
                      <div className="font-bold text-[15px] text-[#0B1528] group-hover:text-[#9a7211]">
                        {content.contact.addressTitle}
                      </div>
                      <div className="mt-0.5 text-[13.5px] text-[#5c5240] leading-relaxed">
                        {content.contact.addressFull}
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#c59b27] shrink-0 mt-1" />
                </a>

                <div className="minimal-panel border-[#0B1528]/15 p-5 flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#c59b27] shrink-0" />
                  <div className="text-[13.5px] text-[#0B1528]">
                    Mon – Sun • 10:00 AM – 06:30 PM IST (By Appointment)
                  </div>
                </div>

                <div className="minimal-panel border-[#0B1528]/15 p-5 space-y-3">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#9a7211] font-semibold">
                    Connect With Us
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {SOCIAL_LINKS.map((social) => (
                      <a
                        key={social.name}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-full bg-[#fbfaf7] hover:bg-[#0B1528] text-[#0B1528] hover:text-[#e8c96c] border border-[#0B1528]/15 hover:border-[#d4af37]/50 text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
                      >
                        {social.svg}
                        <span>{social.name}</span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="minimal-panel border-[#0B1528]/15 overflow-hidden h-56 relative">
                  <iframe
                    title="White Horse Ventures Bengaluru HQ"
                    src="https://maps.google.com/maps?q=13.0685556,77.6283159&hl=en&z=17&output=embed"
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <a
                    href={content.contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-[#0B1528] text-[#e8c96c] border border-[#d4af37]/45 text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#132542]"
                  >
                    <span>Google Maps</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>

              {/* Inquiry Registration Form */}
              <motion.form
                id="inquiry"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                onSubmit={(e) => handleWhatsAppSubmit(e, advisoryWaNumber, 'whatsapp')}
                className="scroll-mt-28 lg:col-span-7 minimal-panel border-[#0B1528]/15 p-6 sm:p-10 space-y-5"
              >
                <div className="pb-4 border-b border-[#0B1528]/10">
                  <span className="navy-pill inline-flex px-3 py-1 rounded-full text-[10.5px] uppercase tracking-[0.2em] font-semibold mb-3">
                    Inquiry Registration
                  </span>
                  <h3 className="font-bold text-[26px] sm:text-[32px] text-[#0B1528]">
                    Book a Private Consultation
                  </h3>
                  <p className="mt-1.5 text-[14.5px] text-[#5c5240]">
                    Submit your details to connect instantly via WhatsApp or Email. Strictly
                    confidential.
                  </p>
                </div>

                <input
                  type="text"
                  name="website_hp"
                  value={formData.website_hp}
                  onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#0B1528] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-3 rounded-xl bg-[#fbfaf7] border border-[#0B1528]/18 text-[14.5px] text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#0B1528] mb-1.5">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 rounded-xl bg-[#fbfaf7] border border-[#0B1528]/18 text-[14.5px] text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#0B1528] mb-1.5">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#fbfaf7] border border-[#0B1528]/18 text-[14.5px] text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#0B1528] mb-1.5">
                      Preferred Consultation Slot
                    </label>
                    <select
                      value={formData.preferredTime}
                      onChange={(e) =>
                        setFormData({ ...formData, preferredTime: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-xl bg-[#fbfaf7] border border-[#0B1528]/18 text-[14.5px] text-[#231f18] appearance-none focus:outline-none focus:border-[#c59b27]"
                    >
                      <option>10:00 AM - 12:00 PM</option>
                      <option>11:00 AM - 01:00 PM</option>
                      <option>02:00 PM - 04:00 PM</option>
                      <option>04:00 PM - 06:30 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#0B1528] mb-1.5">
                    Advisory Service
                  </label>
                  <select
                    value={formData.serviceOfInterest}
                    onChange={(e) =>
                      setFormData({ ...formData, serviceOfInterest: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#fbfaf7] border border-[#0B1528]/18 text-[14.5px] text-[#231f18] appearance-none focus:outline-none focus:border-[#c59b27]"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.num} value={svc.title}>
                        {svc.num} — {svc.title}
                      </option>
                    ))}
                    <option value="General Corporate Inquiry">General Corporate Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#0B1528] mb-1.5">
                    Brief Requirement / Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Share preferred corridor, asset class, or consultation requirements..."
                    className="w-full px-4 py-3 rounded-xl bg-[#fbfaf7] border border-[#0B1528]/18 text-[14.5px] text-[#231f18] focus:outline-none focus:border-[#c59b27] resize-none"
                  />
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {deliveryNotice && (
                  <p role="status" aria-live="polite" className="text-[13px] text-[#5c5240]">
                    {deliveryNotice}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="flex-1 ink-pill-btn py-3.5 px-5 text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{isSubmitting ? 'Sending inquiry…' : `WhatsApp Advisory (${content.contact.advisoryPhone})`}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleEmailSubmit}
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="px-6 py-3.5 rounded-full bg-[#0B1528] hover:bg-[#132542] text-[#e8c96c] border border-[#d4af37]/40 text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Email</span>
                  </button>
                </div>

                {submittedChannel && lastValidLead && (
                  <div className="p-4 rounded-2xl bg-[#fbfaf7] border border-[#d4af37]/45 text-[13px] text-[#231f18] space-y-2.5">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-[#c59b27] shrink-0" />
                      <span>
                        Inquiry prepared for{' '}
                        {submittedChannel === 'email'
                          ? primaryEmail
                          : `Advisory Desk (${content.contact.advisoryPhone})`}
                        .
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`https://wa.me/${advisoryWaNumber}?text=${encodeURIComponent(lastValidLead.summary)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-full bg-[#25D366]/15 border border-[#25D366]/40 text-[#136b34] font-semibold text-[12px] inline-flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp ({content.contact.advisoryPhone})</span>
                      </a>
                      <a
                        href={`mailto:${primaryEmail}?cc=${encodeURIComponent(ccEmailAddress)}&subject=${encodeURIComponent(`Inquiry Registration: ${lastValidLead.interest} — ${lastValidLead.name}`)}&body=${encodeURIComponent(lastValidLead.summary.replace(/\*/g, ''))}`}
                        className="px-3.5 py-1.5 rounded-full bg-[#fbf6e8] border border-[#d4af37]/45 text-[#9a7211] font-semibold text-[12px] inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email ({primaryEmail})</span>
                      </a>
                    </div>
                  </div>
                )}
              </motion.form>
            </div>
          </section>
        </main>

        {/* 8. NAVY FOOTER */}
        <footer className="navy-band border-t border-[#d4af37]/30 py-8 sm:py-10 px-4 sm:px-6 lg:px-10">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13.5px] text-[#cfd6e3]">
            <div className="flex items-center gap-3">
              <BlendedLogo size="sm" />
              <span>© {new Date().getFullYear()} White Horse Ventures • Bengaluru</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 font-semibold text-[#e8c96c]">
              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Services
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('inquiry')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Inquiry Registration
              </button>
              <a
                href={content.contact.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Maps
              </a>
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  {social.svg}
                  <span>{social.name}</span>
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>

      {/* 9. OPENING ENQUIRY POPUP MODAL */}
      <AnimatePresence>
        {inquiryPopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-[#0B1528]/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={closeInquiryPopup}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-[#fbfaf7] border border-[#d4af37]/45 rounded-3xl shadow-[0_24px_70px_rgba(11,21,40,0.38)] p-6 sm:p-8"
              role="dialog"
              aria-modal="true"
              aria-labelledby="whv-popup-title"
            >
              <button
                type="button"
                onClick={closeInquiryPopup}
                aria-label="Close inquiry popup"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#0B1528] text-[#e8c96c] flex items-center justify-center hover:bg-[#132542] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-5 pr-8">
                <span className="navy-pill inline-flex px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-semibold mb-2.5">
                  Inquiry Registration
                </span>
                <h2 id="whv-popup-title" className="font-bold text-[24px] sm:text-[28px] text-[#0B1528] leading-tight">
                  Book a Private Consultation
                </h2>
                <p className="mt-1.5 text-[14px] text-[#5c5240]">
                  Share your details and our Bengaluru advisory desk will connect with you shortly.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  handleWhatsAppSubmit(e, advisoryWaNumber, 'whatsapp');
                }}
                className="space-y-3.5"
              >
                <input
                  type="text"
                  name="website_hp"
                  value={formData.website_hp}
                  onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#0B1528] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0B1528]/18 text-[14px] text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#0B1528] mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0B1528]/18 text-[14px] text-[#231f18] focus:outline-none focus:border-[#c59b27]"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#0B1528] mb-1">
                    Advisory Service
                  </label>
                  <select
                    value={formData.serviceOfInterest}
                    onChange={(e) =>
                      setFormData({ ...formData, serviceOfInterest: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0B1528]/18 text-[14px] text-[#231f18] appearance-none focus:outline-none focus:border-[#c59b27]"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.num} value={svc.title}>
                        {svc.num} — {svc.title}
                      </option>
                    ))}
                    <option value="General Corporate Inquiry">General Corporate Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#0B1528] mb-1">
                    Preferred Slot
                  </label>
                  <select
                    value={formData.preferredTime}
                    onChange={(e) =>
                      setFormData({ ...formData, preferredTime: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0B1528]/18 text-[14px] text-[#231f18] appearance-none focus:outline-none focus:border-[#c59b27]"
                  >
                    <option>10:00 AM - 12:00 PM</option>
                    <option>11:00 AM - 01:00 PM</option>
                    <option>02:00 PM - 04:00 PM</option>
                    <option>04:00 PM - 06:30 PM</option>
                  </select>
                </div>

                {formError && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[12.5px] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {deliveryNotice && (
                  <p role="status" aria-live="polite" className="text-[12.5px] text-[#5c5240]">
                    {deliveryNotice}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="flex-1 ink-pill-btn py-3 px-4 text-[13.5px] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{isSubmitting ? 'Sending inquiry…' : 'WhatsApp Desk'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleEmailSubmit}
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="px-5 py-3 rounded-full bg-[#0B1528] hover:bg-[#132542] text-[#e8c96c] border border-[#d4af37]/40 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Email</span>
                  </button>
                </div>

                {submittedChannel && lastValidLead && (
                  <div className="p-3 rounded-xl bg-white border border-[#d4af37]/45 text-[12.5px] text-[#0B1528] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#c59b27] shrink-0" />
                    <span>
                      Inquiry prepared! You can close this popup or tap another channel above.
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={closeInquiryPopup}
                  className="w-full pt-1 text-[12.5px] text-[#6e6452] hover:text-[#0B1528] underline underline-offset-4 cursor-pointer"
                >
                  Continue browsing website
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
