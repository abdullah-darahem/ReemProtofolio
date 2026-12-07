import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { reduced } from './dom.js';

gsap.registerPlugin(ScrollTrigger);

export const lenis = new Lenis({ duration: 1.05, smoothWheel: !reduced, touchMultiplier: 1.6 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

export { gsap, ScrollTrigger };
