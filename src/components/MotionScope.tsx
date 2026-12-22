"use client";

import { useRef } from "react";
import { useEditorialMotion } from "@/lib/motion";

/** Gives a server-rendered section the shared entrances (see lib/motion.ts). */
export default function MotionScope({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEditorialMotion(root);
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
