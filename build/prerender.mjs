import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = fs.readFileSync('final.html', 'utf8');

const vc = new VirtualConsole();
const errors = [];
vc.on('jsdomError', e => errors.push(e.message));

const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    window.IntersectionObserver = class { observe(){} unobserve(){} disconnect(){} takeRecords(){return[];} };
    window.matchMedia = () => ({ matches:false, media:'', onchange:null, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}, dispatchEvent(){return false;} });
  }
});

const { document } = dom.window;

// content renders synchronously at parse; verify
const counts = {
  pipeline: document.querySelectorAll('#home-pipeline .pipe-node').length,
  focus: document.querySelectorAll('#focus > *').length,
  homeClients: document.querySelectorAll('#home-clients > *').length,
  matrix: document.querySelectorAll('#matrix tr').length,
  heroGrid: document.querySelectorAll('#hero-grid > *').length,
  actions: document.querySelectorAll('#action-list > *').length,
  topAction: document.querySelectorAll('#top-action > *').length,
  reports: document.querySelectorAll('#reports > *').length,
};
console.log('rendered counts:', JSON.stringify(counts));
console.log('jsdom errors:', errors.length ? errors.join(' | ') : 'none');

// freeze the animated stat numbers to their final values (countUp won't have run)
document.querySelectorAll('[data-count]').forEach(n => {
  const raw = n.getAttribute('data-count'); const dec = raw.includes('.') ? 1 : 0; const v = parseFloat(raw);
  n.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
});

// progressive enhancement: gate SPA view-hiding & reveal-hiding behind .has-js
const styles = [...document.querySelectorAll('style')];
const cust = styles.find(s => s.textContent.includes('.view{ display:none; }')) || styles.find(s => s.textContent.includes('.reveal{'));
if (cust) {
  let t = cust.textContent;
  t = t.replace('.view{ display:none; }', '.view{ display:block; }\n  .has-js .view{ display:none; }\n  .has-js .view.active{ display:block; }');
  t = t.replace('.reveal{ opacity:0;', '.has-js .reveal{ opacity:0;');
  cust.textContent = t;
  console.log('PE css applied:', t.includes('.has-js .view'));
} else {
  console.log('WARN: custom style not found for PE');
}

let out = dom.serialize();
dom.window.close();

// inject the has-js flag as the very first thing in <head> (added to OUTPUT only, so static stays no-js)
out = out.replace('<head>', '<head><script>document.documentElement.classList.add(\'has-js\')</script>');
// safety: serialized <html> must not already carry has-js
out = out.replace(/<html([^>]*)\sclass="has-js"([^>]*)>/, '<html$1$2>');

fs.writeFileSync('prerendered.html', out);
console.log('prerendered.html bytes:', out.length);
console.log('has-js script present:', out.includes("classList.add('has-js')"));
console.log('home-pipeline populated in output:', /id="home-pipeline"[^>]*>\s*<div class="pipe-node"/.test(out));
