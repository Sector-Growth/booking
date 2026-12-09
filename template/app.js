/*
 * Sector Growth · Booking Platform
 *
 * Shared JavaScript for all booking pages. Reads a per-page BOOKING_CONFIG
 * object (inlined by the build script) and delegates card clicks to the
 * appropriate provider (Google Calendar or HubSpot).
 *
 * Both providers open our own modal overlay. Google Calendar: the modal frames
 * the appointment page, loaded on first open. HubSpot: the modal holds the
 * HubSpot embed, which its script mounts on page load.
 *
 * Also wires page-wide ambient hover effects — each card and the email panel
 * trigger a "mood" shift on the background layers.
 */

/* ===== Provider registry ===== */

var providers = {
  google: {
    /**
     * Open the modal and load the appointment page into its frame the first
     * time, so the page doesn't fetch every calendar before anyone asks.
     */
    delegate: function (booking) {
      var modal = document.getElementById('modal-' + booking.duration);
      var frame = modal && modal.querySelector('iframe[data-src]');
      if (!frame) {
        window.open(booking.url, '_blank', 'noopener,noreferrer');
        return;
      }
      if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
      openModal(modal.id);
    },
  },

  hubspot: {
    /**
     * Open the modal overlay for this HubSpot booking.
     */
    delegate: function (booking) {
      openModal('modal-' + booking.duration);
    },
  },
};

/* ===== Modal logic ===== */

function openModal(id) {
  var modal = document.getElementById(id);
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeModal(id) {
  var modal = document.getElementById(id);
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
}

function closeAllModals() {
  document.querySelectorAll('.modal[aria-hidden="false"]').forEach(function (modal) {
    modal.setAttribute('aria-hidden', 'true');
  });
  document.body.classList.remove('modal-open');
}

function wireModals() {
  // Close on backdrop click
  document.querySelectorAll('.modal__backdrop').forEach(function (backdrop) {
    backdrop.addEventListener('click', function () {
      closeModal(backdrop.closest('.modal').id);
    });
  });

  // Close on close button
  document.querySelectorAll('.modal__close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      closeModal(btn.closest('.modal').id);
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllModals();
  });
}

/* ===== Card click delegation ===== */

function wireCardDelegation(bookings) {
  document.querySelectorAll('[data-booking-id]').forEach(function (card) {
    card.addEventListener('click', function () {
      var id = card.dataset.bookingId;
      var booking = bookings.find(function (b) { return b.duration === id; });
      if (!booking) return;
      var provider = providers[booking.provider];
      if (provider) {
        provider.delegate(booking);
      } else {
        window.open(booking.url, '_blank', 'noopener,noreferrer');
      }
    });
  });
}

/* ===== Hover ambience ===== */

function wireHoverAmbience() {
  var body = document.body;
  document.querySelectorAll('[data-hover-class]').forEach(function (el) {
    var cls = el.dataset.hoverClass;
    var activate = function () { body.classList.add(cls); };
    var deactivate = function () { body.classList.remove(cls); };
    el.addEventListener('mouseenter', activate);
    el.addEventListener('mouseleave', deactivate);
    el.addEventListener('focusin', activate);
    el.addEventListener('focusout', deactivate);
  });
}

/* ===== Sector Agents band: the rosette opens when it comes into view ===== */

function wireRosetteReveal() {
  var band = document.querySelector('.next');
  if (!band || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Fold it only while it is still below the screen, so nobody watches it close; already on screen, it stays open.
  if (band.getBoundingClientRect().top < window.innerHeight) return;
  band.classList.add('is-waiting');
  var io = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    io.disconnect();
    requestAnimationFrame(function () { band.classList.remove('is-waiting'); });
  }, { threshold: 0.4 });
  io.observe(band);
}

/* ===== Touch screens: the bottom of the page lights the close ===== */

// A phone has no hover, so reaching the bottom of the page (the whole footer on screen) does what pointing at the band
// does on a desktop: the rosette blooms out and the band and footer light up. Scrolling back up a little turns it off.
function wireBottomLight() {
  if (!window.matchMedia || !window.matchMedia('(hover: none)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  var band = document.querySelector('.next');
  var closing = document.querySelector('.closing');
  var footer = document.querySelector('.site-footer');
  if (!band || !closing || !footer) return;
  var io = new IntersectionObserver(function (entries) {
    var ratio = entries[entries.length - 1].intersectionRatio;
    if (ratio >= 0.95) {
      band.classList.add('is-lit');
      closing.classList.add('is-lit');
    } else if (ratio < 0.2) {
      band.classList.remove('is-lit');
      closing.classList.remove('is-lit');
    }
  }, { threshold: [0, 0.2, 0.95, 1] });
  io.observe(footer);
}

/* ===== Init ===== */

// The rosette's fold runs as soon as the page is parsed (this script is deferred), before the booking scripts load.
wireRosetteReveal();
wireBottomLight();

window.addEventListener('load', function () {
  var config = window.BOOKING_CONFIG || {};
  var bookings = config.bookings || [];
  wireCardDelegation(bookings);
  wireModals();
  wireHoverAmbience();
});
