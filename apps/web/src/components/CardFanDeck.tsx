"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const CARDS = [
  { name: "Ananya Verma", skill: "UI/UX Systems", match: "96%", accent: "from-fuchsia-500 to-violet-500" },
  { name: "Meera Nair", skill: "Frontend & Motion", match: "93%", accent: "from-sky-500 to-cyan-400" },
  { name: "Rohan Mehta", skill: "Growth Marketing", match: "92%", accent: "from-amber-400 to-orange-500" },
  { name: "Kabir Rao", skill: "CAD & Hardware", match: "89%", accent: "from-emerald-500 to-teal-400" },
  { name: "Dev Kulkarni", skill: "Expo & Mobile", match: "88%", accent: "from-rose-500 to-pink-400" },
];

/** 3D interactive fanned deck of builder cards that spreads on hover and springs forward on click. */
export function CardFanDeck() {
  const [hovered, setHovered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(2);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 text-center">
        <p className="inline-flex items-center gap-1.5 editorial-kicker" style={{ color: "var(--accent-text)" }}>
          <Sparkles className="h-3 w-3" /> Interactive Swap Deck
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl" style={{ color: "var(--text-primary)" }}>
          Hover to fan. Click to spotlight.
        </h2>
      </div>

      <div
        className="relative mx-auto flex h-64 max-w-4xl items-center justify-center overflow-x-clip"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ perspective: "1000px" }}
      >
        {CARDS.map((card, i) => {
          const offset = i - 2;
          const isSelected = i === selectedIdx;
          const rotate = hovered ? offset * 9 : offset * 5;
          const x = hovered ? offset * 142 : offset * 96;
          const y = isSelected ? -18 : Math.abs(offset) * 8;
          return (
            <motion.button
              key={card.name}
              type="button"
              onClick={() => setSelectedIdx(i)}
              animate={{ x, y, rotate, scale: isSelected ? 1.05 : 0.93 }}
              transition={{ type: "spring", stiffness: 290, damping: 24 }}
              className="surface-card absolute w-44 rounded-2xl p-4 text-left cursor-pointer shadow-xl"
              style={{
                zIndex: isSelected ? 30 : 10 + (5 - Math.abs(offset)),
                borderColor: isSelected ? "var(--accent)" : "var(--border-default)",
              }}
            >
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${card.accent} flex items-center justify-center text-xs font-bold text-white`}>
                {card.name.split(" ").map((w) => w[0]).join("")}
              </div>
              <p className="mt-3 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{card.name}</p>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{card.skill}</p>
              <p className="mt-3 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}>
                {card.match} Match
              </p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
