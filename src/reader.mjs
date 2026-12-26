// Long-form interactive editorial reader for Dass World & flat portfolio.
// Zero-dependency ESM; bundled inline by host esbuild pipeline.

import { heroArtHTML, chapterExperimentHTML, mountExperiments } from './experiments.mjs';
import {readBookmark,saveBookmark} from './travel.mjs'
import { duration, jumpToDemo } from './folio.mjs';
import { projectAtlas } from './atlas.mjs';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function parseBlocks(blocks) {
  const intro = [];
  const sections = [];
  let current = null;

  for (const raw of Array.isArray(blocks) ? blocks : []) {
    const line = String(raw ?? '').trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      current = { title: line.slice(3).trim(), items: [] };
      sections.push(current);
    } else {
      const item = line.startsWith('> ')
        ? { type: 'quote', text: line.slice(2).trim() }
        : { type: 'para', text: line };
      if (current) current.items.push(item);
      else intro.push(item);
    }
  }
  return { intro, sections };
}

function renderItem(item, isLead = false) {
  if (item.type === 'quote') {
    return `<blockquote class="dw-quote"><p>${esc(item.text)}</p></blockquote>`;
  }
  return `<p class="${isLead ? 'dw-lead' : 'dw-p'}">${esc(item.text)}</p>`;
}

function fieldNotes(firstLabel, firstValue, secondLabel, secondValue) {
  return `<dl class="dw-field-notes">
    <dt>${firstLabel}</dt><dd>${esc(firstValue)}</dd>
    <dt>${secondLabel}</dt><dd>${esc(secondValue)}</dd>
  </dl>`;
}

// Keep labels in the document flow. The connecting lines follow the text
// when a narrow reader or larger fonts make one branch taller than another.
function architectureHTML(atlas) {
  const steps = atlas.flow.map((row, i) => {
    const wires = row.length === 2 ? 'M50 0V10 M25 24V10H75V24' :
      atlas.flow[i-1]?.length === 2 ? 'M25 0V10H75V0 M50 10V24' : 'M50 0V24';
    const connector = i ? `<svg class="dw-wires" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="${wires}" vector-effect="non-scaling-stroke"/>
    </svg>` : '';
    const nodes = row.map(([label, detail]) =>
      `<div class="dw-flow-node"><strong>${esc(label)}</strong><span>${esc(detail)}</span></div>`
    ).join('');
    return `<li class="dw-flow-row">${connector}${nodes}</li>`;
  }).join('');
  return `<figure class="dw-architecture">
    <figcaption id="dw-architecture" tabindex="-1">
      <span>架构示意图</span><strong>${esc(atlas.title)}</strong>
    </figcaption>
    <ol class="dw-flow" role="list">${steps}</ol>
    ${fieldNotes('遇到的问题', atlas.issue, '我的处理', atlas.fix)}
  </figure>`;
}

function timelineHTML(atlas) {
  const phases = atlas.phases.map(([chapter, title, detail]) =>
    `<li><button type="button" data-dw-atlas-jump="dw-sec-${chapter - 1}" aria-controls="dw-sec-${chapter - 1}">
      <strong>${esc(title)}</strong><span>${esc(detail)}</span><small>回到第 ${chapter} 章</small>
    </button></li>`
  ).join('');
  return `<aside class="dw-timeline" aria-labelledby="dw-phases">
    <h2 class="dw-timeline-title" id="dw-phases" tabindex="-1">研发阶段</h2>
    <ol role="list">${phases}</ol>
  </aside>`;
}

export function readerHTML(project) {
  const p = project || {};
  const id = String(p.id || '');
  const title = p.title || '';
  const headline = p.headline || title;
  const category = p.category || '';
  const meta = p.meta || '';
  const deck = p.deck || '';
  const { intro, sections } = parseBlocks(p.blocks);
  const atlas = sections.length ? projectAtlas(id) : null;

  const eyebrowParts = [];
  if (category) eyebrowParts.push(`<span class="dw-cat">${esc(category)}</span>`);
  eyebrowParts.push(`<span class="dw-proj-name">约 ${duration(p)}读完</span>`);

  const tocHTML = sections.length
    ? `<nav class="dw-toc" aria-label="章节导航"><span class="dw-toc-label">本篇目录</span><div class="dw-toc-list">${sections
        .map(
          (sec, idx) =>
            `<button type="button" class="dw-toc-btn" data-dw-jump-sec="${idx}"${
              idx === 0 ? ' aria-current="true"' : ''
            }><em>${String(idx + 1).padStart(2, '0')}</em><span>${esc(sec.title)}</span></button>`
        )
        .join('')}</div></nav>`
    : '';

  const introHTML = intro.length
    ? `<div class="dw-intro">${intro.map((item, idx) => renderItem(item, idx === 0)).join('')}</div>`
    : '';

  const sectionsHTML = sections
    .map((sec, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const body = sec.items.map((item) => renderItem(item, false)).join('');
      const demo = chapterExperimentHTML(id, idx);
      const diagram = atlas && idx === 0 ? architectureHTML(atlas) : '';
      return `<section class="dw-section" data-dw-sec="${idx}"><h2 id="dw-sec-${idx}" class="dw-sec-head" tabindex="-1"><span class="dw-sec-num" aria-hidden="true">${num}</span><span>${esc(
        sec.title
      )}</span></h2>${body}${diagram}${demo}</section>`;
    })
    .join('');

  return `<div class="dw-reader" data-dw-id="${esc(id)}" data-slug="${esc(p.slug||id)}">
  <header class="dw-hero">
    <div class="dw-eyebrow">${eyebrowParts.join('<i class="dw-sep" aria-hidden="true"></i>')}<button type="button" class="dw-try">试试演示 ↓</button></div>
    <h1 id="entry-title" class="dw-title" tabindex="-1">${esc(headline)}</h1>
    ${deck ? `<p class="dw-deck">${esc(deck)}</p>` : ''}
    ${meta ? `<p class="dw-meta">${esc(meta)}</p>` : ''}
    ${heroArtHTML(id)}
  </header>
  <div class="dw-reader-tools">
    <button type="button" data-bookmark>收藏</button><button type="button" data-resume hidden>继续阅读</button>
    ${atlas ? `<button type="button" data-dw-atlas-jump="dw-architecture" aria-controls="dw-architecture">看架构图</button>
    <button type="button" data-dw-atlas-jump="dw-phases" aria-controls="dw-phases">研发阶段</button>` : ''}
  </div>
  ${atlas ? fieldNotes('我做了什么', atlas.work, '适用范围', atlas.scope) : ''}
  ${tocHTML}
  <div class="dw-body">
    ${introHTML}
    ${sectionsHTML}
  </div>
  ${atlas ? timelineHTML(atlas) : ''}
</div>`;
}

function getStickyOffset(scroller) {
  if (!scroller || typeof scroller.querySelector !== 'function') return 56;
  const bar = scroller.querySelector('.viewer-bar, :scope > header');
  if (!bar) return 56;
  const h = bar.getBoundingClientRect?.().height;
  return h && h > 0 ? Math.ceil(h) : 56;
}

export function mountReader(root, scroller, onAward) {
  if (!root) return () => {};
  const cleanups = [];
  let disposed = false;

  const projectId =
    root.dataset?.dwId ||
    root.querySelector?.('[data-demo]')?.dataset?.demo ||
    '';

  // 1. Mount project-specific interactive experiments
  const disposeDemo = mountExperiments(root, projectId, onAward);
  if (typeof disposeDemo === 'function') cleanups.push(disposeDemo);

  // 2. Progress bar & chapter TOC tracking
  const hostDialog =
    scroller ||
    (typeof root.closest === 'function' ? root.closest('dialog') : null);
  const progressBar =
    hostDialog?.querySelector?.('.dw-progress > i') ||
    root.querySelector?.('.dw-progress > i') ||
    null;

  const tocBtns = [...(root.querySelectorAll?.('[data-dw-jump-sec]') || [])];
  const tryBtn = root.querySelector('.dw-try');
  const zoom = root.querySelector('.dw-enlarge');
  if (zoom) {
    const frame = root.querySelector('.dw-art-window');
    const resizeArt = () => {
      const large = frame.classList.toggle('is-large');
      zoom.setAttribute('aria-pressed', String(large));
      zoom.textContent = large ? '缩回图解' : '放大图解';
      frame.tabIndex = large ? 0 : -1;
      if (large) frame.focus({ preventScroll: true });
      else frame.scrollLeft = 0;
    };
    zoom.addEventListener('click', resizeArt);
    cleanups.push(() => zoom.removeEventListener('click', resizeArt));
  }
  const showDemo = () => jumpToDemo(hostDialog);
  tryBtn.addEventListener('click', showDemo);
  cleanups.push(() => tryBtn.removeEventListener('click', showDemo));
  const secHeads = [...(root.querySelectorAll?.('.dw-sec-head') || [])];

  const mark=root.querySelector('[data-bookmark]'),resume=root.querySelector('[data-resume]')
  const saved=readBookmark(projectId),last=saved.progress
  const setMark=()=>{
    mark.textContent=saved.marked?'已收藏':'收藏'
    mark.setAttribute('aria-pressed',String(saved.marked))
  }
  function persist(){
    const warning=saveBookmark(projectId,saved)
    if(warning)mark.textContent=(saved.marked?'已收藏':'收藏')+' · 仅本页'
  }
  mark.onclick=()=>{saved.marked=!saved.marked;setMark();persist()}
  setMark()
  let saveTimer,changed=false
  function save(){
    if(!changed)return
    persist();changed=false
  }
  function remember(){
    if(hostDialog.scrollTop<12)return
    saved.progress=Math.min(1,hostDialog.scrollTop/Math.max(1,hostDialog.scrollHeight-hostDialog.clientHeight))
    changed=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,250)
  }
  hostDialog.addEventListener('scroll',remember)
  window.addEventListener('pagehide',save)
  cleanups.push(()=>{clearTimeout(saveTimer);save();hostDialog.removeEventListener('scroll',remember);window.removeEventListener('pagehide',save)})
  if(last>.02){
    resume.hidden=false;resume.textContent='继续阅读 · '+Math.round(last*100)+'%'
    resume.onclick=()=>{hostDialog.scrollTop=last*(hostDialog.scrollHeight-hostDialog.clientHeight)}
  }
  secHeads.forEach((head,i)=>{
    const link=document.createElement('a')
    const slug=root.dataset.slug
    link.href='#'+slug+'/'+(i+1)
    link.setAttribute('aria-label','第 '+(i+1)+' 章独立链接')
    link.className='dw-permalink';link.textContent='§'
    link.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return
      e.preventDefault()
      history.replaceState(history.state,'',link.href)
      tocBtns[i].click()
      link.textContent='已定位'
      setTimeout(()=>link.textContent='§',1400)
    }
    head.append(link)
  })
  let rafId = 0;

  function setActiveToc(activeIdx) {
    tocBtns.forEach((btn, i) => {
      if (i === activeIdx) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
  }

  function syncScrollState() {
    rafId = 0;
    if (disposed || !hostDialog) return;

    const maxScroll = Math.max(
      0,
      (hostDialog.scrollHeight || 0) - (hostDialog.clientHeight || 0)
    );
    const scrollTop = Math.max(0, hostDialog.scrollTop || 0);
    const ratio = maxScroll > 1 ? Math.min(1, scrollTop / maxScroll) : 0;

    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
      progressBar.style.setProperty('--dw-progress', ratio.toFixed(4));
    }

    if (secHeads.length && tocBtns.length && typeof hostDialog.getBoundingClientRect === 'function') {
      const hostTop = hostDialog.getBoundingClientRect().top;
      const offset = getStickyOffset(hostDialog) + 36;
      let activeIdx = 0;
      for (let i = 0; i < secHeads.length; i++) {
        const rect = secHeads[i].getBoundingClientRect();
        if (rect.top - hostTop <= offset) activeIdx = i;
        else break;
      }
      setActiveToc(activeIdx);
    }
  }

  function scheduleSync() {
    if (disposed || rafId) return;
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(syncScrollState);
    } else {
      syncScrollState();
    }
  }

  // 3. Chapter jump navigation with sticky-bar-safe scroll & focus
  const atlasBtns = [...(root.querySelectorAll?.('[data-dw-atlas-jump]') || [])];
  [...tocBtns, ...atlasBtns].forEach((btn) => {
    const onJump = () => {
      const target = root.querySelector('#' + (btn.dataset.dwAtlasJump || `dw-sec-${btn.dataset.dwJumpSec}`));
      if (!target) return;

      const offset = getStickyOffset(hostDialog) + 16;
      target.style.scrollMarginTop = `${offset}px`;

      const reduced =
        typeof matchMedia === 'function' && matchMedia(REDUCED_QUERY).matches;

      if (
        hostDialog &&
        typeof hostDialog.getBoundingClientRect === 'function' &&
        typeof target.getBoundingClientRect === 'function'
      ) {
        const hostRect = hostDialog.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const nextTop = Math.max(
          0,
          (hostDialog.scrollTop || 0) + (targetRect.top - hostRect.top) - offset
        );
        if (typeof hostDialog.scrollTo === 'function') {
          hostDialog.scrollTo({
            top: nextTop,
            behavior: reduced ? 'auto' : 'smooth'
          });
        } else {
          hostDialog.scrollTop = nextTop;
        }
      } else if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({
          block: 'start',
          behavior: reduced ? 'auto' : 'smooth'
        });
      }

      if (typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
      const idx = secHeads.indexOf(target);
      if (idx >= 0) setActiveToc(idx);
    };
    btn.addEventListener('click', onJump);
    cleanups.push(() => btn.removeEventListener('click', onJump));
  });

  if (hostDialog && typeof hostDialog.addEventListener === 'function') {
    hostDialog.addEventListener('scroll', scheduleSync, { passive: true });
    cleanups.push(() => hostDialog.removeEventListener('scroll', scheduleSync));
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', scheduleSync, { passive: true });
    cleanups.push(() => window.removeEventListener('resize', scheduleSync));
  }

  syncScrollState();

  return () => {
    if (disposed) return;
    disposed = true;
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // Ignore cleanup errors during teardown
      }
    }
  };
}
