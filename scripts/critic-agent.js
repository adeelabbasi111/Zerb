/**
 * ============================================================================
 * ZERB RIGOROUS MULTI-VIEWPORT CHROME CRITIC SUITE (v2.0)
 * scripts/critic-agent.js
 *
 * Audits all 11 pages (or a single `--page=<slug>`) across Desktop (1440x900)
 * and Mobile (390x844), verifying geometry, scroll voids, visibility, duplicate
 * assets, accessibility, cursor presence, interactive widgets, and capturing
 * high-resolution screenshots for visual inspection.
 *
 * Rating Scale (0-10):
 *   0.0 - 4.9 : Rebuild Required (Structural/Visual failure)
 *   5.0 - 8.9 : Needs Refinement (Normal/Incomplete polish)
 *   9.0 - 10.0: Elite 100/10 Benchmark
 * ============================================================================
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const fallbackNodeModules = 'C:\\Users\\adeel\\AppData\\Local\\npm-cache\\_npx\\e41f203b7505f1fb\\node_modules';
if (fs.existsSync(fallbackNodeModules)) {
  if (!process.env.NODE_PATH || !process.env.NODE_PATH.includes(fallbackNodeModules)) {
    process.env.NODE_PATH = process.env.NODE_PATH
      ? fallbackNodeModules + path.delimiter + process.env.NODE_PATH
      : fallbackNodeModules;
  }
  require('module').Module._initPaths();
}

let chromium;
try {
  chromium = require('playwright').chromium;
} catch (e) {
  chromium = require(path.join(fallbackNodeModules, 'playwright')).chromium;
}

const WORKSPACE_ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(WORKSPACE_ROOT, 'critic-reports');
const SCREENSHOTS_DIR = path.join(REPORTS_DIR, 'screenshots');
const EVALUATION_JSON_PATH = path.join(REPORTS_DIR, 'evaluation.json');
const CRITIC_REPORT_MD_PATH = path.join(REPORTS_DIR, 'CRITIC_REPORT.md');

if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });
if (!fs.existsSync(SCREENSHOTS_DIR)) fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const parsedUrl = new URL(req.url, 'http://127.0.0.1');
        let safeSuffix = path.normalize(decodeURIComponent(parsedUrl.pathname)).replace(/^(\.\.[\/\\])+/, '');
        if (safeSuffix === '\\' || safeSuffix === '/' || safeSuffix === '') safeSuffix = 'index.html';
        let filePath = path.join(WORKSPACE_ROOT, safeSuffix);

        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(`404 Not Found: ${parsedUrl.pathname}`);
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Access-Control-Allow-Origin': '*'
        });
        fs.createReadStream(filePath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(err.message);
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, origin: `http://127.0.0.1:${addr.port}`, port: addr.port });
    });
    server.on('error', reject);
  });
}

const ALL_PAGES = [
  { slug: 'index', path: '/index.html', title: 'Homepage / Capabilities', isServiceDetail: false },
  { slug: 'services', path: '/services.html', title: 'Services Index', isServiceDetail: false },
  { slug: 'work', path: '/work.html', title: 'Work Portfolio', isServiceDetail: false },
  { slug: 'about', path: '/about.html', title: 'About Agency', isServiceDetail: false },
  { slug: 'contact', path: '/contact.html', title: 'Contact & Inquiry', isServiceDetail: false },
  { slug: 'service-web-development', path: '/services/web-development.html', title: 'Web Development Service', isServiceDetail: true },
  { slug: 'service-app-development', path: '/services/app-development.html', title: 'App Development Service', isServiceDetail: true },
  { slug: 'service-game-development', path: '/services/game-development.html', title: 'Game Development Service', isServiceDetail: true },
  { slug: 'service-graphic-design', path: '/services/graphic-design.html', title: 'Graphic Design Service', isServiceDetail: true },
  { slug: 'service-ui-ux-design', path: '/services/ui-ux-design.html', title: 'UI/UX Design Service', isServiceDetail: true },
  { slug: 'service-video-editing', path: '/services/video-editing.html', title: 'Video Editing Service', isServiceDetail: true }
];

async function auditSinglePage(context, mobileContext, origin, pageConfig) {
  console.log(`------------------------------------------------------------`);
  console.log(`Auditing [Desktop + Mobile]: ${pageConfig.title} (${pageConfig.path})`);

  const page = await context.newPage();
  const consoleErrors = [];
  const pageExceptions = [];
  const failedRequests = [];

  page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', err => pageExceptions.push(err.message || String(err)));
  page.on('response', res => {
    if (res.status() >= 400 && !res.url().includes('favicon.ico')) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  const targetUrl = `${origin}${pageConfig.path}`;
  const navStart = Date.now();
  await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 }).catch(() =>
    page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 })
  );
  await page.waitForTimeout(800);

  // Move mouse to verify custom magnetic cursor becomes visible
  await page.mouse.move(320, 320);
  await page.waitForTimeout(250);

  // Scroll through entire page gradually so intersection reveals / lazy images finish
  await page.evaluate(async () => {
    const height = document.documentElement.scrollHeight || document.body.scrollHeight;
    for (let y = 0; y <= height; y += 450) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);

  // Test interactive widgets BEFORE final screenshot so tab 0 is restored cleanly
  const interactionAudit = {
    tabsTested: 0,
    tabsSwitchedOk: true,
    tabErrors: [],
    filterTested: false,
    filterOk: true,
    cursorActive: false
  };

  if (pageConfig.isServiceDetail) {
    const tablists = await page.$$('[role="tablist"]');
    for (const tl of tablists) {
      const tabs = await tl.$$('[role="tab"]');
      interactionAudit.tabsTested += tabs.length;
      if (tabs.length >= 2) {
        for (let i = 1; i < tabs.length; i++) {
          await tabs[i].click();
          await page.waitForTimeout(110);
          const ok = await tabs[i].evaluate((t) => {
            const ctrl = t.getAttribute('aria-controls') || t.dataset.target;
            const p = ctrl ? document.getElementById(ctrl) : null;
            return t.getAttribute('aria-selected') === 'true' && (!p || !p.hasAttribute('hidden'));
          });
          if (!ok) {
            interactionAudit.tabsSwitchedOk = false;
            interactionAudit.tabErrors.push(`Tab index ${i} failed state validation`);
          }
        }
        // Restore tab 0 of EVERY tablist for crisp default screenshot
        await tabs[0].click();
        await page.waitForTimeout(140);
      }
    }
  }

  // Test filter pills if on work or index
  const filterBtns = await page.$$('.filter-btn');
  if (filterBtns.length > 1) {
    interactionAudit.filterTested = true;
    await filterBtns[1].click();
    await page.waitForTimeout(120);
    await filterBtns[0].click();
    await page.waitForTimeout(150);
  }

  // Deep Geometry, Visual & Accessibility Inspection
  const desktopMetrics = await page.evaluate(() => {
    const docEl = document.documentElement;
    const bodyStyle = window.getComputedStyle(document.body);

    // 1. Scrollbar/overflow & vertical gap audit
    const horizontalOverflow = docEl.scrollWidth > window.innerWidth + 2;

    // 2. Invisible elements left stuck after full scroll (excludes purposefully hidden panels)
    const stuckHidden = Array.from(document.querySelectorAll('.reveal, .hero-hud-card, .cap-card, .service-project-card, .editorial-bento-card')).filter(el => {
      if (el.closest('[hidden]')) return false;
      const st = window.getComputedStyle(el);
      return parseFloat(st.opacity) < 0.2 || st.visibility === 'hidden';
    }).length;

    // 3. Large vertical dead void check between visible consecutive main sections (> 950px empty gap)
    const sections = Array.from(document.querySelectorAll('header, main > section, footer'));
    let maxSectionGap = 0;
    let bloatedPinSpacing = 0;
    document.querySelectorAll('.pin-spacer').forEach(ps => {
      bloatedPinSpacing = Math.max(bloatedPinSpacing, ps.getBoundingClientRect().height);
    });
    for (let i = 1; i < sections.length; i++) {
      const prev = sections[i - 1].getBoundingClientRect();
      const curr = sections[i].getBoundingClientRect();
      const gap = curr.top - prev.bottom;
      if (gap > maxSectionGap) maxSectionGap = gap;
    }

    // 4. Center alignment consistency inside .text-center sections
    let misalignedCenterHeaders = 0;
    document.querySelectorAll('.section-header.text-center, .text-center').forEach(hdr => {
      const heading = hdr.querySelector('h1, h2, h3');
      if (heading) {
        const align = window.getComputedStyle(heading).textAlign;
        if (align !== 'center') misalignedCenterHeaders++;
      }
    });

    // 5. Image loading & duplicate adjacent image src audit
    const brokenImages = [];
    const seenAdjacentInGrid = [];
    document.querySelectorAll('img').forEach(img => {
      if (img.closest('[hidden]')) return;
      if (img.complete && img.naturalWidth === 0) brokenImages.push(img.getAttribute('src'));
    });

    document.querySelectorAll('.service-projects-grid, .capabilities-grid, .project-stack-container').forEach(grid => {
      const srcs = Array.from(grid.querySelectorAll('img')).map(i => i.getAttribute('src')).filter(Boolean);
      const unique = new Set(srcs);
      if (unique.size < srcs.length) {
        seenAdjacentInGrid.push(`Duplicate image inside grid: ${srcs.join(', ')}`);
      }
    });

    // 6. Custom cursor state
    const cursor = document.querySelector('.custom-cursor');
    const follower = document.querySelector('.custom-cursor-follower');
    const cursorOk = Boolean(
      cursor && follower &&
      window.getComputedStyle(cursor).opacity === '1' &&
      parseInt(window.getComputedStyle(cursor).zIndex, 10) >= 99999
    );

    // 7. Fonts check
    const loadedFonts = Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family);

    // 8. Landmark & Heading Semantics
    const h1s = document.querySelectorAll('h1');
    const mainEl = document.querySelector('main');
    const navLinks = Array.from(document.querySelectorAll('#navbar a.nav-link'));
    const hasCrossPageNav = navLinks.some(a => a.getAttribute('href')?.includes('work.html')) &&
      navLinks.some(a => a.getAttribute('href')?.includes('services.html'));

    // 9. Select chevron & label check on forms
    let formIssues = [];
    document.querySelectorAll('input:not([type="hidden"]), textarea, select').forEach(ctrl => {
      if (!ctrl.id) return;
      const lbl = document.querySelector(`label[for="${ctrl.id}"]`) || ctrl.closest('label') || ctrl.getAttribute('aria-label');
      if (!lbl && !ctrl.classList.contains('terminal-input')) {
        formIssues.push(`Unlabeled control #${ctrl.id}`);
      }
    });

    // 10. Action button height parity inside bento grids
    let wrappedActionAnomaly = false;
    const actionRows = Array.from(document.querySelectorAll('.editorial-card-actions'));
    if (actionRows.length >= 2) {
      const heights = actionRows.map(r => Math.round(r.getBoundingClientRect().height));
      if (Math.max(...heights) - Math.min(...heights) > 25) wrappedActionAnomaly = true;
    }

    return {
      bg: bodyStyle.backgroundColor,
      horizontalOverflow,
      docWidth: docEl.scrollWidth,
      winWidth: window.innerWidth,
      stuckHidden,
      maxSectionGap: Math.round(maxSectionGap),
      bloatedPinSpacing: Math.round(bloatedPinSpacing),
      misalignedCenterHeaders,
      brokenImages,
      duplicateGridImages: seenAdjacentInGrid,
      cursorOk,
      fontsActive: loadedFonts.length > 0,
      h1Count: h1s.length,
      hasMainLandmark: !!mainEl,
      hasCrossPageNav,
      formIssues,
      wrappedActionAnomaly,
      title: document.title,
      hasMetaDesc: !!document.querySelector('meta[name="description"]')?.content
    };
  });

  interactionAudit.cursorActive = desktopMetrics.cursorOk;

  // Capture Desktop Full-Page Screenshot (park cursor cleanly out of hero text AFTER verifying cursorOk)
  await page.evaluate(() => {
    try { if (window.APP?.lenis?.stop) window.APP.lenis.stop(); } catch (_) {}
    document.querySelectorAll('.custom-cursor, .custom-cursor-follower').forEach(el => {
      el.style.opacity = '0';
    });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(250);

  const desktopShot = path.join(SCREENSHOTS_DIR, `${pageConfig.slug}.png`);
  await page.screenshot({ path: desktopShot, fullPage: true, timeout: 30000, animations: 'disabled' });
  const heroShot = path.join(SCREENSHOTS_DIR, `${pageConfig.slug}-hero.png`);
  await page.screenshot({ path: heroShot, fullPage: false, timeout: 15000, animations: 'disabled' });
  await page.close();

  // Mobile Viewport Audit (390x844)
  const mPage = await mobileContext.newPage();
  await mPage.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await mPage.waitForTimeout(700);
  await mPage.evaluate(() => {
    const h = document.documentElement.scrollHeight;
    window.scrollTo(0, h / 2);
  });
  await mPage.waitForTimeout(350);
  await mPage.evaluate(() => window.scrollTo(0, 0));
  await mPage.waitForTimeout(250);

  const mobileMetrics = await mPage.evaluate(() => ({
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 2,
    docWidth: document.documentElement.scrollWidth,
    winWidth: window.innerWidth,
    hasMobileToggle: !!document.getElementById('nav-toggle') &&
      window.getComputedStyle(document.getElementById('nav-toggle')).display !== 'none'
  }));

  const mobileShot = path.join(SCREENSHOTS_DIR, `${pageConfig.slug}-mobile.png`);
  await mPage.screenshot({ path: mobileShot, fullPage: false, timeout: 15000, animations: 'disabled' });
  await mPage.close();

  const durationMs = Date.now() - navStart;

  // ========================================================================
  // STRICT 5-PILLAR SCORING (Total 10.0)
  // ========================================================================
  // P1: Runtime & Asset Integrity (2.0)
  let p1 = 2.0;
  const p1Notes = [];
  if (consoleErrors.length) { p1 -= Math.min(1.5, consoleErrors.length * 0.6); p1Notes.push(`${consoleErrors.length} console error(s): ${consoleErrors[0]}`); }
  if (pageExceptions.length) { p1 -= 0.8; p1Notes.push(`${pageExceptions.length} uncaught exception(s)`); }
  if (failedRequests.length) { p1 -= Math.min(1.0, failedRequests.length * 0.5); p1Notes.push(`Failed HTTP assets: ${failedRequests.join(', ')}`); }
  if (desktopMetrics.brokenImages.length) { p1 -= 0.8; p1Notes.push(`Broken images: ${desktopMetrics.brokenImages.join(', ')}`); }
  if (p1Notes.length === 0) p1Notes.push('Clean console, zero failed HTTP assets, all media decoded');
  p1 = Math.max(0, Number(p1.toFixed(2)));

  // P2: Visual Geometry & Spatial Discipline (2.5)
  let p2 = 2.5;
  const p2Notes = [];
  if (desktopMetrics.horizontalOverflow) { p2 -= 0.8; p2Notes.push(`Desktop overflow: ${desktopMetrics.docWidth}px > ${desktopMetrics.winWidth}px`); }
  if (mobileMetrics.horizontalOverflow) { p2 -= 0.8; p2Notes.push(`Mobile overflow: ${mobileMetrics.docWidth}px > ${mobileMetrics.winWidth}px`); }
  if (desktopMetrics.stuckHidden > 0) { p2 -= Math.min(1.2, desktopMetrics.stuckHidden * 0.4); p2Notes.push(`${desktopMetrics.stuckHidden} visible element(s) stuck invisible`); }
  if (desktopMetrics.bloatedPinSpacing > 1500) { p2 -= 1.0; p2Notes.push(`Bloated pin-spacer empty gap: ${desktopMetrics.bloatedPinSpacing}px`); }
  if (desktopMetrics.misalignedCenterHeaders > 0) { p2 -= Math.min(0.9, desktopMetrics.misalignedCenterHeaders * 0.45); p2Notes.push(`${desktopMetrics.misalignedCenterHeaders} misaligned .text-center heading(s)`); }
  if (desktopMetrics.wrappedActionAnomaly) { p2 -= 0.5; p2Notes.push('Asymmetric wrapped card action rows in bento grid'); }
  if (p2Notes.length === 0) p2Notes.push('Zero desktop/mobile overflow, zero dead pin voids, crisp alignment & balanced card actions');
  p2 = Math.max(0, Number(p2.toFixed(2)));

  // P3: Design Craft, Tokens & Media Uniqueness (2.0)
  let p3 = 2.0;
  const p3Notes = [];
  if (desktopMetrics.duplicateGridImages.length) { p3 -= 0.6; p3Notes.push(desktopMetrics.duplicateGridImages.join(' | ')); }
  if (!desktopMetrics.hasCrossPageNav) { p3 -= 0.7; p3Notes.push('Unified cross-page header links missing (Work/Services inconsistency)'); }
  if (!desktopMetrics.fontsActive) { p3 -= 0.5; p3Notes.push('Custom Google typography fonts not loaded'); }
  if (p3Notes.length === 0) p3Notes.push('Consistent chrome, unique media assignments, active Imperial Gold & typography tokens');
  p3 = Math.max(0, Number(p3.toFixed(2)));

  // P4: Interactivity, Cursor & Accessibility (2.0)
  let p4 = 2.0;
  const p4Notes = [];
  if (!desktopMetrics.cursorOk) { p4 -= 0.6; p4Notes.push('Custom magnetic cursor missing or invisible on desktop'); }
  if (!mobileMetrics.hasMobileToggle) { p4 -= 0.5; p4Notes.push('Mobile menu toggle inaccessible on mobile viewport'); }
  if (!interactionAudit.tabsSwitchedOk) { p4 -= 0.8; p4Notes.push(interactionAudit.tabErrors.join('; ')); }
  if (desktopMetrics.formIssues.length) { p4 -= Math.min(0.6, desktopMetrics.formIssues.length * 0.3); p4Notes.push(desktopMetrics.formIssues.join('; ')); }
  if (p4Notes.length === 0) p4Notes.push('Magnetic cursor persistent (z>=99999), ARIA tabs & mobile drawer validated');
  p4 = Math.max(0, Number(p4.toFixed(2)));

  // P5: Semantic HTML & SEO Completeness (1.5)
  let p5 = 1.5;
  const p5Notes = [];
  if (desktopMetrics.h1Count !== 1) { p5 -= 0.5; p5Notes.push(`Expected 1 <h1>, found ${desktopMetrics.h1Count}`); }
  if (!desktopMetrics.hasMainLandmark) { p5 -= 0.4; p5Notes.push('Missing <main> semantic landmark'); }
  if (!desktopMetrics.hasMetaDesc) { p5 -= 0.3; p5Notes.push('Missing meta description'); }
  if (p5Notes.length === 0) p5Notes.push('Single <h1>, semantic <main> landmark, full metadata configured');
  p5 = Math.max(0, Number(p5.toFixed(2)));

  const totalScore = Number((p1 + p2 + p3 + p4 + p5).toFixed(2));
  let grade = 'CRAP / REMAKE (0-5)';
  if (totalScore >= 9.0) grade = 'QUITE GOOD / PASS (9-10)';
  else if (totalScore >= 5.0) grade = 'NORMAL / NEEDS WORK (5-8)';

  console.log(`[Score] ${pageConfig.title}: ${totalScore.toFixed(2)} / 10.00 -> ${grade}`);
  console.log(`        P1 Hygiene=${p1}/2.0 | P2 Geometry=${p2}/2.5 | P3 Craft=${p3}/2.0 | P4 Interactive=${p4}/2.0 | P5 Semantics=${p5}/1.5`);
  if (totalScore < 9.0) {
    console.log(`        Issues: ${[...p1Notes, ...p2Notes, ...p3Notes, ...p4Notes, ...p5Notes].join(' ; ')}`);
  }

  return {
    slug: pageConfig.slug,
    title: pageConfig.title,
    path: pageConfig.path,
    totalScore,
    grade,
    passed: totalScore >= 9.0,
    durationMs,
    screenshots: {
      desktop: `critic-reports/screenshots/${pageConfig.slug}.png`,
      hero: `critic-reports/screenshots/${pageConfig.slug}-hero.png`,
      mobile: `critic-reports/screenshots/${pageConfig.slug}-mobile.png`
    },
    pillars: {
      hygiene: { score: p1, max: 2.0, notes: p1Notes },
      geometry: { score: p2, max: 2.5, notes: p2Notes },
      craft: { score: p3, max: 2.0, notes: p3Notes },
      interactivity: { score: p4, max: 2.0, notes: p4Notes },
      semantics: { score: p5, max: 1.5, notes: p5Notes }
    },
    diagnostics: { desktopMetrics, mobileMetrics, interactionAudit }
  };
}

async function run() {
  const args = process.argv.slice(2);
  const pageArg = args.find(a => a.startsWith('--page='));
  const targetSlug = pageArg ? pageArg.split('=')[1] : null;
  const pagesToRun = targetSlug ? ALL_PAGES.filter(p => p.slug === targetSlug) : ALL_PAGES;

  if (!pagesToRun.length) {
    console.error(`Unknown page slug "${targetSlug}". Valid: ${ALL_PAGES.map(p => p.slug).join(', ')}`);
    process.exit(1);
  }

  const { server, origin } = await startStaticServer();
  const chromeExecutable = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(chromeExecutable) ? chromeExecutable : undefined,
    channel: fs.existsSync(chromeExecutable) ? undefined : 'chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1.5,
    colorScheme: 'dark'
  });
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    colorScheme: 'dark'
  });

  const results = [];
  try {
    for (const cfg of pagesToRun) {
      results.push(await auditSinglePage(desktopCtx, mobileCtx, origin, cfg));
    }
  } finally {
    await browser.close();
    server.close();
  }

  const avg = Number((results.reduce((s, r) => s + r.totalScore, 0) / results.length).toFixed(2));
  const passedCount = results.filter(r => r.passed).length;

  console.log('\n============================================================');
  console.log(`CRITIC SUMMARY (${results.length} page${results.length > 1 ? 's' : ''}) | Average: ${avg} / 10.0 | Passing >=9.0: ${passedCount}/${results.length}`);
  console.log('============================================================\n');

  if (!targetSlug) {
    fs.writeFileSync(EVALUATION_JSON_PATH, JSON.stringify({ timestamp: new Date().toISOString(), overallScore: avg, allPassed: passedCount === results.length, pages: results }, null, 2));
    let md = `# ZERB Strict Chrome Critic Report (v2.0)\n\n**Date**: ${new Date().toUTCString()}  \n**Average**: **${avg} / 10.00**\n\n| Route | Score | Rating Band | Desktop & Mobile Issues |\n|---|---|---|---|\n`;
    for (const r of results) {
      const issues = Object.values(r.pillars).flatMap(pl => pl.score < pl.max ? pl.notes : []);
      md += `| \`${r.path}\` | **${r.totalScore.toFixed(2)}** | ${r.grade} | ${issues.length ? issues.join('; ') : 'Clean Pass'} |\n`;
    }
    fs.writeFileSync(CRITIC_REPORT_MD_PATH, md, 'utf-8');
  }

  process.exit(passedCount === results.length ? 0 : 1);
}

run().catch(e => { console.error(e); process.exit(1); });
