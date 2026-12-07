import { projects, site, byId } from '../lib/data.js';
import { card } from '../components/card.js';
import { indexRow } from '../components/indexRow.js';
import { ctaBlock } from '../components/cta.js';
import { filmStrip } from '../components/filmStrip.js';

const FEATURED = ['frankenstein-ouroboros', 'bolaq-el-qatqout', 'trax', 'ehkeely', 'common-grounds', 'the-pretentious-druid'];
const SIZES = ['wide', 'tall', 'half', 'half', 'third', 'third'];

export function viewHome() {
  const featured = FEATURED.map(byId).filter(Boolean);
  const teaser = projects.slice(0, 9);

  return `
  <section class="hero" data-theme="ink">
    <div class="hero__stage">
      <div class="hero__canvas" id="heroCanvas"><canvas></canvas></div>
      <img class="hero__fallback" src="./assets/ill-ouroboros-01-960.webp" alt="Frankenstein Ouroboros — colourful winding creature surrounded by leaves and flowers on black" />
    </div>
    <div class="wrap hero__inner">
      <div class="hero__top">
        <p class="mono" style="opacity:.55">${site.hero.eyebrow}</p>
        <p class="mono" style="opacity:.55">${site.hero.discipline || 'ILLUSTRATION · DESIGN · BACKGROUNDS · ANIMATION'}</p>
      </div>
      <h1 class="hero__title">
        <span class="line"><span>A little</span></span>
        <span class="line"><span><em>strange.</em></span></span>
        <span class="line"><span>A lot of</span></span>
        <span class="line"><span><em>story.</em></span></span>
      </h1>
      <div class="hero__bottom">
        <div>
          <p class="hero__intro">${site.hero.intro}</p>
          <p class="hero__note">${site.hero.note} · ${projects.length} projects · 2019 → 2026</p>
        </div>
        <div class="hero__actions">
          <a class="pill" href="#/index" data-link data-magnetic>See all ${projects.length} works <span aria-hidden="true">↗</span></a>
          <span class="hero__hint"><i aria-hidden="true"></i> Move or drag to reveal the sketch</span>
        </div>
      </div>
    </div>
  </section>

  <div class="ticker" aria-hidden="true">
    <div class="ticker__track">
      ${site.ticker.map((t) => `<span>${t}</span>`).join('')}
      ${site.ticker.map((t) => `<span>${t}</span>`).join('')}
    </div>
  </div>

  <section class="section section--paper" data-theme="paper">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="eyebrow">FROM THE PORTFOLIO</p>
          <h2 class="h-section">A few <em>favourites.</em></h2>
        </div>
        <a class="pill" href="#/index" data-link data-magnetic>Explore the full index <span aria-hidden="true">↗</span></a>
      </div>
      <div class="featured">
        ${featured.map((p, i) => card(p, SIZES[i] || 'half')).join('')}
      </div>
    </div>
  </section>

  <section class="section section--ink" data-theme="ink">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="eyebrow">THE INDEX</p>
          <h2 class="h-section">Everything, <em>in order.</em></h2>
        </div>
        <p class="lede" style="max-width:34ch;opacity:.6">Illustration, graphic design, background art and animation, from 2019 to now.</p>
      </div>
      <div class="index-list">
        ${teaser.map((p, i) => indexRow(p, i)).join('')}
      </div>
      <div style="margin-top:2rem">
        <a class="pill" href="#/index" data-link data-magnetic>Open the full index <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>

  ${filmStrip()}

  <section class="section section--paper" data-theme="paper">
    <div class="wrap about-grid">
      <div class="about-sticky">
        <p class="eyebrow">${site.about.eyebrow}</p>
        <h2 class="h-display">Hi, I’m Reem.<br />I think in <em>pictures.</em></h2>
        <div class="disciplines">${site.about.disciplines.map((d) => `<span>${d}</span>`).join('')}</div>
        <a class="pill" href="#/about" data-link data-magnetic>More about me <span aria-hidden="true">↗</span></a>
      </div>
      <div class="about-body">
        <p class="lede">${site.about.lead}</p>
        <p class="lede">${site.about.body}</p>
        <div class="facts">
          ${site.about.facts.map((f) => `<div class="fact"><span class="fact__label">${f.label}</span><span class="fact__value">${f.value}</span></div>`).join('')}
        </div>
      </div>
    </div>
  </section>

  ${ctaBlock()}`;
}
