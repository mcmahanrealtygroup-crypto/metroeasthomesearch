/* Buying Buddy helper for the prerendered Metro East Home Search site.
   The pages are prerendered React (TanStack Start) and hydrate in the browser, and the
   router swaps pages without a reload. This script (re)places the Buying Buddy widgets
   after hydration and after client-side navigation, and serves the two Buying Buddy
   foundation pages (/listing-results, /listing-details) inside the site layout.
   It sends no data anywhere and does not touch the lead forms. */
(function () {
  "use strict";
  if (window.__MEH_BB_MOUNT__) return;
  window.__MEH_BB_MOUNT__ = true;

  var ACID = "Qw40ZeUb"; /* Buying Buddy activation key (ACID) */

  /* MARIS filter values: confirm in the Buying Buddy dashboard (Widgets > Widget Wizard)
     and replace any __BB_...__ placeholder before publishing. */
  var CITY_FILTERS = {
    "/ofallon-il-real-estate": { city: "O'Fallon", filter: "city:O'fallon+state:IL+home_type:house+listing_status:active,coming-soon+mls_id:mo294" },
    "/mascoutah-il-real-estate": { city: "Mascoutah", filter: "city:Mascoutah+state:IL+home_type:house+listing_status:active,coming-soon+mls_id:mo294" },
    "/belleville-il-real-estate": { city: "Belleville", filter: "city:Belleville+state:IL+home_type:house+listing_status:active,coming-soon+mls_id:mo294" },
    "/edwardsville-il-real-estate": { city: "Edwardsville", filter: "city:Edwardsville+state:IL+home_type:house+listing_status:active,coming-soon+mls_id:mo294" },
    "/collinsville-il-real-estate": { city: "Collinsville", filter: "city:Collinsville+state:IL+home_type:house+listing_status:active,coming-soon+mls_id:mo294" }
  };

  function path() {
    var p = location.pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "");
    return p === "" ? "/" : p;
  }

  function ensureLoader() {
    if (window.__MBB_INSTALLED__) return;
    window.__MBB_INSTALLED__ = true;
    window.MBB = window.MBB || { seo: "false", data: { acid: ACID } };
    var s = document.createElement("script");
    s.src = "https://d2w6u17ngtanmy.cloudfront.net/scripts/my-buying-buddy.5.0.js.gz";
    s.id = "buyingbuddy-library-js";
    (document.head || document.documentElement).appendChild(s);
  }

  function widget(type, filter) {
    var w = document.createElement("bb-widget");
    w.setAttribute("data-type", type);
    if (filter) w.setAttribute("data-filter", filter);
    return w;
  }

  function html(str) {
    var t = document.createElement("template");
    t.innerHTML = str.trim();
    return t.content.firstElementChild;
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#x27;"); }

  /* /listings: swap the MARIS Matrix iframe for the full Buying Buddy search + map/results widget. */
  function mountListings() {
    var mount = document.getElementById("idx-search-mount");
    if (!mount) return;
    if (mount.querySelector('bb-widget[data-type="ListingResults"]')) return;
    var frame = mount.querySelector('iframe[src*="mlsmatrix.com"]');
    var box = frame ? frame.parentElement : null;
    if (!box) {
      box = mount.querySelector("[data-bb-listings-box]");
      if (!box) return;
    }
    box.setAttribute("data-bb-listings-box", "true");
    box.className = "w-full";
    box.innerHTML = "";
    /* No city filter: visitors can search any town in MARIS, including Missouri. */
    box.appendChild(widget("ListingResults", "mapheight:820px"));
    mount.className = mount.className.replace(/\boverflow-hidden\b/, "overflow-clip");
    var phoneTip = mount.querySelector("p.sm\\:hidden");
    if (phoneTip && /Tools/.test(phoneTip.textContent)) {
      phoneTip.textContent = "On a phone: use the search bar and Filters at the top, and switch between the map and the list.";
    }
    if (!mount.querySelector("[data-bb-fallback]")) {
      var fb = html('<p data-bb-fallback="true" class="px-1 pt-3 text-xs text-foreground/70">Search not loading? <a class="font-semibold text-accent-ink underline" href="#request-listings">Ask Pat for a custom list of homes</a> or call or text <a class="font-semibold text-accent-ink" href="tel:+16183347523">(618) 334-7523</a>.</p>');
      mount.appendChild(fb);
    }
    var tip = document.querySelector("p span");
    var tips = document.querySelectorAll("p span");
    for (var i = 0; i < tips.length; i++) {
      if (/Move or zoom the map slightly/.test(tips[i].textContent)) {
        tips[i].textContent = "Search any town in the MARIS MLS area, including Missouri, or move the map to the area you want.";
      }
    }
  }

  /* Town pages: standalone results + map widget filtered to that Illinois town, Residential, Active. */
  function mountCity() {
    var cfg = CITY_FILTERS[path()];
    if (!cfg) return;
    if (document.querySelector("[data-bb-city-section]")) return;
    var main = document.querySelector("main");
    if (!main) return;
    var anchor = null;
    var eyebrows = main.querySelectorAll("div.eyebrow");
    for (var i = 0; i < eyebrows.length; i++) {
      if (/\blistings$/.test(eyebrows[i].textContent.trim())) { anchor = eyebrows[i].closest("section"); break; }
    }
    var name = esc(cfg.city);
    var sec = html(
      '<section data-bb-city-section="true" aria-labelledby="bb-city-homes-heading" class="border-b border-border bg-background py-16">' +
        '<div class="container-tight">' +
          '<div class="eyebrow">' + name + ' homes for sale</div>' +
          '<h2 id="bb-city-homes-heading" class="mt-2 font-display text-3xl md:text-4xl">' + name + ', IL Residential Homes for Sale</h2>' +
          '<p class="mt-3 max-w-2xl text-foreground/70">Active residential listings in ' + name + ', Illinois, from the MARIS MLS, including homes listed by every brokerage.</p>' +
          '<div class="mt-8 overflow-clip rounded-md border border-border bg-card p-2 shadow-sm md:p-3">' +
            '<div class="flex items-center justify-between border-b border-border bg-secondary/40 px-4 py-2.5">' +
              '<span class="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">MLS Home Search</span>' +
              '<span class="hidden text-xs text-foreground/60 sm:inline">Live search powered by MARIS</span>' +
            '</div>' +
            '<div data-bb-city-box="true" class="mt-2 w-full"></div>' +
          '</div>' +
          '<p class="mt-4 text-sm text-foreground/70">Want to search other towns? <a class="font-semibold text-accent-ink underline" href="/listings">Open the full home search</a>.</p>' +
        '</div>' +
      '</section>');
    sec.querySelector("[data-bb-city-box]").appendChild(widget("ListingResults", cfg.filter + "+mapheight:760px"));
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor);
    else main.appendChild(sec);
  }

  /* Foundation pages. The app router has no route for these paths, so after hydration it
     shows its "Page not found" view. Rebuild the page body inside the site layout. */
  var FOUNDATION = {
    "/listing-results": { title: "Search Results", type: "ListingResults", full: true },
    "/listing-details": { title: "Property Details", type: "SearchDetails", full: false }
  };

  function mountFoundation() {
    var cfg = FOUNDATION[path()];
    if (!cfg) return;
    var main = document.querySelector("main");
    if (!main) return;
    if (main.querySelector('[data-bb-foundation] bb-widget[data-type="' + cfg.type + '"]')) return;
    var inner = cfg.full
      ? '<div class="w-full px-4 sm:px-6 lg:px-8" data-bb-foundation-box="true"></div>'
      : '<div class="container-tight" data-bb-foundation-box="true"></div>';
    var wrap = html(
      '<div data-bb-foundation="true" class="bg-background py-10 md:py-14">' +
        '<div class="' + (cfg.full ? "w-full px-4 sm:px-6 lg:px-8" : "container-tight") + '">' +
          '<h1 class="mb-6 font-display text-3xl md:text-4xl">' + cfg.title + '</h1>' +
        '</div>' + inner +
        '<div class="container-tight mt-6"><p class="text-sm text-foreground/70"><a class="font-semibold text-accent-ink underline" href="/listings">Back to the full home search</a></p></div>' +
      '</div>');
    wrap.querySelector("[data-bb-foundation-box]").appendChild(widget(cfg.type));
    main.innerHTML = "";
    main.appendChild(wrap);
    if (!/Search Results|Property Details/.test(document.title)) document.title = cfg.title + " | McMahan Realty Group";
  }

  /* MLS disclaimer in the footer (recommended by Buying Buddy). */
  function mountDisclaimer() {
    var footer = document.querySelector("footer");
    if (!footer || footer.querySelector('bb-widget[data-type="Disclaimer"]')) return;
    var d = document.createElement("div");
    d.setAttribute("data-bb-disclaimer", "true");
    d.className = "container-tight pb-8";
    d.appendChild(widget("Disclaimer"));
    footer.appendChild(d);
  }

  var pending = false;
  function apply() {
    pending = false;
    try {
      ensureLoader();
      mountListings();
      mountCity();
      mountFoundation();
      mountDisclaimer();
    } catch (e) { if (window.console) console.warn("Buying Buddy mount:", e); }
  }
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(apply, 50);
  }

  function start() {
    apply();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener("popstate", schedule);
    var ps = history.pushState, rs = history.replaceState;
    history.pushState = function () { var r = ps.apply(this, arguments); schedule(); return r; };
    history.replaceState = function () { var r = rs.apply(this, arguments); schedule(); return r; };
    /* Safety passes while the app finishes hydrating and loading route chunks. */
    [300, 1000, 2500, 5000].forEach(function (t) { setTimeout(apply, t); });
  }

  /* Wait until React has hydrated (window.$_TSR is deleted once hydration and streaming finish)
     so the widgets are added to the hydrated page instead of the server HTML. */
  var waited = 0;
  function whenHydrated() {
    var appLoaded = !!document.querySelector('script[src="/assets/index-BMpmjMZW.js"]');
    var done = !appLoaded || !window.$_TSR || window.$_TSR.hydrated;
    if (done || waited >= 8000) start();
    else { waited += 100; setTimeout(whenHydrated, 100); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", whenHydrated);
  else whenHydrated();
})();
