'use client';

import React from 'react';

interface CampusLogoProps {
  size?: number;
  className?: string;
}

export function CampusLogo({ size = 32, className = '' }: CampusLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Rounded speech-bubble base in deep navy to royal blue */}
      <path
        d="M8 10.5C8 7.46243 10.4624 5 13.5 5H29.5C32.5376 5 35 7.46243 35 10.5V23.5C35 26.5376 32.5376 29 29.5 29H19.2L12.5 34.4C11.8442 34.9285 10.875 34.4616 10.875 33.62V29H13.5C10.4624 29 8 26.5376 8 23.5V10.5Z"
        fill="url(#campus_logo_grad)"
      />
      {/* Soft lavender corner accent dot */}
      <circle cx="30" cy="10.2" r="2.1" fill="#C4B5FD" />
      {/* Minimalist graduation cap silhouette */}
      <path
        d="M21.5 11.4L13.1 15.2L21.5 19L29.9 15.2L21.5 11.4Z"
        fill="#FFFFFF"
      />
      <path
        d="M16.5 17.6V21.1C16.5 22.4 18.75 23.6 21.5 23.6C24.25 23.6 26.5 22.4 26.5 21.1V17.6L21.5 19.9L16.5 17.6Z"
        fill="#E0E7FF"
      />
      <path
        d="M28.6 15.9V21.6"
        stroke="#C4B5FD"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="28.6" cy="22.4" r="1.25" fill="#C4B5FD" />
      <defs>
        <linearGradient
          id="campus_logo_grad"
          x1="8"
          y1="5"
          x2="35"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0B1633" />
          <stop offset="0.58" stopColor="#2563EB" />
          <stop offset="1" stopColor="#6D5DF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
