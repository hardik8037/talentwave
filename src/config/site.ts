/**
 * Talentwave Digital — Site Configuration
 * Centralized repository metadata, studio settings, availability, and contact placeholders.
 * All configurable business facts are managed here.
 */

export const siteConfig = {
  name: "Talentwave Digital",
  shortName: "Talentwave",
  tagline: "Different Thinking. Extraordinary Growth.",
  description:
    "Talentwave Digital combines strategy, marketing, creativity and technology to build stronger brands and engineer scalable growth.",
  url: "https://talentwavedigital.com",

  // Studio Availability (Configurable indicator used across Header, Mobile Nav, and Footer)
  availability: {
    badgeText: "Available",
    intakeNotice: "Available for New Projects",
    statusText: "Agency Status: Available for New Projects",
    isAcceptingClients: true,
  },

  // Studio Operations & Timezone
  studio: {
    timezone: "Asia/Kolkata",
    timezoneLabel: "IST",
    address: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
    location: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
    city: "Surat, Gujarat, India",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=112%20Bhagwatinagar%20Society%2C%20Nr.%20Terapanth%20Bhavan%2C%20Udhna%2C%20Surat",
  },

  // Contact Information (Official client verified details)
  contact: {
    email: "talentwaveagencyltd@gmail.com",
    emailLink: "mailto:talentwaveagencyltd@gmail.com",
    phone: "9099720922",
    phoneDisplay: "+91 90997 20922",
    phoneLink: "tel:+919099720922",
    address: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=112%20Bhagwatinagar%20Society%2C%20Nr.%20Terapanth%20Bhavan%2C%20Udhna%2C%20Surat",
    consultationUrl: "/contact#inquiry-form",
  },

  // Social Channels (Official client verified details)
  social: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/talentwave_digital?gwpx=bXQyODZkZHE4NG0x",
      isVerified: true,
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/share/1GAtoUV5bS/?mibextid=wwXIfr",
      isVerified: true,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/talentwave-digital/",
      isVerified: true,
    },
  ],

  // Legal routes
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

export type SiteConfig = typeof siteConfig;
