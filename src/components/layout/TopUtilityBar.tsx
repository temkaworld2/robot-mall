"use client";

import { Link } from "@/i18n/routing";

function YoutubeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none">
      <path fill="currentColor" d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.92 4.78 12 4.78 12 4.78s-5.92 0-7.64.46A2.75 2.75 0 0 0 2.42 7.2 28.7 28.7 0 0 0 1.96 12c0 1.62.15 3.24.46 4.81a2.75 2.75 0 0 0 1.94 1.95c1.72.46 7.64.46 7.64.46s5.92 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95c.31-1.57.46-3.19.46-4.81s-.15-3.24-.46-4.81Z" />
      <path fill="var(--primary-foreground)" d="m10 15.1 5.2-3.1L10 8.9v6.2Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M13.6 21v-8h2.7l.4-3h-3.1V8.1c0-.87.24-1.46 1.52-1.46h1.68V3.96c-.29-.04-1.28-.12-2.43-.12-2.4 0-4.05 1.47-4.05 4.16v2H7.6v3h2.72v8h3.28Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.7" r=".9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const socialLinks = [
  {
    label: "YouTube",
    href: "https://www.youtube.com/@mamibotmongolia7924",
    Icon: YoutubeIcon,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/MamibotMongol",
    Icon: FacebookIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/mamibot_mongolia/",
    Icon: InstagramIcon,
  },
] as const;

export function MobileUtilityLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="mobile-utility-links">
      <div className="mobile-social-links" aria-label="Social media">
        {socialLinks.map(({ label, href, Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} onClick={onNavigate}>
            <Icon />
            <span>{label}</span>
          </a>
        ))}
      </div>
      <Link href="/contact" className="mobile-utility-contact" onClick={onNavigate}>Холбоо барих</Link>
    </div>
  );
}

export default function TopUtilityBar() {
  return (
    <div className="top-utility-bar fixed inset-x-0 top-0 z-[110] h-[34px] bg-[var(--cta)] text-white">
      <div className="container flex h-full items-center justify-end">
        <div className="flex h-full items-center gap-0.5 sm:gap-1">
          {socialLinks.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="top-utility-social"
            >
              <Icon />
            </a>
          ))}
          <span className="mx-1.5 h-4 w-px bg-white/35 sm:mx-2" aria-hidden="true" />
          <Link href="/contact" className="top-utility-contact">
            Холбоо барих
          </Link>
        </div>
      </div>
    </div>
  );
}
