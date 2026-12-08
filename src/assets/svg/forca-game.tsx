import type { SVGProps } from "react";

function ForcaGameIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 101"
      width="128"
      height="129"
      {...props}
    >
      <rect
        x="0.9"
        y="0.9"
        width="98.2"
        height="99.2"
        rx="12.5"
        fill="#FCFCFC"
        stroke="#0F0F0F"
        strokeWidth="1.9"
      />
      <g
        fill="none"
        stroke="#FF4D5E"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Forca */}
        <path d="M21 70.2 H34" />
        <path d="M27.3 70.2 V17.4 H66.5 V26" />
        <path d="M27.8 28 L38 18" />
        {/* Boneco */}
        <circle cx="66.5" cy="34.5" r="6.5" />
        <path d="M66.5 41 V57" />
        <path d="M58 52 L66.5 44.5 L75 51.5" />
        <path d="M59.5 68 L66.5 58 L74 68" />
      </g>
      {/* Letras da palavra */}
      <g stroke="#0F0F0F" strokeWidth="3.6" strokeLinecap="round">
        <path d="M15 84.2 H24.8" />
        <path d="M34.5 84.2 H44.7" />
        <path d="M55.3 84.2 H65.2" />
        <path d="M74.8 84.2 H84.9" />
      </g>
    </svg>
  );
}

export default ForcaGameIcon;
