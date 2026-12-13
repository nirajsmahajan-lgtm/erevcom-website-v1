const fs = require('fs');
const path = require('path');

const storiesDataPath = path.join(__dirname, '..', 'data', 'stories.json');
const stories = JSON.parse(fs.readFileSync(storiesDataPath, 'utf8'));

// Helper to escape HTML characters
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Generate preview cards HTML for our-work.html
 */
function generatePreviewCardsMarkup() {
  const cardsHtml = stories.map(story => {
    const altText = story.card_image_alt || "Artisan at work";
    return `
          <a href="our-work/${story.slug}/" class="story-preview-card" aria-label="${escapeHtml(story.headline)}">
            <div class="story-preview-media">
              <img src="${story.card_image}" 
                   alt="${escapeHtml(altText)}" 
                   class="story-preview-img" 
                   loading="lazy" 
                   width="600" 
                   height="338">
            </div>
            <div class="story-preview-body">
              <span class="story-preview-tag">${escapeHtml(story.tag)}</span>
              <h3 class="story-preview-headline">${escapeHtml(story.headline)}</h3>
              <p class="story-preview-teaser">${escapeHtml(story.teaser)}</p>
              <div class="story-preview-link">
                <span>Read the story</span>
                <span class="story-preview-arrow" aria-hidden="true">&rarr;</span>
              </div>
            </div>
          </a>`;
  }).join('\n');

  return `
    <!-- ====================================================================
         SECTION: Some of our work (Client Stories Preview Grid)
         ==================================================================== -->
    <section class="section-some-work screen-section" id="client-stories">
      <div class="container">
        
        <div class="some-work-header">
          <h2 class="section-headline">Some of our work</h2>
          <p class="some-work-intro">Real makers. Real brands. Here is how they got there.</p>
        </div>

        <div class="some-work-grid">
${cardsHtml}
        </div>

      </div>
    </section>`;
}

/**
 * Render single story page template
 * @param {Object} story 
 * @param {number} depth Depth of page relative to root (1 for our-work/name.html, 2 for our-work/name/index.html)
 */
function renderStoryPage(story, depth) {
  const rel = depth === 2 ? '../../' : '../';

  const heroBadge = story.is_draft 
    ? `<span class="story-hero-tag story-hero-tag-draft">${escapeHtml(story.tag)} &bull; DRAFT</span>` 
    : `<span class="story-hero-tag">${escapeHtml(story.tag)}</span>`;

  const heroAlt = story.hero_image_alt || "Artisan at work";

  let mainSectionsHtml = '';

  if (story.is_custom_narrative && story.narrative) {
    // Custom narrative layout with vertical timeline for sections 1 to 4
    const n = story.narrative;
    mainSectionsHtml = `
    <!-- ====================================================================
         SECTIONS 1–4: Ordered Journey & Vertical Timeline
         ==================================================================== -->
    <section class="story-timeline-section" id="story-journey">
      <div class="container">
        <div class="text-center">
          <h2 class="story-section-headline">The journey from five shops to a brand</h2>
        </div>

        <div class="story-timeline">

          <!-- 1. How it started -->
          <article class="story-timeline-step" id="step-started">
            <div class="story-timeline-marker" aria-hidden="true">1</div>
            <div class="story-timeline-card">
              <span class="story-timeline-tag">${escapeHtml(n.started.step_label || "Started")}</span>
              <h2 class="story-timeline-title">${escapeHtml(n.started.title)}</h2>
              <p class="story-timeline-text">${escapeHtml(n.started.text)}</p>
            </div>
          </article>

          <!-- 2. How it grew -->
          <article class="story-timeline-step" id="step-grew">
            <div class="story-timeline-marker" aria-hidden="true">2</div>
            <div class="story-timeline-card">
              <span class="story-timeline-tag">${escapeHtml(n.grew.step_label || "Grew")}</span>
              <h2 class="story-timeline-title">${escapeHtml(n.grew.title)}</h2>
              <p class="story-timeline-text">${escapeHtml(n.grew.text)}</p>
            </div>
          </article>

          <!-- 3. Where they got stuck -->
          <article class="story-timeline-step" id="step-stuck">
            <div class="story-timeline-marker" aria-hidden="true">3</div>
            <div class="story-timeline-card">
              <span class="story-timeline-tag">${escapeHtml(n.stuck.step_label || "Got stuck")}</span>
              <h2 class="story-timeline-title">${escapeHtml(n.stuck.title)}</h2>
              <p class="story-timeline-text">${escapeHtml(n.stuck.intro)}</p>
              <ul class="story-timeline-list">
                ${n.stuck.points.map(p => `
                <li class="story-timeline-list-item">
                  <span class="story-timeline-dot" aria-hidden="true"></span>
                  <span>${escapeHtml(p)}</span>
                </li>`).join('')}
              </ul>
            </div>
          </article>

          <!-- 4. What we did -->
          <article class="story-timeline-step" id="step-what-we-did">
            <div class="story-timeline-marker" aria-hidden="true">4</div>
            <div class="story-timeline-card">
              <span class="story-timeline-tag">${escapeHtml(n.what_we_did.step_label || "Launched a brand")}</span>
              <h2 class="story-timeline-title">${escapeHtml(n.what_we_did.title)}</h2>
              <p class="story-timeline-text">${escapeHtml(n.what_we_did.text)}</p>
            </div>
          </article>

        </div>
      </div>
    </section>

    <!-- ====================================================================
         SECTION 5: What they own now
         ==================================================================== -->
    <section class="story-section-own" id="story-own">
      <div class="container">
        <h2 class="story-section-headline story-own-title">What they own now</h2>
        <div class="story-results-pending">
          <p class="results-pending-line">${escapeHtml(story.own.text || "A brand with their own name, built on a business that already worked. Results will be shared soon.")}</p>
        </div>
      </div>
    </section>

    <!-- ====================================================================
         SECTION 6: In their own words
         ==================================================================== -->
    <section class="story-section-quote" id="story-quote">
      <div class="container">
        <h2 class="story-section-headline">In their own words</h2>
        <div class="story-quote-card">
          <span class="story-quote-badge">${escapeHtml(story.quote.status || "Client conversation")}</span>
          <h3 class="story-quote-title">Recorded conversation with the owner</h3>
          <p class="story-quote-note">${escapeHtml(story.quote.note || "To be added")}</p>
        </div>
      </div>
    </section>`;
  } else {
    // Standard template sections
    const todaySentencesHtml = story.today.sentences.map(s => `<p class="story-today-desc">${escapeHtml(s)}</p>`).join('\n              ');

    const stuckPointsHtml = story.stuck.map((stuck, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      return `
            <div class="story-stuck-card">
              <div class="story-stuck-number" aria-hidden="true">${num}</div>
              <h3 class="story-stuck-title">${escapeHtml(stuck.title)}</h3>
              <p class="story-stuck-desc">${escapeHtml(stuck.desc)}</p>
            </div>`;
    }).join('\n');

    const builtBlocksHtml = story.built.map(b => {
      return `
            <div class="story-built-card">
              <div class="story-built-header">
                <span class="story-built-badge" aria-hidden="true">&check;</span>
                <h3 class="story-built-title">${escapeHtml(b.title)}</h3>
              </div>
              <p class="story-built-desc">${escapeHtml(b.desc)}</p>
            </div>`;
    }).join('\n');

    let ownSectionHtml = '';
    if (story.own.is_pending) {
      ownSectionHtml = `
          <div class="story-results-pending">
            <p class="results-pending-line">${escapeHtml(story.own.pending_text || "Results will be shared soon.")}</p>
          </div>`;
    } else {
      const itemsHtml = story.own.items.map(item => {
        return `
            <div class="story-own-card">
              <span class="story-own-check" aria-hidden="true">&check;</span>
              <p class="story-own-text">${escapeHtml(item)}</p>
            </div>`;
      }).join('\n');
      ownSectionHtml = `
          <div class="story-own-grid">
${itemsHtml}
          </div>`;
    }

    mainSectionsHtml = `
    <!-- ====================================================================
         SECTION 2: How most businesses in this industry sell today
         ==================================================================== -->
    <section class="story-section-today" id="story-today">
      <div class="container">
        <div class="story-today-split">
          <div class="story-today-text">
            <h2 class="story-section-headline">How most businesses in this industry sell today</h2>
            ${todaySentencesHtml}
          </div>
          <div class="story-today-media">
            <img src="${rel}${story.today_image}" 
                 alt="Artisan at work" 
                 class="story-today-img" 
                 loading="lazy" 
                 width="800" 
                 height="600">
          </div>
        </div>
      </div>
    </section>

    <!-- ====================================================================
         SECTION 3: Where they got stuck
         ==================================================================== -->
    <section class="story-section-stuck" id="story-stuck">
      <div class="container">
        <div class="text-center">
          <h2 class="story-section-headline">Where they got stuck</h2>
        </div>

        <div class="story-stuck-grid">
${stuckPointsHtml}
        </div>
      </div>
    </section>

    <!-- ====================================================================
         SECTION 4: What we built
         ==================================================================== -->
    <section class="story-section-built" id="story-built">
      <div class="container">
        <div class="text-center">
          <h2 class="story-section-headline">What we built</h2>
        </div>

        <div class="story-built-grid">
${builtBlocksHtml}
        </div>
      </div>
    </section>

    <!-- ====================================================================
         SECTION 5: What they own now
         ==================================================================== -->
    <section class="story-section-own" id="story-own">
      <div class="container">
        <h2 class="story-section-headline story-own-title">What they own now</h2>
${ownSectionHtml}
      </div>
    </section>

    <!-- ====================================================================
         SECTION 6: In their own words
         ==================================================================== -->
    <section class="story-section-quote" id="story-quote">
      <div class="container">
        <h2 class="story-section-headline">In their own words</h2>
        <div class="story-quote-card">
          <span class="story-quote-badge">${escapeHtml(story.quote.status)}</span>
          <h3 class="story-quote-title">Recorded conversation with the maker</h3>
          <p class="story-quote-note">${escapeHtml(story.quote.note)}</p>
        </div>
      </div>
    </section>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(story.headline)} | eRevCom</title>
  <meta name="description" content="${escapeHtml(story.teaser)}">
  
  <!-- Favicons -->
  <link rel="icon" type="image/svg+xml" href="${rel}assets/logo/favicon.svg?v=2">
  <link rel="icon" type="image/png" sizes="32x32" href="${rel}assets/logo/favicon-32.png?v=2">
  <link rel="apple-touch-icon" href="${rel}assets/logo/apple-touch-icon.png?v=2">

  <!-- Stylesheets -->
  <link rel="stylesheet" href="${rel}css/styles.css">
  <link rel="stylesheet" href="${rel}css/variables.css">
  <link rel="stylesheet" href="${rel}css/base.css">
  <link rel="stylesheet" href="${rel}css/nav.css">
  <link rel="stylesheet" href="${rel}css/sections.css">
  <link rel="stylesheet" href="${rel}css/stories.css">
  <link rel="stylesheet" href="${rel}css/footer.css">
  <link rel="stylesheet" href="${rel}css/utilities.css">
</head>
<body class="page-story-detail">

  <!-- ======================================================================
       Site Header & Navigation (Shared standard)
       ====================================================================== -->
  <header class="site-header" id="site-header">
    <div class="nav-container">
      
      <!-- 1. Left: Brand Logo -->
      <div class="nav-brand">
        <a href="${rel}index.html" class="nav-logo-link" aria-label="eRevCom Homepage">
          <img src="${rel}assets/logo-yellow.png?v=2" alt="eRevCom" class="nav-logo-img">
        </a>
      </div>

      <!-- 2. Center: Navigation Links -->
      <nav class="nav-desktop-menu" aria-label="Main Navigation">
        <ul class="nav-link-list">
          <li class="nav-item"><a href="${rel}our-work.html" class="nav-link is-active" aria-current="page">Our Work</a></li>
          <li class="nav-item"><a href="${rel}how-we-work.html" class="nav-link">How We Work</a></li>
          <li class="nav-item"><a href="${rel}about.html" class="nav-link">About</a></li>
          <li class="nav-item"><a href="${rel}faq.html" class="nav-link">FAQ</a></li>
          <li class="nav-item"><a href="${rel}contact.html" class="nav-link">Contact Us</a></li>
        </ul>
      </nav>

      <!-- 3. Right: Yellow WhatsApp Button & Mobile Toggle -->
      <div class="nav-actions">
        <a href="https://wa.me/91XXXXXXXXXX?text=Hi%20eRevCom" 
           class="btn-whatsapp-nav" 
           target="_blank" 
           rel="noopener noreferrer" 
           aria-label="WhatsApp us">
          <svg class="icon-wa" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4-.1-.5s-.7-1.7-.9-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.8 5.1.8.3 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.6.2-1.7-.1-.2-.3-.3-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.4 5L2 22l5.2-1.4c1.4.8 3.1 1.3 4.8 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.8.9-3.1-.2-.3c-.9-1.4-1.4-3-1.4-4.7 0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.7-8.5 8.7z"/>
          </svg>
          <span>WhatsApp us</span>
          <span class="arrow-icon">&nearr;</span>
        </a>

        <!-- Hamburger Button for Mobile -->
        <button class="nav-toggle-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-nav-drawer">
          <span class="hamburger-line line-1"></span>
          <span class="hamburger-line line-2"></span>
          <span class="hamburger-line line-3"></span>
        </button>
      </div>

    </div>
  </header>

  <!-- Mobile Backdrop Overlay -->
  <div class="mobile-nav-backdrop" id="mobile-nav-backdrop"></div>

  <!-- Mobile Collapsed Navigation Drawer -->
  <aside class="mobile-nav-drawer" id="mobile-nav-drawer" aria-label="Mobile Navigation Menu">
    <div class="mobile-drawer-header">
      <img src="${rel}assets/logo-yellow.png?v=2" alt="eRevCom" class="mobile-drawer-logo">
      <button class="mobile-drawer-close" aria-label="Close navigation menu">&times;</button>
    </div>

    <nav class="mobile-nav-links">
      <a href="${rel}our-work.html" class="mobile-nav-link is-active" aria-current="page"><span>Our Work</span><span class="nav-arrow">&rarr;</span></a>
      <a href="${rel}how-we-work.html" class="mobile-nav-link"><span>How We Work</span><span class="nav-arrow">&rarr;</span></a>
      <a href="${rel}about.html" class="mobile-nav-link"><span>About</span><span class="nav-arrow">&rarr;</span></a>
      <a href="${rel}faq.html" class="mobile-nav-link"><span>FAQ</span><span class="nav-arrow">&rarr;</span></a>
      <a href="${rel}contact.html" class="mobile-nav-link"><span>Contact Us</span><span class="nav-arrow">&rarr;</span></a>
    </nav>

    <div class="mobile-drawer-cta">
      <a href="https://wa.me/91XXXXXXXXXX?text=Hi%20eRevCom" 
         class="btn-whatsapp-mobile-drawer" 
         target="_blank" 
         rel="noopener noreferrer">
        <svg class="icon-wa" viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;" aria-hidden="true">
          <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4-.1-.5s-.7-1.7-.9-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.8 5.1.8.3 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.6.2-1.7-.1-.2-.3-.3-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.4 5L2 22l5.2-1.4c1.4.8 3.1 1.3 4.8 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.8.9-3.1-.2-.3c-.9-1.4-1.4-3-1.4-4.7 0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.7-8.5 8.7z"/>
        </svg>
        <span>WhatsApp us</span>
        <span>&nearr;</span>
      </a>
    </div>
  </aside>

  <!-- Sticky WhatsApp Button on Mobile -->
  <a href="https://wa.me/91XXXXXXXXXX?text=Hi%20eRevCom" 
     class="btn-sticky-mobile-whatsapp" 
     target="_blank" 
     rel="noopener noreferrer" 
     aria-label="WhatsApp us">
    <svg class="icon-wa" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4-.1-.5s-.7-1.7-.9-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.8 5.1.8.3 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.6.2-1.7-.1-.2-.3-.3-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.4 5L2 22l5.2-1.4c1.4.8 3.1 1.3 4.8 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.8.9-3.1-.2-.3c-.9-1.4-1.4-3-1.4-4.7 0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.7-8.5 8.7z"/>
    </svg>
    <span>WhatsApp us</span>
  </a>

  <!-- Top Breadcrumb Bar -->
  <div class="story-nav-bar">
    <div class="container">
      <a href="${rel}our-work.html" class="story-back-link">&larr; Back to our work</a>
    </div>
  </div>

  <main id="main-content">

    <!-- ====================================================================
         SECTION 1: Hero (One-line headline, industry tag, photo)
         ==================================================================== -->
    <section class="story-detail-hero" id="story-hero">
      <div class="container">
        <div class="story-hero-header">
          ${heroBadge}
          <h1 class="story-hero-title">${escapeHtml(story.headline)}</h1>
        </div>

        <div class="story-hero-media-wrap">
          <img src="${rel}${story.hero_image}" 
               alt="${escapeHtml(heroAlt)}" 
               class="story-hero-img" 
               width="1600" 
               height="900">
        </div>
      </div>
    </section>

    ${mainSectionsHtml}

    <!-- ====================================================================
         SECTION 7: Call to action
         ==================================================================== -->
    <section class="story-section-cta" id="story-cta">
      <div class="container">
        <div class="story-cta-content">
          <h2 class="story-cta-title">${escapeHtml(story.cta.headline)}</h2>
          <p class="story-cta-desc">Tell us what you make. We'll tell you honestly if and how we can help.</p>
          <div class="story-cta-actions">
            <a href="https://wa.me/91XXXXXXXXXX?text=Hi%20eRevCom" 
               class="btn btn-primary" 
               target="_blank" 
               rel="noopener noreferrer" 
               aria-label="WhatsApp us">
              <svg class="icon-wa" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4-.1-.5s-.7-1.7-.9-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.8 5.1.8.3 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.6.2-1.7-.1-.2-.3-.3-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.4 5L2 22l5.2-1.4c1.4.8 3.1 1.3 4.8 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.8.9-3.1-.2-.3c-.9-1.4-1.4-3-1.4-4.7 0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.7-8.5 8.7z"/>
              </svg>
              <span>WhatsApp us</span>
              <span>&nearr;</span>
            </a>
            <a href="${rel}our-work.html" class="story-cta-back">&larr; Back to our work</a>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- ======================================================================
       Site Footer (Shared standard across all pages)
       ====================================================================== -->
  <footer class="site-footer" id="site-footer">
    <div class="container footer-container">
      
      <div class="footer-top-row">
        <!-- 1. Left Brand Info -->
        <div class="footer-brand-col">
          <a href="${rel}index.html" class="footer-logo-link" aria-label="eRevCom Homepage">
            <img src="${rel}assets/logo-yellow.png?v=2" alt="eRevCom" class="footer-logo-img">
          </a>
          <p class="footer-tagline">Helping Indian makers sell directly under their own brand.</p>
        </div>

        <!-- 2. Middle Navigation Links -->
        <nav class="footer-nav-col" aria-label="Footer Navigation">
          <ul class="footer-nav-list">
            <li><a href="${rel}our-work.html" class="footer-link">Our Work</a></li>
            <li><a href="${rel}how-we-work.html" class="footer-link">How We Work</a></li>
            <li><a href="${rel}about.html" class="footer-link">About</a></li>
            <li><a href="${rel}faq.html" class="footer-link">FAQ</a></li>
            <li><a href="${rel}contact.html" class="footer-link">Contact Us</a></li>
          </ul>
        </nav>

        <!-- 3. Right Direct Contact Action -->
        <div class="footer-contact-col">
          <a href="https://wa.me/91XXXXXXXXXX?text=Hi%20eRevCom" 
             class="btn-whatsapp-footer" 
             target="_blank" 
             rel="noopener noreferrer" 
             aria-label="WhatsApp us">
            <svg class="icon-wa" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4-.1-.5s-.7-1.7-.9-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.8 5.1.8.3 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 2.1-.9 2.4-1.7.3-.8.3-1.6.2-1.7-.1-.2-.3-.3-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.4 5L2 22l5.2-1.4c1.4.8 3.1 1.3 4.8 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.8.9-3.1-.2-.3c-.9-1.4-1.4-3-1.4-4.7 0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.7-8.5 8.7z"/>
            </svg>
            <span>WhatsApp us</span>
            <span>&nearr;</span>
          </a>
        </div>
      </div>

      <!-- Bottom Row: Copyright & Legal -->
      <div class="footer-bottom-row">
        <p class="footer-copy">&copy; 2026 eRevCom. All rights reserved.</p>
      </div>

    </div>
  </footer>

  <script src="${rel}js/main.js" defer></script>
</body>
</html>`;
}

// Generate files
function buildAll() {
  const rootDir = path.join(__dirname, '..');
  const ourWorkDir = path.join(rootDir, 'our-work');
  if (!fs.existsSync(ourWorkDir)) {
    fs.mkdirSync(ourWorkDir, { recursive: true });
  }

  stories.forEach(story => {
    // 1. Folder structure: our-work/<slug>/index.html
    const storyDir = path.join(ourWorkDir, story.slug);
    if (!fs.existsSync(storyDir)) {
      fs.mkdirSync(storyDir, { recursive: true });
    }
    const htmlDepth2 = renderStoryPage(story, 2);
    fs.writeFileSync(path.join(storyDir, 'index.html'), htmlDepth2, 'utf8');
    console.log(`Generated: our-work/${story.slug}/index.html`);

    // 2. Flat structure: our-work/<slug>.html (for direct server file resolution)
    const htmlDepth1 = renderStoryPage(story, 1);
    fs.writeFileSync(path.join(ourWorkDir, `${story.slug}.html`), htmlDepth1, 'utf8');
    console.log(`Generated: our-work/${story.slug}.html`);
  });

  // Output preview cards block
  const previewMarkup = generatePreviewCardsMarkup();
  fs.writeFileSync(path.join(rootDir, 'scratch', 'client_stories_preview_markup.html'), previewMarkup, 'utf8');
  console.log('Generated preview cards markup in scratch/client_stories_preview_markup.html');
}

buildAll();
