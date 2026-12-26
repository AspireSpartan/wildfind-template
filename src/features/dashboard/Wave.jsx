import styles from "./Wave.module.css";

// Three copies of one wave, each a little lower and more solid than the one behind it.
const LAYERS = [
  {
    id: "wave-1",
    path: "M1560.5 0C918 430 2638 0 2177 195C2118.46 195 -317.499 1268.36 -147 145.363C-147 87.3727 168.998 261.829 486.498 49.3286C194.998 364.329 897.999 96.1375 1560.5 0Z",
    opacity: 0.5,
    x1: -155.548,
    x2: 2256.6,
    y: 328.838,
  },
  {
    id: "wave-2",
    path: "M1589.05 35C946.548 465 2666.55 35 2205.55 230C2147.01 230 -288.951 1303.36 -118.452 180.363C-118.452 122.373 197.546 296.829 515.046 84.3286C223.546 399.329 926.547 131.138 1589.05 35Z",
    opacity: 0.75,
    x1: -127,
    x2: 2285.14,
    y: 363.838,
  },
  {
    id: "wave-3",
    path: "M1601.05 66C958.548 496 2678.55 66 2217.55 261C2159.01 261 -276.951 1334.36 -106.452 211.363C-106.452 153.373 209.546 327.829 527.046 115.329C235.546 430.329 938.547 162.138 1601.05 66Z",
    opacity: 1,
    x1: -115,
    x2: 2297.14,
    y: 394.838,
  },
];

const Wave = () => (
  <div className={styles.wave}>
    <svg
      width="1920"
      height="238"
      viewBox="0 0 1920 238"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {LAYERS.map(({ id, path, opacity }) => (
        <path key={id} d={path} fill={`url(#${id})`} fillOpacity={opacity} />
      ))}
      <defs>
        {LAYERS.map(({ id, x1, x2, y }) => (
          <linearGradient
            key={id}
            id={id}
            x1={x1}
            y1={y}
            x2={x2}
            y2={y}
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--color-accent-warm)" />
            <stop offset="1" stopColor="var(--color-primary-strong)" />
          </linearGradient>
        ))}
      </defs>
    </svg>
  </div>
);

export default Wave;
