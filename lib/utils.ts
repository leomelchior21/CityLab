import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function lerp(start: number, end: number, alpha: number) {
  return start + (end - start) * alpha;
}

export function normalizeAngle(angle: number) {
  const normalized = angle % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

export function shortestAngleDelta(from: number, to: number) {
  const delta = normalizeAngle(to) - normalizeAngle(from);
  if (delta > 180) {
    return delta - 360;
  }

  if (delta < -180) {
    return delta + 360;
  }

  return delta;
}

export function formatDelta(value: number, suffix = "", digits = 0) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}${suffix}`;
}

export function polarToVector(directionDegrees: number) {
  const radians = (directionDegrees * Math.PI) / 180;
  return {
    x: Math.cos(radians),
    y: 0,
    z: Math.sin(radians),
  };
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}
