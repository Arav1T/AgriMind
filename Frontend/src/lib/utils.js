import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:7000/api';
export const LEGACY_API_URL = import.meta.env.VITE_LEGACY_API_URL || 'http://localhost:7000';
