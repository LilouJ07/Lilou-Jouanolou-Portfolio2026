// ---------- Menu du téléphone ----------
const burger = document.querySelector(".burger");
const menu = document.querySelector("#menu");
const basculer = (ouvert) => {
  menu.classList.toggle("ouvert", ouvert);
  burger.setAttribute("aria-expanded", ouvert);
  document.body.classList.toggle("menu-ouvert", ouvert);
};
burger.addEventListener("click", () => basculer(!menu.classList.contains("ouvert")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) basculer(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") basculer(false); });

// ---------- Accueil : titre PORTFOLIO découpé en lettres (pour l'animation) ----------
const motHero = document.querySelector(".titre-hero .mot");
if (motHero) {
  const t = motHero.textContent.trim();
  motHero.innerHTML = [...t].map((l, i) => `<span class="lettre" style="--i:${i}" aria-hidden="true">${l}</span>`).join("") + `<span class="cache">${t}</span>`;
}
document.querySelectorAll(".repete span").forEach((s, i) => s.style.setProperty("--i", i % 3));

// ---------- Accueil : les 3 volets ----------
const points = [...document.querySelectorAll(".points button")];
const choisir = (b) => points.forEach((p) => {
  const actif = p === b;
  p.setAttribute("aria-selected", actif);
  document.getElementById(p.getAttribute("aria-controls")).hidden = !actif;
});
points.forEach((b, i) => {
  b.addEventListener("click", () => choisir(b));
  b.addEventListener("keydown", (e) => {
    const n = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
    if (n) { e.preventDefault(); const c = points[(i + n + points.length) % points.length]; choisir(c); c.focus(); }
  });
});

// ---------- Page projets : filtres ----------
const filtres = document.querySelectorAll(".filtres button");
filtres.forEach((b) => b.addEventListener("click", () => {
  filtres.forEach((x) => x.setAttribute("aria-pressed", x === b));
  const f = b.dataset.filtre;
  document.querySelectorAll(".grille-projets li").forEach((li) => {
    li.hidden = f !== "tout" && !li.dataset.cat.split(" ").includes(f);
  });
}));

// ---------- Visionneuse (images et vidéos) ----------
const d = document.createElement("dialog");
d.className = "visionneuse";
d.innerHTML = '<div class="contenu"></div><button class="avant" type="button" aria-label="Image précédente">‹</button><button class="apres" type="button" aria-label="Image suivante">›</button><button class="fermer" type="button" aria-label="Fermer">×</button>';
document.body.append(d);
let liste = [], n = 0;
const montrer = (i) => {
  n = (i + liste.length) % liste.length;
  const m = liste[n], zone = d.querySelector(".contenu");
  zone.innerHTML = "";
  const el = document.createElement(m.type === "video" ? "video" : "img");
  el.src = m.src;
  if (m.type === "video") { Object.assign(el, { controls: true, autoplay: true, playsInline: true, poster: m.poster || "" }); el.setAttribute("aria-label", m.alt); }
  else el.alt = m.alt;
  zone.append(el);
  d.querySelectorAll(".avant, .apres").forEach((b) => (b.hidden = liste.length < 2));
};
const ouvrir = (l, i) => { liste = l; montrer(i); d.showModal(); };
d.querySelector(".avant").addEventListener("click", () => montrer(n - 1));
d.querySelector(".apres").addEventListener("click", () => montrer(n + 1));
d.querySelector(".fermer").addEventListener("click", () => d.close());
d.addEventListener("click", (e) => { if (e.target === d || e.target.classList.contains("contenu")) d.close(); });
d.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") montrer(n - 1); if (e.key === "ArrowRight") montrer(n + 1); });
d.addEventListener("close", () => { d.querySelector(".contenu").innerHTML = ""; });

// images des projets et mur de dessins
const images = [...document.querySelectorAll(".grille-media img, .mosaique img")];
const imgListe = images.map((img) => ({ type: "img", src: img.src, alt: img.alt }));
images.forEach((img, i) => (img.closest("button") || img).addEventListener("click", () => ouvrir(imgListe, i)));

// ---------- Page projet : les vignettes changent l'image de fond (ou ouvrent la vidéo) ----------
const fond = document.querySelector(".hp-fond");
document.querySelectorAll(".vignettes button").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.type === "video") { ouvrir([{ type: "video", src: b.dataset.src, poster: b.dataset.poster, alt: b.dataset.alt }], 0); return; }
  fond.style.opacity = 0;
  setTimeout(() => { fond.src = b.dataset.src; fond.onload = () => (fond.style.opacity = 1); }, 250);
  document.querySelectorAll(".vignettes button").forEach((x) => { if (x.dataset.type !== "video") x.setAttribute("aria-pressed", x === b); });
}));

// ---------- Contact : le formulaire prépare un email ----------
// Un site sans serveur ne peut pas envoyer d'email tout seul : on ouvre
// la messagerie du visiteur avec le message déjà rempli.
const formulaire = document.querySelector("#formulaire");
if (formulaire) formulaire.addEventListener("submit", (e) => {
  e.preventDefault();
  const statut = document.querySelector("#statut");
  let premierVide = null;
  formulaire.querySelectorAll("input, textarea").forEach((c) => {
    const ok = c.checkValidity() && c.value.trim() !== "";
    c.setAttribute("aria-invalid", !ok);
    if (!ok && !premierVide) premierVide = c;
  });
  if (premierVide) { statut.textContent = "Remplissez tous les champs avec une adresse email valide."; premierVide.focus(); return; }
  const v = (id) => formulaire.querySelector("#" + id).value.trim();
  const sujet = `Message de ${v("prenom")} ${v("nom")} depuis le portfolio`;
  const corps = `${v("message")}\n\n${v("prenom")} ${v("nom")}\n${v("email")}`;
  location.href = `mailto:lilou.jouanolou@gmail.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
  statut.textContent = "Votre messagerie s’ouvre avec le message prêt à envoyer.";
});

// ---------- Animations au défilement ----------
if (matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("anim");
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
  }), { rootMargin: "0px 0px -10% 0px" });
  // les traits bleus (hors héro) se dessinent quand on arrive dessus
  document.querySelectorAll(".trait:not(.hero .trait)").forEach((t) => { t.classList.add("a-dessiner"); obs.observe(t); });
  document.querySelectorAll(".courbe").forEach((c) => { c.querySelectorAll("path").forEach((p) => p.setAttribute("pathLength", 1)); obs.observe(c); });
  document.querySelectorAll(".outils h2, .titre-page, .competences h2, .plus-texte h2, .vedette h2, .legal h2").forEach((t) => { t.classList.add("devoile"); obs.observe(t); });
  document.querySelectorAll(".onglet").forEach((o) => obs.observe(o));
  [".panneau > *", ".invitation > *", ".grille-projets li", ".formulaire > *", ".contact-intro > *", ".coordonnees p", ".actu", ".plus-texte", ".vedette > *", ".grille-media li", ".competences h2", ".competences li", ".mosaique li", ".legal article", ".colonnes > *"].forEach((sel) =>
    document.querySelectorAll(sel).forEach((el, i) => { el.classList.add("montre"); el.style.setProperty("--d", i % 6); obs.observe(el); }));
}
