import { site } from '../lib/data.js';
import { ctaBlock } from '../components/cta.js';

const GROUPS = [
  { title: 'Work and studios', kinds: ['Independent practice', 'Teaching', 'Studio', 'Work'] },
  { title: 'Training and education', kinds: ['Education', 'Training'] },
  { title: 'Volunteering', kinds: ['Volunteering'] },
];

export function viewAbout() {
  const where = site.about.facts.find((f) => /based|location|studio/i.test(f.label))?.value || 'Cairo, Egypt';
  return `
  <section class="section section--paper" data-theme="paper" style="padding-top:clamp(6rem,14vh,9rem)">
    <div class="wrap">
      <p class="eyebrow">ABOUT REEM</p>
      <div class="about-grid">
        <div class="about-sticky">
          <h1 class="h-display">A little more<br />about <em>Reem.</em></h1>
          <div class="disciplines">${site.about.disciplines.map((d) => `<span>${d}</span>`).join('')}</div>
          <p class="mono" style="opacity:.45;margin-top:1.4rem">${where}</p>
          <a class="pill" style="margin-top:1.1rem" href="#/contact" data-link data-magnetic>Work with Reem <span aria-hidden="true">↗</span></a>
        </div>
        <div class="about-body">
          <p class="lede">${site.about.lead}</p>
          <p class="lede">${site.about.body}</p>
          <div class="facts">
            ${site.about.facts.map((f) => `<div class="fact"><span class="fact__label">${f.label}</span><span class="fact__value">${f.value}</span></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="timeline">
        <div class="section-head">
          <div>
            <p class="eyebrow">ALONG THE WAY</p>
            <h2 class="h-section">Learning, making, and a few <em>milestones.</em></h2>
          </div>
        </div>
        ${GROUPS.map((g) => `
          <div class="timeline__group">
            <div class="timeline__head"><h3>${g.title}</h3></div>
            ${site.timeline.filter((t) => g.kinds.includes(t.kind)).map((t) => `
              <div class="tl-row">
                <div class="tl-row__year">${t.year}</div>
                <div>
                  <p class="tl-row__role">${t.role}<span class="tl-row__kind">${t.kind}</span></p>
                  ${t.org ? `<p class="tl-row__org">${t.org}</p>` : ''}
                  ${t.note ? `<p class="tl-row__note">${t.note}</p>` : ''}
                </div>
              </div>`).join('')}
          </div>`).join('')}

        <div class="timeline__group">
          <div class="timeline__head"><h3>Awards, screenings and exhibitions</h3></div>
          ${site.recognition.map((r) => `
            <div class="tl-row">
              <div class="tl-row__year">${r.year}</div>
              <div>
                <p class="tl-row__role">${r.title}<span class="tl-row__kind">${r.kind}</span></p>
                <p class="tl-row__note">${r.note}</p>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </div>
  </section>
  ${ctaBlock()}`;
}
