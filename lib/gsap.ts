'use client';
// Jedno místo pro registraci GSAP pluginů (klientská strana).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Media query pro plné animace. Při prefers-reduced-motion zůstane statické rozložení. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
/** Zařízení s myší (efekty kurzoru). */
export const FINE_POINTER = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export { gsap, ScrollTrigger, useGSAP };
