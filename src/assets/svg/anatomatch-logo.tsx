import type { SVGProps } from "react";

function AnatomatchLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width="1em"
      height="1em"
      {...props}
    >
      <rect width="100" height="100" rx="21" fill="#05546F" />
      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        d="M15.5 77 L40 25.5 Q42 21.6 46 21.6 H54 Q58 21.6 59.8 25.5 L85.5 78 Q86 80 84 80 H72.6 C66 80 62 76 58 72.5 C54 69 51 68 47 68 H35 Q32 68 30.5 71.5 L29 76.5 Q28.6 77.3 27.5 77.3 H16.5 Q14.8 77.3 15.5 77 Z M33.9 59.6 L45 37.5 Q46.5 35.6 49 35.6 H53.5 Q55.5 35.6 56.5 38 C61 47 66 58 69 68 C64 64 58 59.5 49 59.4 H33.9 Z"
      />
      <path
        fill="#D5DAE2"
        d="M62 72.2 C66 74.5 69.5 76.5 72.6 80 C71.2 74.5 70 71 69 68 C66.5 70.5 64.2 71.6 62 72.2 Z"
      />
      <path
        fill="#0AD3C3"
        d="M48.2 41.5 H51.6 Q52.8 41.5 52.8 42.7 V46.3 H56.3 Q57.5 46.3 57.5 47.5 V50.7 Q57.5 51.9 56.3 51.9 H52.8 V55.6 Q52.8 56.8 51.6 56.8 H48.2 Q47 56.8 47 55.6 V51.9 H43.5 Q42.3 51.9 42.3 50.7 V47.5 Q42.3 46.3 43.5 46.3 H47 V42.7 Q47 41.5 48.2 41.5 Z"
      />
    </svg>
  );
}

export default AnatomatchLogo;
