import { Capacitor, registerPlugin } from "@capacitor/core";

const FirebaseMessaging = registerPlugin("FirebaseMessaging");
const APP_VERSION = typeof __APP_VERSION__ === "undefined" ? "0.1.0" : __APP_VERSION__;
const FALLBACK_TAXONOMY = {
  domains: ["Actuariat", "Assurance et risques", "Banque et finance", "Mathématiques", "Statistiques", "Data et intelligence artificielle", "Informatique", "Économie", "Comptabilité et audit", "Marketing et commerce", "Logistique", "Ressources humaines", "Santé", "Droit", "Agriculture", "Génie civil", "Communication", "Enseignement", "Autre"],
  levels: ["Baccalauréat", "BTS / DUT", "Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "Doctorat", "Diplôme d’ingénieur", "Autre", "À vérifier"],
  cities: ["Abidjan", "Bouaké", "Yamoussoukro", "San-Pédro", "Korhogo", "Daloa", "Man", "Gagnoa", "Abengourou", "Grand-Bassam", "À distance", "Partout en Côte d’Ivoire", "International", "À vérifier"],
  types: ["Emploi", "Stage", "Bourse", "Concours"]
};
let taxonomy = FALLBACK_TAXONOMY;

const demoOpportunities = [
  { id: "demo-01", type: "Stage", title: "Stagiaire en études actuarielles", company: "Cabinet d’assurance · exemple", initials: "CA", mark: "violet", place: "Plateau, Abidjan", cities: ["Abidjan"], domains: ["Actuariat", "Assurance et risques"], mode: "Sur site", deadline: "Exemple · 18 déc.", deadlineSoon: true, posted: 6, description: "Exemple de mission pour découvrir les études de risques, les provisions et les analyses statistiques au sein d’une équipe assurance.", level: "Licence 2", requiredLevel: "Licence 2", track: "Actuariat · assurance", terms: ["actuariat", "statistiques", "mathématiques", "assurance"], score: 96 },
  { id: "demo-02", type: "Bourse", title: "Bourse d’études en sciences quantitatives", company: "Programme universitaire · exemple", initials: "PU", mark: "teal", place: "Abidjan · hybride", cities: ["Abidjan"], domains: ["Mathématiques", "Statistiques", "Data et intelligence artificielle"], mode: "Études", deadline: "Exemple · 12 janv.", posted: 3, description: "Exemple de bourse pour soutenir un parcours en mathématiques, statistiques ou sciences de la donnée. Les critères d’éligibilité seraient à confirmer auprès de la source.", level: "Licence 2", track: "Mathématiques · études", terms: ["mathématiques", "statistiques", "données", "bourse"], score: 93 },
  { id: "demo-03", type: "Emploi", title: "Analyste junior · risques et statistiques", company: "Institution financière · exemple", initials: "IF", mark: "blue", place: "Cocody, Abidjan", cities: ["Abidjan"], domains: ["Assurance et risques", "Statistiques", "Banque et finance"], mode: "Sur site", deadline: "Exemple · 8 janv.", posted: 2, description: "Exemple de poste junior autour de l’analyse du risque, du suivi d’indicateurs et de la préparation de rapports quantitatifs.", level: "Licence 2", requiredLevel: "Licence 2", track: "Risques · données", terms: ["statistiques", "probabilités", "risque", "mathématiques", "données"], score: 89 },
  { id: "demo-04", type: "Stage", title: "Stage d’analyse de données", company: "Entreprise locale · exemple", initials: "EL", mark: "peach", place: "Marcory, Abidjan", cities: ["Abidjan"], domains: ["Data et intelligence artificielle", "Statistiques", "Mathématiques"], mode: "Sur site", deadline: "Exemple · 22 déc.", posted: 1, description: "Exemple de stage pour structurer des données, produire des tableaux de bord et répondre à des questions métier avec des méthodes quantitatives.", level: "Licence 2", requiredLevel: "Licence 2", track: "Données · statistiques", terms: ["données", "statistiques", "mathématiques", "analyse"], score: 86 },
  { id: "demo-05", type: "Concours", title: "Concours de mathématiques appliquées", company: "Institution publique · exemple", initials: "IP", mark: "pink", place: "Abidjan", cities: ["Abidjan"], domains: ["Mathématiques", "Statistiques"], mode: "Présentiel", deadline: "Exemple · 30 janv.", posted: 10, description: "Exemple d’appel à candidatures pour un concours étudiant mettant à l’honneur le raisonnement mathématique et les applications statistiques.", level: "Licence 2", track: "Mathématiques", terms: ["mathématiques", "statistiques", "concours"], score: 82 },
  { id: "demo-06", type: "Emploi", title: "Assistant·e chargé·e d’études statistiques", company: "Bureau d’études · exemple", initials: "BE", mark: "sand", place: "Treichville, Abidjan", cities: ["Abidjan"], domains: ["Statistiques", "Mathématiques"], mode: "Hybride", deadline: "Exemple · 15 janv.", posted: 8, description: "Exemple de poste d’appui à des études statistiques : préparation de données, calculs, synthèse des résultats et production de rapports.", level: "Licence 2", requiredLevel: "Licence 2", track: "Statistiques · études", terms: ["statistiques", "mathématiques", "études", "données"], score: 79 }
];

const employerDirectory = [
  { name: "Sagemcom", area: "Technologie · télécommunications", description: "Site carrières officiel. Les offres et leur disponibilité sont à vérifier directement sur le portail.", url: "https://careers.sagemcom.com/" },
  { name: "Orange", area: "Télécommunications · numérique", description: "Portail officiel de recrutement du groupe Orange. Consulte les postes et les filtres géographiques proposés.", url: "https://orange.jobs/" },
  { name: "Fonction publique de Côte d’Ivoire", area: "Recrutement public · concours", description: "Portail officiel des concours et informations de recrutement du secteur public.", url: "https://www.fonctionpublique.gouv.ci/index.php/front-page/navigator/accueil?fp=inscription_concours" },
  { name: "Jumia", area: "E-commerce · logistique · opérations", description: "Tableau officiel Jumia sur Greenhouse, avec des opportunités présentées pour la Côte d’Ivoire et l’Afrique.", url: "https://group.jumia.com/careers" }
];

const scholarshipCatalog = [
  { name: "Erasmus Mundus — masters conjoints", area: "Programmes de master internationaux", description: "Répertoire officiel des masters conjoints. Les conditions et éventuelles bourses sont propres à chaque programme.", url: "https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters" },
  { name: "Bourses du DAAD", area: "Études et recherche en Allemagne", description: "Base officielle de recherche des bourses du DAAD. Les critères et périodes de candidature dépendent du programme.", url: "https://www.daad.de/en/studying-in-germany/scholarships/" },
  { name: "Mastercard Foundation Scholars Program", area: "Programmes d’études partenaires", description: "Informations officielles sur le programme et ses établissements partenaires. Vérifie les modalités auprès de chaque établissement.", url: "https://mastercardfdn.org/en/what-we-do/our-programs/mastercard-foundation-scholars-program/" }
];

const defaultProfile = { name: "", city: "Abidjan", education: "Mathématiques appliquées", level: "Licence 2", specialty: "Actuariat", skills: ["Mathématiques appliquées", "Probabilités", "Statistiques"], domains: ["Actuariat", "Assurance et risques", "Mathématiques", "Statistiques"], types: ["Emploi", "Stage", "Bourse", "Concours"], minScore: 45 };
const STORAGE_KEY = "mon-radar-profile-v1";
const SAVED_KEY = "mon-radar-saved-v1";
const DATA_CACHE_KEY = "mon-radar-opportunities-v1";
const BANNER_KEY = "mon-radar-banner-hidden-v1";
const PUSH_ENABLED_KEY = "mon-radar-push-enabled-v1";
const PUSH_TOPICS_KEY = "mon-radar-push-topics-v1";
let opportunities = demoOpportunities.map((item) => ({ ...item, isDemo: true }));
let publishedDataAvailable = false;
const cachedFeed = loadJSON(DATA_CACHE_KEY, null);
if (cachedFeed && Array.isArray(cachedFeed.items)) {
  opportunities = cachedFeed.items.map((item) => ({ ...item, isDemo: false }));
  publishedDataAvailable = true;
}
let profile = loadJSON(STORAGE_KEY, defaultProfile);
profile = {
  ...defaultProfile,
  ...profile,
  level: ({ "Licence, 1re année": "Licence 1", "Licence, 2e année": "Licence 2", "Licence, 3e année": "Licence 3", "Master": "Master 1" })[profile.level] || profile.level || defaultProfile.level,
  domains: Array.isArray(profile.domains) ? profile.domains : defaultProfile.domains,
  skills: Array.isArray(profile.skills) ? profile.skills : defaultProfile.skills,
  types: Array.isArray(profile.types) ? profile.types : defaultProfile.types
};
delete profile.radius;
delete profile.interests;
delete profile.alertThreshold;
let savedIds = loadJSON(SAVED_KEY, []);
let selectedFilter = "Tout";
let savedOnly = false;
let toastTimer;
let pendingNotificationId = "";

function loadJSON(key, fallback) {
  try { const parsed = JSON.parse(localStorage.getItem(key)); return parsed ?? structuredClone(fallback); }
  catch { return structuredClone(fallback); }
}
function saveJSON(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function byId(id) { return document.getElementById(id); }
function escapeHTML(value = "") { return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }
function icon(name) { return `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`; }
function initials(name) { const clean = name.trim(); return clean ? clean.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() : "A"; }
function titleName() { return profile.name.trim() ? `${escapeHTML(profile.name.trim().split(/\s+/)[0])},` : "commence ici."; }
function profileLabel() { return profile.name.trim() || "Mon profil"; }
function normalized(value) { return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

function renderTaxonomyControls() {
  const citySelect = byId("profile-city");
  const levelSelect = byId("profile-level");
  citySelect.innerHTML = taxonomy.cities.filter((city) => city !== "À vérifier").map((city) => `<option value="${escapeHTML(city)}">${escapeHTML(city)}</option>`).join("");
  levelSelect.innerHTML = taxonomy.levels.filter((level) => level !== "À vérifier").map((level) => `<option value="${escapeHTML(level)}">${escapeHTML(level)}</option>`).join("");
  byId("domain-options").innerHTML = taxonomy.domains.map((domain) => `<label><input name="domains" value="${escapeHTML(domain)}" type="checkbox" /><span>${escapeHTML(domain)}</span></label>`).join("");
  citySelect.value = taxonomy.cities.includes(profile.city) ? profile.city : "Abidjan";
  levelSelect.value = taxonomy.levels.includes(profile.level) ? profile.level : "Licence 2";
}

function catalogCardTemplate(item) {
  return `<article class="catalog-card"><div class="catalog-card-top"><span class="catalog-mark">${icon("briefcase")}</span><span class="catalog-label">Site officiel</span></div><h3>${escapeHTML(item.name)}</h3><span class="catalog-area">${escapeHTML(item.area)}</span><p>${escapeHTML(item.description)}</p><a class="catalog-link" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">Consulter le site officiel ${icon("arrow")}</a></article>`;
}

function renderCatalogs() {
  byId("employer-list").innerHTML = employerDirectory.map(catalogCardTemplate).join("");
  byId("scholarship-list").innerHTML = scholarshipCatalog.map(catalogCardTemplate).join("");
}

function levelRank(value) {
  const ranks = { "Baccalauréat": 0, "BTS / DUT": 1, "Licence 1": 2, "Licence 2": 3, "Licence 3": 4, "Master 1": 5, "Master 2": 6, "Doctorat": 7, "Diplôme d’ingénieur": 6 };
  return ranks[value] ?? -1;
}

function matchScore(item) {
  if (item.isDemo) return item.score;
  const wantedDomains = new Set((profile.domains || []).map(normalized));
  const offerDomains = (item.domains || []).map(normalized);
  const domainMatches = offerDomains.filter((domain) => wantedDomains.has(domain)).length;
  const profileWords = [...(profile.skills || []), profile.specialty, profile.education].map(normalized).filter((word) => word.length > 3);
  const offerWords = normalized(`${item.title} ${item.track} ${item.description} ${(item.terms || []).join(" ")}`);
  const skillMatches = [...new Set(profileWords.filter((word) => offerWords.includes(word)))].length;
  const currentLevel = levelRank(profile.level);
  const requiredLevel = levelRank(item.requiredLevel);
  let score = 28 + Math.min(domainMatches, 2) * 22 + Math.min(skillMatches, 3) * 5;
  if (currentLevel >= 0 && requiredLevel >= 0) score += currentLevel >= requiredLevel ? 15 : -24;
  else score += 5;
  if (item.locationStatus === "a_confirmer" || !item.cities?.length || item.cities.includes("À vérifier")) score -= 8;
  else if (item.cities?.includes(profile.city) || item.cities?.some((city) => ["À distance", "Partout en Côte d’Ivoire", "International"].includes(city))) score += 8;
  return Math.max(0, Math.min(98, score));
}
function deadlineLabel(item) {
  if (!item.deadline) return item.isDemo ? "Date limite à vérifier" : "Date limite non publiée";
  if (item.isDemo || !/^\d{4}-\d{2}-\d{2}$/.test(item.deadline)) return item.deadline;
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(`${item.deadline}T12:00:00`));
}
function deadlineIsSoon(item) {
  if (item.isDemo || !/^\d{4}-\d{2}-\d{2}$/.test(item.deadline || "")) return Boolean(item.deadlineSoon);
  const days = (new Date(`${item.deadline}T00:00:00`) - new Date(new Date().toDateString())) / 86400000;
  return days >= 0 && days <= 7;
}

function renderProfile() {
  const mark = initials(profile.name || "A");
  const city = profile.city || "Abidjan";
  const radiusLabel = city === "Partout en Côte d’Ivoire" ? "Toute la Côte d’Ivoire" : city;
  byId("greeting-name").textContent = profile.name.trim() ? `${profile.name.trim().split(/\s+/)[0]},` : "commence ici.";
  byId("sidebar-name").textContent = profileLabel();
  byId("sidebar-study").textContent = `${profile.level || "Étudiant·e"} · ${city}`;
  byId("avatar-initials").textContent = mark;
  byId("top-initials").textContent = mark;
  byId("profile-initials").textContent = mark;
  byId("rail-name").textContent = profileLabel();
  byId("rail-study").textContent = `${profile.level || "Étudiant·e"} en ${profile.education || "formation à préciser"}`;
  byId("rail-location").textContent = `${city}${normalized(city).includes("abidjan") ? ", Côte d’Ivoire" : ""}`;
  byId("top-location").textContent = city;
  byId("top-radius").textContent = city === "Partout en Côte d’Ivoire" ? "· toute la zone" : "· ville choisie";
  byId("zone-card-title").textContent = city;
  byId("zone-card-subtitle").textContent = city === "Partout en Côte d’Ivoire" ? "Toutes les villes du pays" : `À ${city} et à distance`;
  const skills = profile.skills.length ? profile.skills : ["Ajoute tes compétences"];
  const criteria = [`<span class="criterion-chip location-chip">${icon("pin")}${escapeHTML(radiusLabel)}</span>`, ...skills.slice(0, 5).map((skill) => `<span class="criterion-chip">${icon("sparkle")}${escapeHTML(skill)}</span>`), ...profile.types.slice(0, 4).map((type) => `<span class="criterion-chip">${escapeHTML(type)}</span>`)].join("");
  byId("criteria-list").innerHTML = criteria;
  const filled = [profile.city, profile.education, profile.level, profile.specialty, profile.skills.length, profile.domains.length].filter(Boolean).length;
  const percentage = Math.min(100, Math.round((filled / 6) * 100));
  byId("completion-percent").textContent = `${percentage}%`;
  byId("completion-ring").style.background = `conic-gradient(#8274eb 0deg ${percentage * 3.6}deg,#ecebf6 ${percentage * 3.6}deg)`;
  byId("completion-label").textContent = percentage >= 100 ? "Profil bien renseigné" : "Peut être précisé";
  byId("saved-count").textContent = String(savedIds.length);
  byId("top-radius").title = radiusLabel;
}

function opportunityMatchesProfile(item) {
  if (item.type === "Bourse" || item.type === "Concours") return true;
  const cities = item.cities || [];
  if (!cities.length || cities.includes("À vérifier")) return true;
  if (profile.city === "Partout en Côte d’Ivoire") return true;
  if (cities.includes(profile.city) || cities.some((city) => ["À distance", "Partout en Côte d’Ivoire", "International"].includes(city))) return true;
  return false;
}

function visibleOpportunities() {
  const query = normalized(byId("search-input").value.trim());
  let list = opportunities.filter((item) => profile.types.includes(item.type) && opportunityMatchesProfile(item) && matchScore(item) >= Number(profile.minScore || 0));
  if (selectedFilter !== "Tout") list = list.filter((item) => item.type === selectedFilter);
  if (savedOnly) list = list.filter((item) => savedIds.includes(item.id));
  if (query) list = list.filter((item) => normalized(`${item.title} ${item.company} ${item.place} ${item.track} ${item.type} ${(item.terms || []).join(" ")} ${(item.domains || []).join(" ")}`).includes(query));
  const sort = byId("sort-select").value;
  if (sort === "deadline") list.sort((a, b) => {
    const getDeadline = (item) => /^\d{4}-\d{2}-\d{2}$/.test(item.deadline || "") ? Date.parse(`${item.deadline}T00:00:00Z`) : item.deadlineSoon ? 0 : Number.MAX_SAFE_INTEGER;
    return getDeadline(a) - getDeadline(b) || (a.posted || 0) - (b.posted || 0);
  });
  else if (sort === "recent") list.sort((a, b) => Date.parse(b.publishedAt || "") - Date.parse(a.publishedAt || "") || (a.posted || 0) - (b.posted || 0));
  else list.sort((a, b) => matchScore(b) - matchScore(a));
  return list;
}

function cardTemplate(item, index) {
  const isSaved = savedIds.includes(item.id);
  const typeClass = item.type === "Emploi" ? "job" : item.type === "Stage" ? "stage" : item.type === "Bourse" ? "scholarship" : "other";
  const deadline = deadlineLabel(item);
  const demoTag = item.isDemo ? '<span class="demo-tag">EXEMPLE</span>' : '<span class="demo-tag live-tag">SOURCE WEB</span>';
  const postedLabel = item.isDemo ? "" : item.publishedAt ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(item.publishedAt)) : "Date de publication inconnue";
  return `<article class="opportunity-card" style="animation-delay:${Math.min(index * 35, 140)}ms">
    <div class="opp-top"><div class="company-mark mark-${item.mark || "violet"}" aria-hidden="true">${escapeHTML(item.initials || (item.source || "R").slice(0, 2).toUpperCase())}</div><div class="opp-main"><div class="opp-tags"><span class="type-tag ${typeClass}">${escapeHTML(item.type)}</span>${demoTag}</div><h3>${escapeHTML(item.title)}</h3><div class="opp-company">${escapeHTML(item.company || item.source || "Source web")}</div></div><button class="save-button ${isSaved ? "saved" : ""}" type="button" data-save="${escapeHTML(item.id)}" aria-label="${isSaved ? "Retirer des favoris" : "Enregistrer en favori"}" aria-pressed="${isSaved}">${icon("bookmark")}</button></div>
    <p class="opp-description">${escapeHTML(item.description)}</p>
    <div class="opp-meta"><span class="meta-item">${icon("pin")}${escapeHTML(item.place || "Lieu à vérifier")}</span><span class="meta-item">${icon("briefcase")}${escapeHTML(item.track || item.type)}</span><span class="meta-item">${icon("clock")}${escapeHTML(item.mode || "À vérifier")}</span></div>
    <div class="opp-bottom"><div class="match-score"><span>${icon("check")}</span>${item.isDemo ? "Correspondance indicative" : "Score calculé sur cet appareil"} · ${matchScore(item)}%</div><div class="opp-actions"><span class="deadline ${deadlineIsSoon(item) ? "soon" : ""}" title="${escapeHTML(postedLabel)}">${escapeHTML(deadline)}</span><button class="detail-button" type="button" data-detail="${escapeHTML(item.id)}">Voir le détail ${icon("arrow")}</button></div></div>
  </article>`;
}

function renderFeed() {
  const list = visibleOpportunities();
  const feed = byId("opportunity-list");
  feed.innerHTML = list.map(cardTemplate).join("");
  byId("empty-state").hidden = list.length > 0;
  feed.hidden = list.length === 0;
  const count = list.length.toString().padStart(2, "0");
  byId("heading-count").textContent = count;
  byId("nav-count").textContent = String(list.length);
  byId("opportunity-total").innerHTML = `${count} <small>pistes</small>`;
  const hasFilter = selectedFilter !== "Tout" || savedOnly || byId("search-input").value.trim() !== "";
  byId("reset-filters").hidden = !hasFilter;
  const isExampleFeed = !publishedDataAvailable && (opportunities.length === 0 || opportunities.every((item) => item.isDemo));
  byId("results-caption").textContent = `${list.length} ${isExampleFeed ? `exemple${list.length > 1 ? "s" : ""}` : `opportunité${list.length > 1 ? "s" : ""}`} à explorer`;
  document.querySelectorAll(".filter-tab").forEach((button) => button.classList.toggle("active", !savedOnly && button.dataset.filter === selectedFilter));
  document.querySelectorAll(".category-side-link").forEach((button) => button.classList.toggle("active", !savedOnly && button.dataset.sideFilter === selectedFilter));
  document.querySelector("[data-filter-saved]").classList.toggle("active", savedOnly);
}

function openProfile() {
  const form = byId("profile-form");
  for (const key of ["name", "city", "education", "level", "specialty", "minScore"]) form.elements[key].value = profile[key] || "";
  form.elements.skills.value = profile.skills.join(", ");
  [...form.querySelectorAll('input[name="domains"]')].forEach((input) => { input.checked = profile.domains.includes(input.value); });
  [...form.querySelectorAll('input[name="types"]')].forEach((input) => { input.checked = profile.types.includes(input.value); });
  byId("profile-dialog").showModal();
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openDetails(id) {
  const item = opportunities.find((entry) => entry.id === id);
  if (!item) return;
  const typeClass = item.type === "Emploi" ? "job" : item.type === "Stage" ? "stage" : item.type === "Bourse" ? "scholarship" : "other";
  const detailNote = item.isDemo
    ? `<div class="detail-demo-note">${icon("sparkle")}<span>Cette offre a été créée pour la démonstration. Elle ne correspond pas à une annonce réelle et aucun lien de candidature n’est disponible.</span></div>`
    : `<div class="detail-demo-note">${icon("sparkle")}<span>Fiche préparée à partir de la source « ${escapeHTML(item.source)} ». Vérifie les critères et la date limite sur le site d’origine avant de candidater.</span></div>`;
  const sourceButton = !item.isDemo && item.link ? `<a class="button-primary source-link-button" href="${escapeHTML(item.link)}" target="_blank" rel="noopener noreferrer">Ouvrir l’annonce ${icon("arrow")}</a>` : "";
  const matchExplanation = item.isDemo
    ? `Exemple fictif rapproché de ta formation en ${escapeHTML((profile.education || "").toLowerCase())} et du domaine ${escapeHTML((item.track || "").toLowerCase())}. Son score est illustratif.`
    : `Score calculé sur cet appareil à partir des domaines, du niveau indiqué et du lieu. ${item.cities?.includes("À vérifier") || !item.cities?.length ? "Le lieu reste à confirmer auprès de la source." : ""}`;
  const summary = item.summaryPoints?.length ? `<h3 class="detail-section-title">En bref</h3><ul class="detail-summary">${item.summaryPoints.slice(0, 3).map((point) => `<li>${escapeHTML(point)}</li>`).join("")}</ul>` : "";
  byId("detail-content").innerHTML = `<div class="detail-head"><div class="company-mark mark-${item.mark || "violet"}" aria-hidden="true">${escapeHTML(item.initials || (item.source || "R").slice(0, 2).toUpperCase())}</div><div class="detail-title-group"><div class="opp-tags"><span class="type-tag ${typeClass}">${escapeHTML(item.type)}</span><span class="demo-tag">${item.isDemo ? "EXEMPLE FICTIF" : "SOURCE WEB"}</span></div><h2 id="detail-title">${escapeHTML(item.title)}</h2><div class="opp-company">${escapeHTML(item.company || item.source || "Source web")}</div></div><button class="dialog-close detail-close" type="button" data-close-dialog aria-label="Fermer">${icon("x")}</button></div><p class="detail-description">${escapeHTML(item.description)}</p>${summary}<div class="detail-facts"><div class="detail-fact"><span>Lieu / format</span><strong>${escapeHTML(item.place || "Lieu à vérifier")} · ${escapeHTML(item.mode || "À vérifier")}</strong></div><div class="detail-fact"><span>Niveau indiqué</span><strong>${escapeHTML(item.level || "À vérifier sur la source")}</strong></div><div class="detail-fact"><span>Domaine</span><strong>${escapeHTML((item.domains || []).join(", ") || item.track || item.type)}</strong></div><div class="detail-fact"><span>Date limite</span><strong>${escapeHTML(item.deadline || (item.isDemo ? "Exemple fictif" : "Non publiée dans le flux"))}</strong></div></div><h3 class="detail-section-title">Pourquoi cette piste apparaît dans ton fil</h3><p class="detail-description" style="margin:0">${matchExplanation}</p>${detailNote}<div class="detail-actions"><button class="button-secondary" type="button" data-close-dialog>Fermer</button>${sourceButton}<button class="button-primary" type="button" data-save="${escapeHTML(item.id)}">${savedIds.includes(item.id) ? "Retirer des favoris" : "Enregistrer en favori"} ${icon("bookmark")}</button></div>`;
  byId("detail-dialog").showModal();
}

function setFilter(filter) { selectedFilter = filter; savedOnly = false; renderFeed(); }

document.querySelectorAll("[data-open-profile]").forEach((button) => button.addEventListener("click", openProfile));
document.addEventListener("click", (event) => {
  const close = event.target.closest("[data-close-dialog]");
  if (close) close.closest("dialog")?.close();
});
document.querySelectorAll(".filter-tab").forEach((button) => button.addEventListener("click", () => setFilter(button.dataset.filter)));
document.querySelectorAll("[data-side-filter]").forEach((button) => button.addEventListener("click", () => setFilter(button.dataset.sideFilter)));
document.querySelector("[data-filter-saved]").addEventListener("click", () => { savedOnly = !savedOnly; selectedFilter = "Tout"; renderFeed(); });
byId("search-input").addEventListener("input", renderFeed);
byId("sort-select").addEventListener("change", renderFeed);
byId("reset-filters").addEventListener("click", () => { selectedFilter = "Tout"; savedOnly = false; byId("search-input").value = ""; renderFeed(); });
byId("empty-reset").addEventListener("click", () => { selectedFilter = "Tout"; savedOnly = false; byId("search-input").value = ""; renderFeed(); });
byId("opportunity-list").addEventListener("click", (event) => {
  const save = event.target.closest("[data-save]");
  const detail = event.target.closest("[data-detail]");
  if (save) {
    const id = save.dataset.save;
    savedIds = savedIds.includes(id) ? savedIds.filter((saved) => saved !== id) : [...savedIds, id];
    saveJSON(SAVED_KEY, savedIds);
    renderProfile();
    renderFeed();
    showToast(savedIds.includes(id) ? "Ajouté à tes favoris" : "Retiré de tes favoris");
  }
  if (detail) openDetails(detail.dataset.detail);
});
document.addEventListener("click", (event) => {
  const save = event.target.closest("#detail-content [data-save]");
  if (!save) return;
  const id = save.dataset.save;
  savedIds = savedIds.includes(id) ? savedIds.filter((saved) => saved !== id) : [...savedIds, id];
  saveJSON(SAVED_KEY, savedIds);
  renderProfile(); renderFeed();
  byId("detail-dialog").close();
  showToast(savedIds.includes(id) ? "Ajouté à tes favoris" : "Retiré de tes favoris");
});
byId("profile-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  if (data.getAll("domains").length === 0) {
    showToast("Choisis au moins un domaine à suivre");
    return;
  }
  profile = {
    name: String(data.get("name") || "").trim(), city: String(data.get("city") || "Abidjan").trim(),
    education: String(data.get("education") || "").trim(), level: String(data.get("level") || ""), specialty: String(data.get("specialty") || "").trim(),
    skills: String(data.get("skills") || "").split(",").map((item) => item.trim()).filter(Boolean),
    domains: data.getAll("domains").map(String),
    types: data.getAll("types").map(String), minScore: Number(data.get("minScore") || 45)
  };
  saveJSON(STORAGE_KEY, profile);
  byId("profile-dialog").close();
  renderProfile(); renderFeed();
  if (localStorage.getItem(PUSH_ENABLED_KEY) === "true") syncPushTopics().catch(() => {});
  showToast("Ton profil a été enregistré sur cet appareil");
});
byId("sources-button").addEventListener("click", () => byId("sources-dialog").showModal());
byId("alert-button").addEventListener("click", () => { byId("info-dialog").showModal(); });
byId("enable-push").addEventListener("click", () => {
  if (localStorage.getItem(PUSH_ENABLED_KEY) === "true") disablePushNotifications();
  else enablePushNotifications();
});
byId("dismiss-banner").addEventListener("click", () => { byId("prototype-banner").remove(); localStorage.setItem(BANNER_KEY, "true"); });
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) { event.preventDefault(); byId("search-input").focus(); }
  if (event.key === "Escape") document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
});

let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => { event.preventDefault(); installPrompt = event; byId("install-app").hidden = false; });
byId("install-app").addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  byId("install-app").hidden = true;
});

function showPublishedStatus(message) {
  if (localStorage.getItem(BANNER_KEY) === "true") return;
  const banner = byId("prototype-banner");
  if (!banner) return;
  banner.innerHTML = `<span class="prototype-dot live-dot"></span><strong>Sources connectées</strong><span>${escapeHTML(message)}</span><button type="button" id="dismiss-banner" aria-label="Masquer le message">${icon("x")}</button>`;
  byId("dismiss-banner").addEventListener("click", () => { banner.remove(); localStorage.setItem(BANNER_KEY, "true"); });
}

function applyPublishedData(payload, message) {
  if (!payload || !Array.isArray(payload.items) || (!payload.items.length && !payload.updatedAt)) return false;
  const cached = loadJSON(DATA_CACHE_KEY, null);
  const incomingDate = Date.parse(payload.updatedAt || "");
  const cachedDate = Date.parse(cached?.updatedAt || "");
  if (Number.isFinite(incomingDate) && Number.isFinite(cachedDate) && incomingDate < cachedDate) return false;
  opportunities = payload.items.map((item) => ({ ...item, isDemo: false }));
  publishedDataAvailable = true;
  saveJSON(DATA_CACHE_KEY, { updatedAt: payload.updatedAt || null, items: payload.items });
  renderFeed();
  showPublishedStatus(message);
  return true;
}

async function loadPublishedData(publicationConfig = {}) {
  if (!location.protocol.startsWith("http")) return;
  try {
    const response = await fetch("./data/opportunities.json", { cache: "no-cache" });
    if (response.ok) applyPublishedData(await response.json(), "Fiches disponibles, y compris hors connexion après leur premier chargement.");
  } catch { /* Les données déjà enregistrées ou les exemples restent disponibles. */ }
  if (!Capacitor.isNativePlatform() || !publicationConfig.dataUrl) return;
  try {
    const response = await fetch(publicationConfig.dataUrl, { cache: "no-store" });
    if (!response.ok) return;
    const payload = await response.json();
    applyPublishedData(payload, `${payload.items?.length || 0} fiche${payload.items?.length === 1 ? "" : "s"} actualisée${payload.items?.length === 1 ? "" : "s"}. Vérifie chaque annonce sur son site d’origine.`);
  } catch { /* L’application garde les données enregistrées sur le téléphone. */ }
}

function slug(value) { return normalized(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "autre"; }
function desiredPushTopics() {
  const genericCities = ["Partout en Côte d’Ivoire", "À distance", "International"];
  const cities = profile.city === "Partout en Côte d’Ivoire"
    ? taxonomy.cities.filter((city) => city !== "À vérifier")
    : [...new Set([profile.city, ...genericCities])];
  return [...new Set((profile.domains || []).flatMap((domain) => cities.map((city) => `domain_${slug(domain)}__city_${slug(city)}`)))];
}

async function syncPushTopics() {
  if (!Capacitor.isNativePlatform()) return;
  const current = loadJSON(PUSH_TOPICS_KEY, []);
  const wanted = desiredPushTopics();
  for (const topic of current.filter((value) => !wanted.includes(value))) await FirebaseMessaging.unsubscribeFromTopic({ topic });
  for (const topic of wanted.filter((value) => !current.includes(value))) await FirebaseMessaging.subscribeToTopic({ topic });
  saveJSON(PUSH_TOPICS_KEY, wanted);
}

async function enablePushNotifications() {
  if (!Capacitor.isNativePlatform()) {
    byId("push-status").textContent = "Les alertes Firebase sont disponibles dans l’application Android Mon Radar.";
    return;
  }
  const button = byId("enable-push");
  button.disabled = true;
  try {
    const permission = await FirebaseMessaging.requestPermissions();
    if (permission.receive !== "granted") {
      byId("push-status").textContent = "Les notifications sont désactivées. Tu peux les autoriser dans les réglages Android.";
      return;
    }
    await FirebaseMessaging.getToken();
    await syncPushTopics();
    localStorage.setItem(PUSH_ENABLED_KEY, "true");
    byId("push-status").textContent = "Notifications activées pour les domaines et la zone de ton profil.";
    button.textContent = "Désactiver les notifications";
    showToast("Alertes activées sur cet appareil");
  } catch {
    byId("push-status").textContent = "La configuration Firebase de cette version n’est pas encore terminée.";
  } finally { button.disabled = false; }
}

async function disablePushNotifications() {
  if (!Capacitor.isNativePlatform()) return;
  const button = byId("enable-push");
  button.disabled = true;
  try {
    for (const topic of loadJSON(PUSH_TOPICS_KEY, [])) await FirebaseMessaging.unsubscribeFromTopic({ topic });
    localStorage.setItem(PUSH_ENABLED_KEY, "false");
    saveJSON(PUSH_TOPICS_KEY, []);
    byId("push-status").textContent = "Notifications désactivées sur cet appareil.";
    button.textContent = "Activer les notifications";
  } catch {
    byId("push-status").textContent = "Les notifications n’ont pas pu être désactivées. Réessaie dans un instant.";
  } finally { button.disabled = false; }
}

function isNewerVersion(remote, current) {
  const parse = (version) => String(version || "0").split(".").map((part) => Number.parseInt(part, 10) || 0);
  const left = parse(remote);
  const right = parse(current);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    if ((left[index] || 0) !== (right[index] || 0)) return (left[index] || 0) > (right[index] || 0);
  }
  return false;
}

async function checkForAppUpdate(publicationConfig = {}) {
  try {
    const versionUrl = Capacitor.isNativePlatform() ? publicationConfig.versionUrl : "./version.json";
    const response = await fetch(versionUrl || "./version.json", { cache: Capacitor.isNativePlatform() ? "no-store" : "no-cache" });
    if (!response.ok) return;
    const remote = await response.json();
    if (!isNewerVersion(remote.version, APP_VERSION)) return;
    byId("update-banner").hidden = false;
    const download = byId("update-download");
    if (remote.downloadUrl) {
      download.href = remote.downloadUrl;
      download.hidden = false;
    }
  } catch { /* Le flux de version est facultatif, l’application reste utilisable hors ligne. */ }
}

async function initialize() {
  let publicationConfig = {};
  renderTaxonomyControls();
  renderCatalogs();
  if (location.protocol.startsWith("http")) {
    try {
      const response = await fetch("./taxonomy.json", { cache: "no-cache" });
      if (response.ok) taxonomy = { ...FALLBACK_TAXONOMY, ...await response.json() };
    } catch { /* Le formulaire garde la nomenclature intégrée si le fichier n’est pas encore publié. */ }
    try {
      const response = await fetch("./version.json", { cache: "no-cache" });
      if (response.ok) publicationConfig = await response.json();
    } catch { /* La publication reste facultative pour l’aperçu local. */ }
  }
  renderTaxonomyControls();
  profile.domains = profile.domains.filter((domain) => taxonomy.domains.includes(domain));
  if (!profile.domains.length) profile.domains = defaultProfile.domains;
  if (!taxonomy.cities.includes(profile.city)) profile.city = "Abidjan";
  if (!taxonomy.levels.includes(profile.level)) profile.level = "Licence 2";
  if (localStorage.getItem(BANNER_KEY) === "true") byId("prototype-banner").remove();
  renderProfile();
  renderFeed();
  await checkForAppUpdate(publicationConfig);
  await loadPublishedData(publicationConfig);
  if (pendingNotificationId && opportunities.some((item) => item.id === pendingNotificationId)) openDetails(pendingNotificationId);
  if (localStorage.getItem(PUSH_ENABLED_KEY) === "true" && Capacitor.isNativePlatform()) {
    byId("push-status").textContent = "Notifications activées pour les domaines et la zone de ton profil.";
    byId("enable-push").textContent = "Désactiver les notifications";
    syncPushTopics().catch(() => {});
  }
}

if (Capacitor.isNativePlatform()) {
  FirebaseMessaging.addListener("notificationActionPerformed", (event) => {
    const id = event.notification?.data?.opportunityId;
    if (!id) return;
    if (opportunities.some((item) => item.id === id)) openDetails(id);
    else pendingNotificationId = id;
  }).catch(() => {});
}
initialize();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(() => {});
