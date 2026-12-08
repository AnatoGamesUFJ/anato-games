import type { SVGProps } from "react";

const COLUMNS = [0, 34.1, 68.1];
const ROWS = [0, 34.2, 68.4];
const TILE_W = 31.9;
const TILE_H = 32;
const STROKE = 1.5;

function MemoGameIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 101"
      width="128"
      height="129"
      {...props}
    >
      {ROWS.map((y, row) =>
        COLUMNS.map((x, col) => {
          const revealed = (row === 0 && col === 0) || (row === 2 && col === 2);
          return (
            <g key={`${row}-${col}`}>
              <rect
                x={x + STROKE / 2}
                y={y + STROKE / 2}
                width={TILE_W - STROKE}
                height={TILE_H - STROKE}
                rx="4"
                fill={revealed ? "#FFFFFF" : "#7BA7D9"}
                stroke="#121212"
                strokeWidth={STROKE}
              />
              {revealed ? (
                <g
                  transform={`translate(${x + TILE_W / 2} ${y + TILE_H / 2})`}
                  fill="none"
                  stroke="#6F6BE0"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M-5.8 -10.7 C-5.8 -5 5.8 -4.5 5.8 0 C5.8 4.5 -5.8 5 -5.8 10.7" />
                  <path d="M5.8 -10.7 C5.8 -5 -5.8 -4.5 -5.8 0 C-5.8 4.5 5.8 5 5.8 10.7" />
                  <path d="M-3 -1.4 H3 M-3 1.4 H3" strokeWidth="1.5" />
                </g>
              ) : (
                <g stroke="#B3CFEC" strokeWidth="2.2" strokeLinecap="round">
                  <path d={`M${x + 7.7} ${y + 22.1} L${x + 22.3} ${y + 8.2}`} />
                  <path d={`M${x + 13.3} ${y + 24.3} L${x + 22.3} ${y + 15.5}`} />
                </g>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
}

export default MemoGameIcon;
