import type { SVGProps } from "react";

function QuedaGameIcon(props: SVGProps<SVGSVGElement>) {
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
        stroke="#F08A00"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Rastro da queda */}
        <path d="M38 8 V13" />
        <path d="M50 6 V13" />
        <path d="M62 8 V13" />
        {/* Cartão com a imagem */}
        <rect x="31" y="19" width="38" height="36" rx="5" />
        {/* Seta para o chão */}
        <path d="M50 62 V74" />
        <path d="M44.5 68.5 L50 74 L55.5 68.5" />
      </g>
      {/* Osso dentro do cartão */}
      <g fill="#F08A00">
        <path d="M42 34.5 H58 V39.5 H42 Z" />
        <circle cx="41.5" cy="33.5" r="3.4" />
        <circle cx="41.5" cy="40.5" r="3.4" />
        <circle cx="58.5" cy="33.5" r="3.4" />
        <circle cx="58.5" cy="40.5" r="3.4" />
      </g>
      {/* Chão */}
      <path
        d="M15 84.2 H84.9"
        stroke="#0F0F0F"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default QuedaGameIcon;
