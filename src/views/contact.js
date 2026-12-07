import { site } from '../lib/data.js';

export function viewContact() {
  const c = site.contact;
  return `
  <section class="section section--ink" data-theme="ink" style="padding-top:clamp(6rem,14vh,9rem);min-height:78svh">
    <div class="wrap">
      <p class="eyebrow">${c.eyebrow}</p>
      <div class="contact-grid">
        <div>
          <h1 class="cta__title">${c.heading[0]}<br />${c.heading[1]}<br /><em>${c.heading[2]}</em></h1>
          <p class="lede">${c.intro}</p>
          <div class="cta__row" style="margin-top:1.6rem">
            <a class="cta__mail" href="mailto:${c.email}" data-cursor="Write">${c.email}</a>
          </div>
          <p class="mono" style="opacity:.45;margin-top:0.9rem">${c.note}</p>
        </div>
        <div class="contact-card">
          <span class="contact-card__label">DIRECT</span>
          <a class="link-underline" href="mailto:${c.email}">${c.email}</a>
          <span class="contact-card__label" style="margin-top:1.2rem">SOCIAL</span>
          <a class="link-underline" href="${c.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
          <span class="contact-card__label" style="margin-top:1.2rem">STUDIO</span>
          <span>Cairo, Egypt · working with studios worldwide</span>
        </div>
      </div>
    </div>
  </section>`;
}
