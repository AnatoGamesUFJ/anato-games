import type { SVGProps } from "react";

const COLUMNS = [21.5, 50, 78.5];
const TOP_ROW = ["A", "R", "T"];
const MIDDLE_ROW = ["M", "E", "D"];
const BOTTOM_ROW = ["C", "A", "S"];

const TEXT_PROPS = {
  textAnchor: "middle" as const,
  fontFamily: "Arial, Helvetica, sans-serif",
  fontSize: 16.5,
  fontWeight: 600,
};

function CacaPalavrasGameIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 97"
      width="128"
      height="124"
      {...props}
    >
      <rect
        x="0.7"
        y="0.7"
        width="98.6"
        height="95.6"
        rx="10.5"
        fill="#FCFCFC"
        stroke="#0A0A0A"
        strokeWidth="1.4"
      />
      <rect x="5.4" y="34.5" width="89" height="28" rx="14" fill="#00DCC8" />
      {TOP_ROW.map((letter, i) => (
        <text key={`t-${i}`} x={COLUMNS[i]} y="27.6" fill="#0A0A0A" {...TEXT_PROPS}>
          {letter}
        </text>
      ))}
      {MIDDLE_ROW.map((letter, i) => (
        <text key={`m-${i}`} x={COLUMNS[i]} y="54.6" fill="#FFFFFF" {...TEXT_PROPS}>
          {letter}
        </text>
      ))}
      {BOTTOM_ROW.map((letter, i) => (
        <text key={`b-${i}`} x={COLUMNS[i]} y="82.2" fill="#0A0A0A" {...TEXT_PROPS}>
          {letter}
        </text>
      ))}
    </svg>
  );
}

export default CacaPalavrasGameIcon;
