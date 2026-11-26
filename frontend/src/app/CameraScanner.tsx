"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function CameraScanner() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative flex w-full items-center justify-center">
      <svg
        viewBox="0 0 540 430"
        className="h-auto w-full"
        role="img"
        aria-label="Animated conceptual AI imaging camera"
      >
        <defs>
          <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="30%" stopColor="#334155" />
            <stop offset="70%" stopColor="#172033" />
            <stop offset="100%" stopColor="#080c15" />
          </linearGradient>

          <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <linearGradient id="side">
            <stop offset="0%" stopColor="#263449" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>

          <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="30%" stopColor="#475569" />
            <stop offset="65%" stopColor="#020617" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>

          <radialGradient id="glass" cx="30%" cy="25%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="18%" stopColor="#0891b2" />
            <stop offset="40%" stopColor="#164e63" />
            <stop offset="65%" stopColor="#312e81" />
            <stop offset="85%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>

          <radialGradient id="innerGlass">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="60%" stopColor="#172554" />
            <stop offset="100%" stopColor="#0e7490" />
          </radialGradient>

          <radialGradient id="ambient">
            <stop offset="0%" stopColor="#0891b2" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="laser" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.25" />
          </linearGradient>

          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="shadow">
            <feDropShadow
              dx="0"
              dy="16"
              stdDeviation="12"
              floodColor="#000000"
              floodOpacity="0.7"
            />
          </filter>
        </defs>

        <circle
          cx="270"
          cy="210"
          r="215"
          fill="url(#ambient)"
        />

        {[125, 165, 195].map((radius, i) => (
          <motion.circle
            key={radius}
            cx="270"
            cy="210"
            r={radius}
            fill="none"
            stroke={i === 1 ? "#8b5cf6" : "#22d3ee"}
            strokeWidth="1"
            strokeDasharray={i === 1 ? "8 14" : "3 9"}
            opacity="0.2"
            initial={false}
            animate={
              reducedMotion
                ? { rotate: 0 }
                : { rotate: i % 2 === 0 ? 360 : -360 }
            }
            style={{ transformOrigin: "270px 210px" }}
            transition={{
              duration: 25 + i * 10,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}

        {Array.from({ length: 16 }, (_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          const radius = 155 + (i % 3) * 18;

          return (
            <motion.circle
              key={i}
              cx={270 + Math.cos(angle) * radius}
              cy={210 + Math.sin(angle) * radius}
              r={i % 3 === 0 ? 2.5 : 1.5}
              fill={i % 2 === 0 ? "#22d3ee" : "#a78bfa"}
              opacity="0.5"
              initial={false}
              animate={
                reducedMotion
                  ? { opacity: 0.5 }
                  : { opacity: [0.2, 0.9, 0.2] }
              }
              transition={{
                duration: 3,
                delay: i * 0.15,
                repeat: Infinity,
              }}
            />
          );
        })}

        <ellipse
          cx="270"
          cy="355"
          rx="145"
          ry="16"
          fill="#000000"
          opacity="0.45"
        />

        <motion.g
          initial={false}
          animate={reducedMotion ? { y: 0 } : { y: [0, -12, 0] }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          filter="url(#shadow)"
        >
          <path
            d="M110 145 L148 112 H385 L425 145 Z"
            fill="url(#top)"
            stroke="#64748b"
          />

          <path
            d="M400 145 L430 165 V290 L400 320 Z"
            fill="url(#side)"
            stroke="#334155"
          />

          <rect
            x="105"
            y="140"
            width="305"
            height="180"
            rx="25"
            fill="url(#body)"
            stroke="#64748b"
            strokeWidth="1.5"
          />

          <path
            d="M210 140 L225 95 H302 L320 140 Z"
            fill="url(#body)"
            stroke="#64748b"
          />

          <rect
            x="239"
            y="108"
            width="49"
            height="21"
            rx="4"
            fill="#020617"
            stroke="#475569"
          />

          <rect
            x="132"
            y="120"
            width="48"
            height="15"
            rx="5"
            fill="url(#metal)"
          />

          <rect
            x="121"
            y="163"
            width="43"
            height="133"
            rx="15"
            fill="#0b1220"
          />

          {Array.from({ length: 9 }, (_, i) => (
            <line
              key={i}
              x1="129"
              y1={180 + i * 12}
              x2="155"
              y2={180 + i * 12}
              stroke="#334155"
              strokeWidth="1.5"
            />
          ))}

          <rect
            x="350"
            y="158"
            width="40"
            height="24"
            rx="5"
            fill="#020617"
            stroke="#475569"
          />

          <motion.circle
            cx="370"
            cy="170"
            r="4"
            fill="#22d3ee"
            filter="url(#glow)"
            initial={false}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: [0.4, 1, 0.4] }
            }
            transition={{ duration: 2, repeat: Infinity }}
          />

          <circle
            cx="269"
            cy="228"
            r="103"
            fill="#080d18"
            stroke="#475569"
            strokeWidth="3"
          />

          <circle
            cx="269"
            cy="228"
            r="95"
            fill="url(#metal)"
          />

          <circle
            cx="269"
            cy="228"
            r="85"
            fill="#020617"
            stroke="#64748b"
            strokeWidth="2"
          />

          <circle
            cx="269"
            cy="228"
            r="77"
            fill="url(#glass)"
            stroke="#0891b2"
            strokeWidth="1.5"
          />

          <circle
            cx="269"
            cy="228"
            r="59"
            fill="url(#innerGlass)"
            stroke="#164e63"
            strokeWidth="2"
          />

          <circle
            cx="269"
            cy="228"
            r="39"
            fill="#020617"
            stroke="#312e81"
            strokeWidth="3"
          />

          <circle
            cx="269"
            cy="228"
            r="23"
            fill="url(#glass)"
            opacity="0.75"
          />

          <ellipse
            cx="240"
            cy="192"
            rx="27"
            ry="10"
            fill="#cffafe"
            opacity="0.4"
            transform="rotate(-35 240 192)"
          />

          <ellipse
            cx="296"
            cy="257"
            rx="17"
            ry="7"
            fill="#a78bfa"
            opacity="0.35"
            transform="rotate(-35 296 257)"
          />

          <motion.circle
            cx="269"
            cy="228"
            r="81"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.5"
            strokeDasharray="45 464"
            filter="url(#glow)"
            style={{ transformOrigin: "269px 228px" }}
            initial={false}
            animate={reducedMotion ? { rotate: 0 } : { rotate: 360 }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          <text
            x="376"
            y="300"
            textAnchor="middle"
            fontSize="10"
            letterSpacing="2"
            fill="#94a3b8"
          >
            DV AI
          </text>
        </motion.g>

        <g
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2"
          filter="url(#glow)"
        >
          <path d="M82 140 V105 H117" />
          <path d="M423 105 H458 V140" />
          <path d="M82 310 V345 H117" />
          <path d="M423 345 H458 V310" />
        </g>

        <motion.g
          initial={false}
          animate={
            reducedMotion
              ? { y: 110 }
              : { y: [0, 230, 0] }
          }
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <rect
            x="83"
            y="77"
            width="374"
            height="38"
            fill="url(#laser)"
          />

          <line
            x1="83"
            y1="115"
            x2="457"
            y2="115"
            stroke="#22d3ee"
            strokeWidth="2"
            filter="url(#glow)"
          />

          <line
            x1="83"
            y1="115"
            x2="457"
            y2="115"
            stroke="#cffafe"
            strokeWidth="0.7"
          />
        </motion.g>

        <text
          x="270"
          y="395"
          textAnchor="middle"
          fontSize="11"
          letterSpacing="4"
          fill="#67e8f9"
        >
          INTELLIGENT IMAGING
        </text>
      </svg>
    </div>
  );
}