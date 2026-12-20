const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
const email = copyButton?.dataset.email;

// Mobile navigation
function closeMenu() {
  if (!nav || !menuButton) return;
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}

menuButton?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

// Signature portrait popover (hover, keyboard focus, click/tap toggle, outside dismiss, Escape, viewport bounds)
const identityStage = document.querySelector('#identity-stage');
const portraitTrigger = identityStage?.querySelector('.portrait-trigger');
const identityPopover = identityStage?.querySelector('#identity-popover');
let suppressNextFocusExpand = false;
let openedByHover = false;
let hoverCloseTimer = 0;

function positionIdentityPopover() {
  if (!identityStage || !portraitTrigger || !identityPopover) return;

  const stageRect = identityStage.getBoundingClientRect();
  const triggerRect = portraitTrigger.getBoundingClientRect();
  const popoverRect = identityPopover.getBoundingClientRect();
  const margin = 12;

  // Center popover horizontally over the portrait trigger relative to identityStage
  const triggerCenter = triggerRect.left - stageRect.left + triggerRect.width / 2;
  identityPopover.style.setProperty('--popover-left', `${triggerCenter}px`);
  identityPopover.style.setProperty('--popover-shift', '0px');

  // Clamp horizontally to viewport boundaries
  const expectedLeft = triggerRect.left + triggerRect.width / 2 - popoverRect.width / 2;
  const expectedRight = expectedLeft + popoverRect.width;
  let shiftX = 0;
  if (expectedLeft < margin) {
    shiftX = margin - expectedLeft;
  } else if (expectedRight > window.innerWidth - margin) {
    shiftX = window.innerWidth - margin - expectedRight;
  }
  identityPopover.style.setProperty('--popover-shift', `${Math.round(shiftX)}px`);

  // Flip below portrait if there is insufficient room above
  const spaceAbove = triggerRect.top;
  const neededAbove = popoverRect.height + 20;
  identityPopover.dataset.placement = spaceAbove < neededAbove ? 'below' : 'above';
}

function setPortraitExpanded(expanded) {
  if (!identityStage || !portraitTrigger) return;
  if (expanded) {
    positionIdentityPopover();
  } else {
    openedByHover = false;
  }
  identityStage.classList.toggle('is-expanded', expanded);
  portraitTrigger.setAttribute('aria-expanded', String(expanded));
  identityPopover?.setAttribute('aria-hidden', String(!expanded));
}

identityStage?.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'touch') return;
  window.clearTimeout(hoverCloseTimer);
  if (!identityStage.classList.contains('is-expanded')) {
    openedByHover = true;
    setPortraitExpanded(true);
  }
});

identityStage?.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'touch') return;
  window.clearTimeout(hoverCloseTimer);
  hoverCloseTimer = window.setTimeout(() => {
    if (!identityStage.contains(document.activeElement)) {
      setPortraitExpanded(false);
    }
  }, 90);
});

portraitTrigger?.addEventListener('pointerdown', () => {
  // Prevent focusin from racing ahead of the click toggle on mouse or touch
  suppressNextFocusExpand = true;
});

portraitTrigger?.addEventListener('click', (event) => {
  event.stopPropagation();
  suppressNextFocusExpand = false;
  if (openedByHover) {
    openedByHover = false;
    setPortraitExpanded(true);
    return;
  }
  const next = !identityStage.classList.contains('is-expanded');
  setPortraitExpanded(next);
});

identityStage?.addEventListener('focusin', () => {
  if (suppressNextFocusExpand) {
    suppressNextFocusExpand = false;
    return;
  }
  openedByHover = false;
  setPortraitExpanded(true);
});

identityStage?.addEventListener('focusout', () => {
  requestAnimationFrame(() => {
    if (!identityStage.contains(document.activeElement)) {
      setPortraitExpanded(false);
    }
  });
});

window.addEventListener('resize', () => {
  if (identityStage?.classList.contains('is-expanded')) {
    positionIdentityPopover();
  }
}, { passive: true });

document.addEventListener('click', (event) => {
  if (!identityStage || !identityStage.classList.contains('is-expanded')) return;
  if (event.target instanceof Node && !identityStage.contains(event.target)) {
    setPortraitExpanded(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (nav?.classList.contains('open')) {
    closeMenu();
    menuButton?.focus();
  }
  if (identityStage?.classList.contains('is-expanded')) {
    suppressNextFocusExpand = true;
    setPortraitExpanded(false);
    portraitTrigger?.focus();
  }
});

// Copy email address with button morph
const defaultCopyLabel = copyButton?.textContent?.trim() || 'Copy email address';
let copyResetTimer = 0;

copyButton?.addEventListener('click', async () => {
  if (!email || !copyStatus) return;
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
    } else {
      const field = document.createElement('textarea');
      field.value = email;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      if (!copied) throw new Error('Clipboard copy unavailable');
    }
    copyStatus.textContent = 'Email address copied: ' + email;
    window.clearTimeout(copyResetTimer);
    copyButton.textContent = 'Copied ✓';
    copyButton.classList.add('is-copied');
    copyResetTimer = window.setTimeout(() => {
      copyButton.textContent = defaultCopyLabel;
      copyButton.classList.remove('is-copied');
    }, 1800);
  } catch {
    window.clearTimeout(copyResetTimer);
    copyButton.textContent = defaultCopyLabel;
    copyButton.classList.remove('is-copied');
    copyStatus.textContent = 'Copy was unavailable. Use the Send an email link instead.';
  }
});

// Project Peek (floating image preview for Archive and featured live-demo links)
const projectPeek = document.querySelector('#project-peek');
const projectPeekImg = projectPeek?.querySelector('img');
const peekTriggers = Array.from(document.querySelectorAll('[data-preview-src]'));
let peekOpenTimer = 0;
let peekCloseTimer = 0;
let activePeekTrigger = null;

function positionProjectPeek(trigger) {
  if (!projectPeek || !trigger) return;
  const anchorEl = trigger.closest('.archive-row') || trigger;
  const rect = anchorEl.getBoundingClientRect();
  const triggerRect = trigger.getBoundingClientRect();
  const peekW = projectPeek.offsetWidth || 320;
  const peekH = projectPeek.offsetHeight || 200;
  const margin = 16;

  // Prefer placing to the right of the name column on wide screens, or cleanly above/below the anchor
  let left = triggerRect.right + 18;
  let top = triggerRect.top - 12;

  if (trigger.closest('.archive-row')) {
    left = triggerRect.left;
    top = rect.top - peekH - 12;
    if (top < 84) {
      top = rect.bottom + 12;
    }
  } else {
    if (left + peekW > window.innerWidth - margin) {
      left = triggerRect.left;
      top = triggerRect.top - peekH - 12;
    }
    if (top < 84) {
      top = triggerRect.bottom + 12;
    }
  }

  left = Math.max(margin, Math.min(left, window.innerWidth - peekW - margin));
  top = Math.max(84, Math.min(top, window.innerHeight - peekH - margin));

  projectPeek.style.left = `${Math.round(left)}px`;
  projectPeek.style.top = `${Math.round(top)}px`;
}

function showProjectPeek(trigger) {
  if (!projectPeek || !projectPeekImg || !trigger) return;
  const src = trigger.dataset.previewSrc;
  if (!src) return;
  activePeekTrigger = trigger;
  if (projectPeekImg.getAttribute('src') !== src) {
    projectPeekImg.setAttribute('src', src);
  }
  projectPeekImg.setAttribute('alt', trigger.dataset.previewAlt || '');
  positionProjectPeek(trigger);
  projectPeek.classList.add('is-visible');
  projectPeek.setAttribute('aria-hidden', 'false');
}

projectPeekImg?.addEventListener('load', () => {
  if (projectPeek?.classList.contains('is-visible') && activePeekTrigger) {
    positionProjectPeek(activePeekTrigger);
  }
});

function hideProjectPeek() {
  window.clearTimeout(peekOpenTimer);
  window.clearTimeout(peekCloseTimer);
  activePeekTrigger = null;
  if (!projectPeek) return;
  projectPeek.classList.remove('is-visible');
  projectPeek.setAttribute('aria-hidden', 'true');
}

peekTriggers.forEach((trigger) => {
  trigger.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    window.clearTimeout(peekCloseTimer);
    window.clearTimeout(peekOpenTimer);
    peekOpenTimer = window.setTimeout(() => showProjectPeek(trigger), 350);
  });

  trigger.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    window.clearTimeout(peekOpenTimer);
    peekCloseTimer = window.setTimeout(() => {
      if (activePeekTrigger === trigger && document.activeElement !== trigger) {
        hideProjectPeek();
      }
    }, 110);
  });

  trigger.addEventListener('focus', () => {
    window.clearTimeout(peekCloseTimer);
    window.clearTimeout(peekOpenTimer);
    showProjectPeek(trigger);
  });

  trigger.addEventListener('blur', () => {
    window.clearTimeout(peekOpenTimer);
    hideProjectPeek();
  });
});

// Shared Editorial Popover (Glossary terms + Footnotes)
const editorialPopover = document.querySelector('#editorial-popover');
const editorialTitle = document.querySelector('#editorial-popover-title');
const editorialBody = document.querySelector('#editorial-popover-body');
const editorialTriggers = Array.from(document.querySelectorAll('.glossary-term, .footnote-trigger'));
let editorialOpenTimer = 0;
let editorialCloseTimer = 0;
let activeEditorialTrigger = null;
let suppressEditorialFocus = false;
let openedEditorialByHover = false;

function positionEditorialPopover(trigger) {
  if (!editorialPopover || !trigger) return;
  const rect = trigger.getBoundingClientRect();
  const popW = editorialPopover.offsetWidth || 300;
  const popH = editorialPopover.offsetHeight || 90;
  const margin = 12;

  let left = rect.left + rect.width / 2 - popW / 2;
  left = Math.max(margin, Math.min(left, window.innerWidth - popW - margin));

  let top = rect.top - popH - 10;
  if (top < 84) {
    top = rect.bottom + 10;
  }
  top = Math.max(84, Math.min(top, window.innerHeight - popH - margin));

  editorialPopover.style.left = `${Math.round(left)}px`;
  editorialPopover.style.top = `${Math.round(top)}px`;
}

function showEditorialPopover(trigger) {
  if (!editorialPopover || !editorialTitle || !editorialBody || !trigger) return;
  if (activeEditorialTrigger && activeEditorialTrigger !== trigger) {
    activeEditorialTrigger.setAttribute('aria-expanded', 'false');
  }
  activeEditorialTrigger = trigger;
  editorialTitle.textContent = trigger.dataset.term || '';
  editorialBody.textContent = trigger.dataset.definition || '';
  trigger.setAttribute('aria-expanded', 'true');
  editorialPopover.classList.add('is-visible');
  editorialPopover.setAttribute('aria-hidden', 'false');
  positionEditorialPopover(trigger);
}

function hideEditorialPopover(restoreFocus = false) {
  window.clearTimeout(editorialOpenTimer);
  window.clearTimeout(editorialCloseTimer);
  const prev = activeEditorialTrigger;
  if (prev) {
    prev.setAttribute('aria-expanded', 'false');
  }
  activeEditorialTrigger = null;
  openedEditorialByHover = false;
  if (editorialPopover) {
    editorialPopover.classList.remove('is-visible');
    editorialPopover.setAttribute('aria-hidden', 'true');
  }
  if (restoreFocus && prev) {
    if (document.activeElement !== prev) {
      suppressEditorialFocus = true;
      prev.focus();
    }
  }
}

editorialTriggers.forEach((trigger) => {
  trigger.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    window.clearTimeout(editorialCloseTimer);
    window.clearTimeout(editorialOpenTimer);
    editorialOpenTimer = window.setTimeout(() => {
      openedEditorialByHover = true;
      showEditorialPopover(trigger);
    }, 350);
  });

  trigger.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    window.clearTimeout(editorialOpenTimer);
    editorialCloseTimer = window.setTimeout(() => {
      if (activeEditorialTrigger === trigger && !trigger.matches(':focus')) {
        hideEditorialPopover(false);
      }
    }, 120);
  });

  trigger.addEventListener('pointerdown', () => {
    suppressEditorialFocus = true;
  });

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    suppressEditorialFocus = false;
    window.clearTimeout(editorialOpenTimer);
    window.clearTimeout(editorialCloseTimer);
    if (activeEditorialTrigger === trigger && editorialPopover?.classList.contains('is-visible')) {
      if (openedEditorialByHover) {
        openedEditorialByHover = false;
        return;
      }
      hideEditorialPopover(false);
    } else {
      openedEditorialByHover = false;
      showEditorialPopover(trigger);
    }
  });

  trigger.addEventListener('focus', () => {
    if (suppressEditorialFocus) {
      suppressEditorialFocus = false;
      return;
    }
    openedEditorialByHover = false;
    window.clearTimeout(editorialCloseTimer);
    window.clearTimeout(editorialOpenTimer);
    showEditorialPopover(trigger);
  });

  trigger.addEventListener('blur', () => {
    requestAnimationFrame(() => {
      if (
        activeEditorialTrigger === trigger &&
        !editorialPopover?.contains(document.activeElement) &&
        document.activeElement !== trigger
      ) {
        hideEditorialPopover(false);
      }
    });
  });
});

editorialPopover?.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'touch') return;
  window.clearTimeout(editorialCloseTimer);
});

editorialPopover?.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'touch') return;
  editorialCloseTimer = window.setTimeout(() => hideEditorialPopover(false), 120);
});

document.addEventListener('click', (event) => {
  if (activeEditorialTrigger && event.target instanceof Node) {
    if (!editorialPopover?.contains(event.target) && !activeEditorialTrigger.contains(event.target)) {
      hideEditorialPopover(false);
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (projectPeek?.classList.contains('is-visible')) {
    hideProjectPeek();
  }
  if (editorialPopover?.classList.contains('is-visible')) {
    hideEditorialPopover(true);
  }
});

window.addEventListener('scroll', () => {
  if (projectPeek?.classList.contains('is-visible')) {
    hideProjectPeek();
  }
  if (editorialPopover?.classList.contains('is-visible') && activeEditorialTrigger) {
    positionEditorialPopover(activeEditorialTrigger);
  }
}, { passive: true });

window.addEventListener('resize', () => {
  if (projectPeek?.classList.contains('is-visible') && activePeekTrigger) {
    positionProjectPeek(activePeekTrigger);
  }
  if (editorialPopover?.classList.contains('is-visible') && activeEditorialTrigger) {
    positionEditorialPopover(activeEditorialTrigger);
  }
}, { passive: true });

// Active section indication in top navigation
const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-nav-section]'));
const observedSections = navLinks
  .map((link) => document.getElementById(link.dataset.navSection || ''))
  .filter(Boolean);

if ('IntersectionObserver' in window && observedSections.length > 0) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.navSection === id);
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

  observedSections.forEach((section) => sectionObserver.observe(section));
}

// Footer year
const yearEl = document.querySelector('#year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
