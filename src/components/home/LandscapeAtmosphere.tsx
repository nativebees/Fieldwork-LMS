import { useId } from 'react';
import './landscape.css';

/** Locations use the San Jacinto engraving's native 1500 × 1000 plate. */
const cable = 'M1268 652 Q1119 540 979 258';
const turbines = [
  { x: 1119, y: 683, size: 0.46, angle: 46, period: 13 },
  { x: 1171, y: 694, size: 0.64, angle: 20, period: 12.8 },
  { x: 1219, y: 680, size: 0.42, angle: 88, period: 14.2 },
  { x: 1289, y: 701, size: 0.68, angle: 40, period: 12.5 },
  { x: 1422, y: 693, size: 0.7, angle: 74, period: 12.2 },
  { x: 1351, y: 712, size: 1, angle: 9, period: 13.5 },
];

function WindFarm() {
  return (
    <g className="landscape-farm">
      {turbines.map(({ x, y, size, angle, period }) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <path d="M-2 1 33 3 38 5 2 3Z" fill="#725435" opacity=".54" />
          <path className="landscape-tower" d="m-3.5 0 2.2-96h2.2L3.8 0Z" fill="#e7cc93" stroke="#5b543a" strokeWidth="1.4" />
          <path d="m1-94 .4 91 1.4 1Z" fill="#8f8862" />
          <g transform="translate(0 -96)">
            <path d="M-4-2.6h10l1 3.8-10 1.3Z" fill="#c6b584" stroke="#5e583f" strokeWidth="1.2" />
            <g transform={`scale(.95 1) rotate(${angle})`}>
              <g className="landscape-motion landscape-rotor" style={{ animationDuration: `${period}s` }}>
                {[0, 120, 240].map((rotation) => (
                  <path
                    className="landscape-blade"
                    key={rotation}
                    transform={`rotate(${rotation})`}
                    d="M-.6 1C-1-3-4-5-4-11c0-8 2-23 4-36 .6-2 1.6-2 1.5 0L1-13c0 6 1.6 8 1.5 11Z"
                    fill="#ead8aa"
                    stroke="#544f39"
                    strokeWidth="1.1"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            </g>
            <circle r="3.3" fill="#d0bd8c" stroke="#60563c" strokeWidth="1" />
            <circle cx="-0.7" cy="-0.7" r="1.3" fill="#f0dfae" />
          </g>
        </g>
      ))}
    </g>
  );
}

function Tramway() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* The wheel carriage follows the same quadratic as the load-bearing cable. */}
      <path d={cable} fill="none" stroke="#443b2a" strokeWidth="4" />
      <path d={cable} fill="none" stroke="#cfb889" strokeWidth="1.25" />
      <path d={cable} transform="translate(0 4)" fill="none" stroke="#524634" strokeWidth="1.45" />

      <g transform="translate(979 258)">
        <path d="m-17 6 2 11 23 1 3-11Z" fill="#9a7952" stroke="#4e4633" strokeWidth="1.35" />
        <path d="m-20 6 7-6 20-1 8 6-5 3Z" fill="#dad0aa" stroke="#5d513b" strokeWidth="1.6" />
        <path d="M-10 7v8m5-7v8m5-8v8" stroke="#514935" strokeWidth="2.4" />
      </g>
      <g transform="translate(1268 652)">
        <path d="m-5 6-3 13m14-14 2 13M-6 16l12-9" fill="none" stroke="#645339" strokeWidth="2.6" />
        <path d="M-14 4-7-2 8-1l8 5-2 3-25 1Z" fill="#d4b589" stroke="#554733" strokeWidth="1.5" />
      </g>

      <g className="landscape-motion landscape-tram" style={{ offsetPath: `path('${cable}')` }}>
        <g className="landscape-carriage">
          <path d="m-3.8-2.7 7.4 5.3" stroke="#453d2e" strokeWidth="5" />
          <path d="m-3.8-3.7 7.4 5.3" stroke="#c9b48f" strokeWidth="1.65" />
          <path d="M0 0v8l-3.2 8.9m3.8-7.7 4.2 8" fill="none" stroke="#4a4233" strokeWidth="4.5" />
          <path d="M-.8 2v5.9L-4 16" fill="none" stroke="#e8d7b5" strokeWidth="1.55" />
          <path
            className="landscape-car-body"
            d="M-24 18.8Q-4 12.3 19 17l5 3.3-1 16.5q-.6 3.7-5 5.1-19 6.4-37-1.2-4.4-1.8-4.8-5.3Z"
            fill="#b65a38"
            stroke="#463c2e"
            strokeWidth="2.4"
          />
          <path d="M-23.4 19q23.4-7 46.8 1l-1.2 2.4q-23-6.4-45.2-.8Z" fill="#eed9a6" stroke="#6b5c43" strokeWidth=".95" />
          <path
            className="landscape-windows"
            d="M-21 22.4q20.8-5.5 42 .5l-.7 9.1q-19.7 4.4-40.9-.8Z"
            fill="#294b45"
            stroke="#e0bf89"
            strokeWidth="1.4"
          />
          <path d="m-15.5 21.8.2 10.5m8-12.3.2 13m9-13.4v14m9.2-13.2-.3 12.2m6.8-10.4-.4 8.8" stroke="#dbc295" strokeWidth="1.55" />
          <path d="m-14 23.4 4-1.1-.1 3.4-3.7 2m16.6-6.1 4.5.2-.2 2.6-4.2 2.4Z" fill="#a3c1ae" opacity=".65" />
          <path d="M-20.2 35.3q21 6.7 40.6 1.1" fill="none" stroke="#e7c389" strokeWidth="1.55" />
          <path d="M-17.9 40q16.8 6 33.9 1.5" fill="none" stroke="#804c32" strokeWidth="2.3" />
        </g>
      </g>
    </g>
  );
}

export function LandscapeAtmosphere() {
  const moon = useId();
  const air = useId();

  return (
    <div className="landscape-frame" aria-hidden="true">
      <svg className="landscape-plane" width="1500" height="1000" viewBox="0 0 1500 1000" focusable="false">
        <defs>
          <radialGradient id={moon}>
            <stop offset="0" stopColor="#fff0bd" stopOpacity=".13" />
            <stop offset=".28" stopColor="#ffe4a1" stopOpacity=".25" />
            <stop offset=".36" stopColor="#eac77c" stopOpacity=".3" />
            <stop offset="1" stopColor="#c7b477" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={air}>
            <stop offset="0" stopColor="#b7ac76" stopOpacity="0" />
            <stop offset=".36" stopColor="#c9ba84" stopOpacity=".54" />
            <stop offset=".68" stopColor="#cfbf89" stopOpacity=".7" />
            <stop offset="1" stopColor="#c0ae78" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="landscape-sky">
          <circle className="landscape-motion landscape-halo" cx="1384" cy="107" r="94" fill={`url(#${moon})`} />
          <g className="landscape-motion landscape-air" fill="none" stroke={`url(#${air})`} strokeLinecap="round">
            <path d="M685 171c53-3 76-19 120-22 25-2 46 5 69 4 32-1 43-13 75-18 22-3 48-2 77-8" strokeWidth="2.1" />
            <path d="M750 170c34-9 60-16 87-12 19 2 34 4 56-1m23-7q22-9 47-10" strokeWidth="1.35" />
          </g>
        </g>
        <WindFarm />
        <Tramway />
      </svg>
    </div>
  );
}
