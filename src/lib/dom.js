export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export const app = $('#app');
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pad = (n) => String(n).padStart(2, '0');
