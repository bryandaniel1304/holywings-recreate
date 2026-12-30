"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  id?: string;
};

export function Reveal({ children, className, delay = 0, y = 28, id }: RevealProps) {
  return (
    <motion.div
      id={id}
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px -8% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function ChapterHead({
  no,
  note,
  side,
  tone = "default",
}: {
  no: string;
  note: string;
  side?: string;
  tone?: "default" | "ink";
}) {
  return (
    <div className={`chapter chapter--${tone}`}>
      <span className="chapter-note">
        <i className="serif">Chapter {no}</i>
        <span className="chapter-dash" aria-hidden="true" />
        {note}
      </span>
      {side ? <span className="chapter-side serif">{side}</span> : null}
    </div>
  );
}
