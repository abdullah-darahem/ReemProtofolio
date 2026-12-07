import { site } from '../lib/data.js';

export function ctaBlock() {
  return `
  <section class="section section--ink cta" data-theme="ink">
    <div class="wrap">
      <p class="eyebrow">${site.contact.eyebrow}</p>
      <h2 class="cta__title">Let’s make<br />something <em>memorable.</em></h2>
      <div class="cta__row">
        <a class="cta__mail" href="mailto:${site.contact.email}">${site.contact.email}</a>
        <a class="pill" href="https://www.instagram.com/reem.sleem9" target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>`;
}
