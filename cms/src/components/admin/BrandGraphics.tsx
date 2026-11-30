import React from "react";

export function BrandLogo() {
  return (
    <div className="tw-brand-logo" aria-label="Talentwave Digital CMS">
      <BrandIcon />
      <span className="tw-brand-wordmark">
        <strong>Talentwave</strong> Digital
        <span className="tw-brand-pill">CMS</span>
      </span>
    </div>
  );
}

export function BrandIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="6" fill="#08090B" />
      <path
        d="M7 9.5H21M14 9.5V20.5"
        stroke="#0CC0FD"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="20.5" cy="19.5" r="2.2" fill="#3B0A6B" stroke="#0CC0FD" strokeWidth="1.2" />
    </svg>
  );
}
