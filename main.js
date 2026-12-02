(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var hasIO = "IntersectionObserver" in window;

  // Hauteur d'écran : mesurée une fois, recalculée seulement si la largeur change (rotation)
  var largeur = innerWidth;
  addEventListener("resize", function () {
    if (innerWidth === largeur) return;
    largeur = innerWidth;
    root.style.setProperty("--vh", innerHeight / 100 + "px");
  });

  // Apparition des blocs
  var blocs = $$(".reveal");
  if (hasIO) {
    var voir = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("is-in"); voir.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    blocs.forEach(function (b) { voir.observe(b); });
  } else {
    blocs.forEach(function (b) { b.classList.add("is-in"); });
  }

  // Vidéo du premier écran : ordinateur seulement, après le chargement, jamais si les animations sont réduites
  var film = $(".hero__video");
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (film && !calme && matchMedia("(min-width: 768px)").matches) {
    var lancer = function () {
      film.addEventListener("playing", function () { film.classList.add("is-on"); }, { once: true });
      film.src = film.dataset.src;
      var p = film.play(); if (p && p.catch) p.catch(function () {});
    };
    if (doc.readyState === "complete") lancer(); else addEventListener("load", lancer);
  }

  // Savoir-faire : la photo change quand un nouveau bloc arrive au milieu de l'écran
  var pancartes = $$(".metiers__media img");
  if (hasIO && pancartes.length) {
    var milieu = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = +e.target.dataset.metier;
        pancartes.forEach(function (img, i) { img.classList.toggle("is-on", i === n); });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    $$(".metier").forEach(function (m) { milieu.observe(m); });
  }

  // Avant / après
  var slider = $(".slider");
  if (slider) {
    var range = $(".slider__range", slider);
    var avant = $(".slider__avant", slider), apres = $(".slider__apres", slider);
    var alts = {
      ferme: ["le corps de ferme à l’abandon", "le corps de ferme rénové, façade en pierre rejointoyée et toiture en ardoise"],
      ouverture: ["le mur en pierre plein", "la grande ouverture vitrée créée dans le mur, avec son linteau"],
      grange: ["la grange avant travaux", "la grange transformée en pièce à vivre"],
      dalle: ["le sol en terre battue", "la dalle béton terminée"]
    };
    var poser = function () { slider.style.setProperty("--pos", range.value + "%"); };
    var touche = false;
    range.addEventListener("input", function () { touche = true; poser(); });
    // à l'arrivée du bloc, le curseur fait un aller-retour pour montrer qu'il se déplace
    if (hasIO && !calme) {
      var invite = new IntersectionObserver(function (entrees) {
        if (!entrees[0].isIntersecting) return;
        invite.disconnect();
        var debut = null, duree = 1700;
        var pas = function (t) {
          if (touche) return;
          if (debut === null) debut = t;
          var k = Math.min(1, (t - debut) / duree);
          range.value = 50 - 26 * Math.sin(k * Math.PI) * (1 - 0.35 * k);
          poser();
          if (k < 1) requestAnimationFrame(pas);
        };
        setTimeout(function () { requestAnimationFrame(pas); }, 500);
      }, { threshold: 0.6 });
      invite.observe(slider);
    }
    var source = function (img, pair, etat) {
      var base = "img/ba-" + pair + "-" + etat;
      img.srcset = base + "-900.webp 900w, " + base + "-1600.webp 1600w";
      img.src = base + "-1600.webp";
    };
    $$(".ba__tabs button").forEach(function (b) {
      b.addEventListener("click", function () {
        var pair = b.dataset.pair;
        $$(".ba__tabs button").forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
        source(avant, pair, "avant"); source(apres, pair, "apres");
        avant.alt = "Avant : " + alts[pair][0]; apres.alt = "Après : " + alts[pair][1];
        range.setAttribute("aria-label", "Comparer avant et après : " + b.dataset.label);
        range.value = 50; poser();
      });
    });
  }

  // Réalisations : tout afficher
  var tout = $("#voir-tout"), appareil = $("#appareil");
  if (tout) tout.addEventListener("click", function () {
    appareil.classList.add("is-tout");
    var premiere = $(".pierre--plus-mobile .pierre__btn, .pierre--plus .pierre__btn", appareil);
    tout.remove();
    if (premiere) premiere.focus({ preventScroll: true });
  });

  // Visionneuse
  var vis = $("#visionneuse");
  if (vis && vis.showModal) {
    var visImg = $("img", vis), visTxt = $("p", vis);
    $$(".pierre__btn").forEach(function (b) {
      b.addEventListener("click", function () {
        visImg.src = b.dataset.full;
        visImg.alt = $("img", b).alt;
        visTxt.textContent = $("figcaption", b.parentNode).textContent;
        vis.showModal();
      });
    });
    $(".visionneuse__fermer", vis).addEventListener("click", function () { vis.close(); });
    vis.addEventListener("click", function (e) { if (e.target === vis) vis.close(); });
  }

  // Frise : chaque étape s'allume à son arrivée
  var pas = $$(".frise__pas");
  if (hasIO) {
    var frise = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("is-in"); frise.unobserve(e.target); }
      });
    }, { threshold: 0.3 });
    pas.forEach(function (p) { frise.observe(p); });
  } else {
    pas.forEach(function (p) { p.classList.add("is-in"); });
  }

  // Barre mobile : seulement quand les boutons du premier écran ne sont plus visibles
  var barre = $("#barre"), cta = $("#hero-cta");
  if (hasIO && barre && cta) {
    new IntersectionObserver(function (entrees) {
      var e = entrees[0];
      barre.classList.toggle("is-on", !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(cta);
  }

  // Formulaire de démonstration : vérifie, confirme, n'envoie rien
  var form = $("#form");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var premier = null;
    $$("input, textarea", form).forEach(function (c) {
      var err = c.getAttribute("aria-describedby") && doc.getElementById(c.getAttribute("aria-describedby"));
      if (!err) return;
      var ok = c.checkValidity();
      c.setAttribute("aria-invalid", !ok);
      err.hidden = ok;
      if (!ok && !premier) premier = c;
    });
    if (premier) { premier.focus(); return; }
    var merci = $("#form-ok");
    merci.hidden = false;
    merci.focus();
  });
})();
