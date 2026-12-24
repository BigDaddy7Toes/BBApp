const STORAGE_KEY = "bb-app-journal-v1";

const RECOMMENDATION_CATALOG = [
  { id: "vanilla-28", name: "Vanilla 28", brand: "Kayali", notes: ["vanilla", "brown sugar", "amber"] },
  { id: "cheirosa-62", name: "Cheirosa 62", brand: "Sol de Janeiro", notes: ["pistachio", "salted caramel", "vanilla"] },
  { id: "goddess", name: "Goddess", brand: "Burberry", notes: ["vanilla", "lavender", "cacao"] },
  { id: "black-opium", name: "Black Opium", brand: "Yves Saint Laurent", notes: ["coffee", "vanilla", "pear"] },
  { id: "yum-pistachio", name: "Yum Pistachio Gelato | 33", brand: "Kayali", notes: ["pistachio", "hazelnut", "vanilla"] },
  { id: "milk", name: "Milk", brand: "Commodity", notes: ["marshmallow", "milk", "woods"] },
  { id: "bianco-latte", name: "Bianco Latte", brand: "Giardini di Toscana", notes: ["caramel", "vanilla", "honey"] },
  { id: "by-the-fireplace", name: "By the Fireplace", brand: "Maison Margiela Replica", notes: ["chestnut", "vanilla", "woods"] },
  { id: "cloud", name: "Cloud", brand: "Ariana Grande", notes: ["lavender", "coconut", "pear"] },
  { id: "mon-guerlain", name: "Mon Guerlain", brand: "Guerlain", notes: ["lavender", "vanilla", "sandalwood"] },
  { id: "glossier-you", name: "You", brand: "Glossier", notes: ["musk", "pink pepper", "iris"] },
  { id: "not-a-perfume", name: "Not a Perfume", brand: "Juliette Has a Gun", notes: ["musk", "ambrox", "woody"] },
  { id: "clean-skin", name: "Skin", brand: "Clean Reserve", notes: ["musk", "praline", "salt"] },
  { id: "missing-person", name: "Missing Person", brand: "Phlur", notes: ["musk", "jasmine", "bergamot"] },
  { id: "santal-33", name: "Santal 33", brand: "Le Labo", notes: ["sandalwood", "leather", "cardamom"] },
  { id: "wood-sage-sea-salt", name: "Wood Sage & Sea Salt", brand: "Jo Malone London", notes: ["sea salt", "sage", "woods"] },
  { id: "philosykos", name: "Philosykos", brand: "Diptyque", notes: ["fig", "coconut", "woods"] },
  { id: "daisy", name: "Daisy", brand: "Marc Jacobs", notes: ["strawberry", "violet", "jasmine"] },
  { id: "chance-eau-tendre", name: "Chance Eau Tendre", brand: "Chanel", notes: ["quince", "grapefruit", "jasmine", "musk"] },
  { id: "jadore", name: "J'adore", brand: "Dior", notes: ["jasmine", "rose", "ylang-ylang"] },
  { id: "bright-crystal", name: "Bright Crystal", brand: "Versace", notes: ["pomegranate", "peony", "musk"] },
  { id: "born-in-roma", name: "Donna Born in Roma", brand: "Valentino", notes: ["vanilla", "jasmine", "blackcurrant"] },
  { id: "paradoxe", name: "Paradoxe", brand: "Prada", notes: ["amber", "white flowers", "vanilla"] },
  { id: "burberry-her", name: "Her", brand: "Burberry", notes: ["strawberry", "blackcurrant", "musk"] },
  { id: "idole", name: "Idole", brand: "Lancome", notes: ["rose", "pear", "musk"] },
  { id: "good-girl", name: "Good Girl", brand: "Carolina Herrera", notes: ["tuberose", "tonka", "almond"] },
  { id: "lost-cherry", name: "Lost Cherry", brand: "Tom Ford", notes: ["cherry", "almond", "tonka"] },
  { id: "jazz-club", name: "Jazz Club", brand: "Maison Margiela Replica", notes: ["tobacco", "vanilla", "rum"] },
  { id: "alien-goddess", name: "Alien Goddess", brand: "Mugler", notes: ["jasmine", "vanilla", "coconut"] },
  { id: "devotion", name: "Devotion", brand: "Dolce & Gabbana", notes: ["lemon", "vanilla", "orange blossom"] },
  { id: "madagascar-vanilla", name: "Madagascar Vanilla", brand: "NEST New York", notes: ["vanilla", "coconut", "orchid"] },
  { id: "myth", name: "Myth", brand: "Ellis Brooklyn", notes: ["musk", "jasmine", "white flowers"] },
];

function createEmptyState() {
  return {
    perfumes: [],
    combos: [],
    wishlist: [],
    brandSuggestions: [],
    skippedRecommendations: [],
    recommendationSlots: [],
    likedNotes: [],
    dislikedNotes: [],
    profile: { name: "", notes: "", bio: "" },
  };
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function collectBrands(brands) {
  const unique = new Map();
  brands.forEach((value) => {
    if (typeof value !== "string") return;
    const brand = value.trim();
    if (brand && !unique.has(brand.toLocaleLowerCase())) {
      unique.set(brand.toLocaleLowerCase(), brand);
    }
  });
  return [...unique.values()].sort((a, b) => a.localeCompare(b));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function sorted(items, method) {
  return [...items].sort((a, b) => {
    if (method === "name") return a.name.localeCompare(b.name);
    if (method === "recent") return b.createdAt - a.createdAt;
    return b.rating - a.rating || a.name.localeCompare(b.name);
  });
}

function newItemMessage(item, previousItems, kind) {
  let message = `BB added a new ${kind}`;
  if (previousItems.length >= 10) {
    const previousRanking = sorted(previousItems, "rating");
    const newRanking = sorted([...previousItems, item], "rating");
    if (item.rating > previousRanking[0].rating) {
      message += "\nNor way BB  has a new favorite";
    } else if (newRanking.slice(0, 10).some((ranked) => ranked.id === item.id)) {
      message += "\nBB has a new Top 10";
    }
  }
  return message;
}

function ratingColor(rating) {
  const fraction = Number(rating) / 100;
  const blue = [135, 206, 250];
  const pink = [255, 40, 130];
  const color = blue.map((channel, index) => Math.round(channel + (pink[index] - channel) * fraction));
  return `rgb(${color.join(", ")})`;
}

class JournalStore {
  constructor(storage = null) {
    this.storage = storage;
    this.state = this.load();
  }

  load() {
    try {
      const saved = JSON.parse((this.storage || window.localStorage).getItem(STORAGE_KEY) || "{}");
      const emptyState = createEmptyState();
      return {
        perfumes: Array.isArray(saved.perfumes) ? saved.perfumes : [],
        combos: Array.isArray(saved.combos) ? saved.combos : [],
        wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
        brandSuggestions: collectBrands([
          ...(Array.isArray(saved.brandSuggestions) ? saved.brandSuggestions : []),
          ...(Array.isArray(saved.perfumes) ? saved.perfumes : []).map((item) => item?.brand),
          ...(Array.isArray(saved.wishlist) ? saved.wishlist : []).map((item) => item?.brand),
        ]),
        skippedRecommendations: Array.isArray(saved.skippedRecommendations) ? saved.skippedRecommendations : [],
        recommendationSlots: Array.isArray(saved.recommendationSlots) ? saved.recommendationSlots : [],
        likedNotes: Array.isArray(saved.likedNotes) ? saved.likedNotes : [],
        dislikedNotes: Array.isArray(saved.dislikedNotes) ? saved.dislikedNotes : [],
        profile: {
          name: typeof saved.profile?.name === "string" ? saved.profile.name : emptyState.profile.name,
          notes: typeof saved.profile?.notes === "string" ? saved.profile.notes : emptyState.profile.notes,
          bio: typeof saved.profile?.bio === "string" ? saved.profile.bio : emptyState.profile.bio,
        },
      };
    } catch (error) {
      console.error("Could not read the saved perfume journal.", error);
      return createEmptyState();
    }
  }

  save() {
    try {
      this.state.brandSuggestions = collectBrands([
        ...this.state.brandSuggestions,
        ...this.state.perfumes.map((item) => item.brand),
        ...this.state.wishlist.map((item) => item.brand),
      ]);
      (this.storage || window.localStorage).setItem(STORAGE_KEY, JSON.stringify(this.state));
      return true;
    } catch (error) {
      console.error("Could not save the perfume journal.", error);
      return false;
    }
  }
}

class RecommendationService {
  constructor(catalog) {
    this.catalog = catalog;
  }

  getNotes() {
    return [...new Set(this.catalog.flatMap((perfume) => perfume.notes))]
      .sort((a, b) => a.localeCompare(b));
  }

  getRecommendations(state) {
    const noteWeights = new Map();
    state.perfumes.forEach((perfume) => {
      const weight = Math.max(0, Number(perfume.rating) || 0) / 100;
      perfume.notes.forEach((note) => {
        const key = note.trim().toLocaleLowerCase();
        noteWeights.set(key, Math.max(noteWeights.get(key) || 0, weight));
      });
    });
    const savedNames = new Set(
      [...state.perfumes, ...state.wishlist].map((perfume) => perfume.name.trim().toLocaleLowerCase()),
    );
    const skippedIds = new Set(state.skippedRecommendations);
    const likedNotes = new Set(state.likedNotes);
    const dislikedNotes = new Set(state.dislikedNotes);
    const rankedRecommendations = this.catalog
      .map((perfume, index) => ({
        ...perfume,
        index,
        score: perfume.notes.reduce((total, note) => total + (noteWeights.get(note.toLocaleLowerCase()) || 0), 0),
      }))
      .filter((perfume) => !savedNames.has(perfume.name.toLocaleLowerCase())
        && !skippedIds.has(perfume.id)
        && (!likedNotes.size || perfume.notes.some((note) => likedNotes.has(note)))
        && !perfume.notes.some((note) => dislikedNotes.has(note)))
      .sort((a, b) => b.score - a.score || a.index - b.index);
    const candidatesById = new Map(rankedRecommendations.map((perfume) => [perfume.id, perfume]));
    const slots = Array(10).fill(null);
    const reservedIds = new Set();

    state.recommendationSlots.slice(0, 10).forEach((id, index) => {
      const current = candidatesById.get(id);
      if (current && !reservedIds.has(current.id)) {
        slots[index] = current;
        reservedIds.add(current.id);
      }
    });
    for (let index = 0; index < slots.length; index += 1) {
      if (slots[index]) continue;
      const replacement = rankedRecommendations.find((perfume) => !reservedIds.has(perfume.id));
      if (!replacement) break;
      slots[index] = replacement;
      reservedIds.add(replacement.id);
    }

    state.recommendationSlots = slots.map((perfume) => perfume?.id || null);
    return slots.filter(Boolean);
  }
}

class JournalView {
  constructor(store, recommendationService) {
    this.store = store;
    this.recommendationService = recommendationService;
    this.toastTimeout = null;
    this.elements = {
      perfumeForm: document.querySelector("#perfume-form"),
      perfumeId: document.querySelector("#perfume-id"),
      perfumeName: document.querySelector("#perfume-name"),
      perfumeBrand: document.querySelector("#perfume-brand"),
      perfumeNotes: document.querySelector("#perfume-notes"),
      perfumeRating: document.querySelector("#perfume-rating"),
      perfumeRatingOutput: document.querySelector("#perfume-rating-output"),
      perfumeFormHeading: document.querySelector("#perfume-form-heading"),
      perfumeSubmit: document.querySelector("#perfume-submit"),
      perfumeCancel: document.querySelector("#perfume-cancel"),
      perfumeList: document.querySelector("#perfume-list"),
      perfumeListCount: document.querySelector("#perfume-list-count"),
      perfumeSort: document.querySelector("#perfume-sort"),
      comboForm: document.querySelector("#combo-form"),
      comboId: document.querySelector("#combo-id"),
      comboName: document.querySelector("#combo-name"),
      comboRating: document.querySelector("#combo-rating"),
      comboRatingOutput: document.querySelector("#combo-rating-output"),
      comboFormHeading: document.querySelector("#combo-form-heading"),
      comboSubmit: document.querySelector("#combo-submit"),
      comboCancel: document.querySelector("#combo-cancel"),
      comboOptions: document.querySelector("#combo-perfume-options"),
      comboList: document.querySelector("#combo-list"),
      comboSort: document.querySelector("#combo-sort"),
      wishlistForm: document.querySelector("#wishlist-form"),
      wishlistName: document.querySelector("#wishlist-name"),
      wishlistBrand: document.querySelector("#wishlist-brand"),
      wishlistNotes: document.querySelector("#wishlist-notes"),
      wishlistList: document.querySelector("#wishlist-list"),
      recommendationList: document.querySelector("#recommendation-list"),
      recommendationCountMessage: document.querySelector("#recommendation-count-message"),
      likedNotesOptions: document.querySelector("#liked-notes-options"),
      likedNotesCount: document.querySelector("#liked-notes-count"),
      dislikedNotesOptions: document.querySelector("#disliked-notes-options"),
      dislikedNotesCount: document.querySelector("#disliked-notes-count"),
      resetRecommendations: document.querySelector("#reset-recommendations"),
      profileButton: document.querySelector("#profile-button"),
      profileForm: document.querySelector("#profile-form"),
      profileName: document.querySelector("#profile-name"),
      profileNotes: document.querySelector("#profile-notes"),
      profileBio: document.querySelector("#profile-bio"),
      perfumeCount: document.querySelector("#perfume-count"),
      comboCount: document.querySelector("#combo-count"),
      topRating: document.querySelector("#top-rating"),
      toast: document.querySelector("#toast"),
      tabs: document.querySelector(".tabs"),
      exportButton: document.querySelector("#export-button"),
    };
  }

  get state() {
    return this.store.state;
  }

  renderNotes(notes) {
    if (!notes.length) return "";
    return `<div class="note-list">${notes.map((note) => `<span class="note-chip">${escapeHTML(note)}</span>`).join("")}</div>`;
  }

  renderRatingBadge(rating) {
    return `<div class="rating-badge"><span style="color: ${ratingColor(rating)}">${escapeHTML(rating)}</span><small>OUT OF 100</small></div>`;
  }

  renderPerfumes() {
    const { state, elements } = this;
    const perfumes = sorted(state.perfumes, elements.perfumeSort.value);
    elements.perfumeCount.textContent = state.perfumes.length;
    elements.perfumeListCount.textContent = `${state.perfumes.length} saved`;
    elements.topRating.textContent = state.perfumes.length
      ? `${Math.max(...state.perfumes.map((perfume) => perfume.rating))}/100`
      : "—";

    if (!perfumes.length) {
      elements.perfumeList.innerHTML = '<div class="card empty-state"><strong>Your collection starts here.</strong>Add a perfume above with the notes you love.</div>';
    } else {
      elements.perfumeList.innerHTML = perfumes.map((perfume) => `
        <article class="card item-card">
          <div class="item-main">
            <div class="item-title-row">
              <h3>${escapeHTML(perfume.name)}</h3>
              ${perfume.brand ? `<span class="item-brand">${escapeHTML(perfume.brand)}</span>` : ""}
            </div>
            ${this.renderNotes(perfume.notes)}
          </div>
          ${this.renderRatingBadge(perfume.rating)}
          <div class="item-actions">
            <button class="text-button" type="button" data-edit-perfume="${escapeHTML(perfume.id)}" aria-label="Edit ${escapeHTML(perfume.name)}">Edit</button>
            <button class="text-button" type="button" data-delete-perfume="${escapeHTML(perfume.id)}" aria-label="Delete ${escapeHTML(perfume.name)}">Delete</button>
          </div>
        </article>
      `).join("");
    }
    this.renderComboOptions();
  }

  selectedComboIds() {
    return [...this.elements.comboOptions.querySelectorAll('input[name="combo-perfume"]:checked')]
      .map((input) => input.value);
  }

  renderComboOptions(selectedIds = this.selectedComboIds()) {
    const { state, elements } = this;
    if (!state.perfumes.length) {
      elements.comboOptions.innerHTML = '<p class="hint">Add perfumes to your collection first.</p>';
      return;
    }
    elements.comboOptions.innerHTML = state.perfumes.map((perfume) => {
      const isSelected = selectedIds.includes(perfume.id);
      const shouldDisable = !isSelected && selectedIds.length >= 10;
      return `
        <label class="checkbox-option${shouldDisable ? " is-disabled" : ""}">
          <input type="checkbox" name="combo-perfume" value="${escapeHTML(perfume.id)}" ${isSelected ? "checked" : ""} ${shouldDisable ? "disabled" : ""}>
          <span>${escapeHTML(perfume.name)}</span>
        </label>
      `;
    }).join("");
  }

  renderCombos() {
    const { state, elements } = this;
    const combos = sorted(state.combos, elements.comboSort.value);
    elements.comboCount.textContent = state.combos.length;
    if (!combos.length) {
      elements.comboList.innerHTML = '<div class="card empty-state"><strong>No combinations yet.</strong>Pick up to 10 perfumes above to create a scent combination.</div>';
      return;
    }
    elements.comboList.innerHTML = combos.map((combo) => {
      const perfumes = combo.perfumeIds
        .map((id) => state.perfumes.find((perfume) => perfume.id === id))
        .filter(Boolean);
      const names = perfumes.map((perfume) => perfume.name);
      const notes = perfumes.flatMap((perfume) => perfume.notes)
        .filter((note, index, all) => all.indexOf(note) === index);
      return `
        <article class="card item-card">
          <div class="item-main">
            <div class="item-title-row"><h3>${escapeHTML(combo.name)}</h3></div>
            <p class="combo-perfumes">${names.length ? names.map(escapeHTML).join(" · ") : "No perfumes selected"}</p>
            ${this.renderNotes(notes)}
          </div>
          ${this.renderRatingBadge(combo.rating)}
          <div class="item-actions">
            <button class="text-button" type="button" data-edit-combo="${escapeHTML(combo.id)}" aria-label="Edit ${escapeHTML(combo.name)}">Edit</button>
            <button class="text-button" type="button" data-delete-combo="${escapeHTML(combo.id)}" aria-label="Delete ${escapeHTML(combo.name)}">Delete</button>
          </div>
        </article>
      `;
    }).join("");
  }

  renderWishlist() {
    const { state, elements } = this;
    if (!state.wishlist.length) {
      elements.wishlistList.innerHTML = '<div class="card empty-state"><strong>Your wishlist is empty.</strong>Add perfumes you would like to try.</div>';
      return;
    }
    elements.wishlistList.innerHTML = state.wishlist.map((perfume) => `
      <article class="card item-card">
        <div class="item-main">
          <div class="item-title-row">
            <h3>${escapeHTML(perfume.name)}</h3>
            ${perfume.brand ? `<span class="item-brand">${escapeHTML(perfume.brand)}</span>` : ""}
          </div>
          ${this.renderNotes(perfume.notes)}
        </div>
        <div class="item-actions">
          <button class="text-button" type="button" data-remove-wishlist="${escapeHTML(perfume.id)}" aria-label="Remove ${escapeHTML(perfume.name)} from wishlist">Remove</button>
        </div>
      </article>
    `).join("");
  }

  renderNoteFilters() {
    const { state, elements } = this;
    ["likedNotes", "dislikedNotes"].forEach((key) => {
      elements[`${key}Options`].innerHTML = this.recommendationService.getNotes().map((note) => `
        <label class="checkbox-option">
          <input type="checkbox" value="${escapeHTML(note)}" ${state[key].includes(note) ? "checked" : ""}>
          <span>${escapeHTML(note)}</span>
        </label>
      `).join("");
      elements[`${key}Count`].textContent = state[key].length ? `(${state[key].length} selected)` : "";
    });
  }

  renderRecommendations() {
    const { state, elements } = this;
    elements.resetRecommendations.classList.toggle("is-hidden", !state.skippedRecommendations.length);
    const recommendations = this.recommendationService.getRecommendations(state);
    elements.recommendationCountMessage.classList.toggle("is-hidden", recommendations.length === 0 || recommendations.length === 10);
    elements.recommendationCountMessage.textContent = recommendations.length < 10
      ? `Only ${recommendations.length} suggestions are available with your current filters and saved perfumes.`
      : "";
    if (!recommendations.length) {
      elements.recommendationList.innerHTML = '<div class="card empty-state"><strong>No suggestions available.</strong>Try changing your note filters or resetting declined suggestions.</div>';
      return;
    }
    elements.recommendationList.innerHTML = recommendations.map((perfume) => {
      const matchingNotes = perfume.notes.filter((note) =>
        state.likedNotes.includes(note)
        || state.perfumes.some((saved) => saved.notes.some((savedNote) => savedNote.trim().toLocaleLowerCase() === note.toLocaleLowerCase())),
      );
      const searchUrl = `https://www.fragrantica.com/search/?query=${encodeURIComponent(`${perfume.name} ${perfume.brand}`)}`;
      return `
        <article class="card item-card recommendation-card">
          <div class="item-main">
            <div class="item-title-row">
              <h3>${escapeHTML(perfume.name)}</h3>
              <span class="item-brand">${escapeHTML(perfume.brand)}</span>
            </div>
            <p class="combo-perfumes">${matchingNotes.length
              ? `Matches your notes: ${matchingNotes.map(escapeHTML).join(", ")}`
              : "A different scent profile to explore"}</p>
            ${this.renderNotes(perfume.notes)}
          </div>
          <div class="item-actions recommendation-actions">
            <a class="text-button" href="${escapeHTML(searchUrl)}" target="_blank" rel="noopener noreferrer">Fragrantica</a>
            <button class="text-button" type="button" data-add-recommendation="${escapeHTML(perfume.id)}">Add to wishlist</button>
            <button class="text-button" type="button" data-dismiss-recommendation="${escapeHTML(perfume.id)}">Not for me</button>
          </div>
        </article>
      `;
    }).join("");
  }

  render() {
    this.renderPerfumes();
    this.renderCombos();
    this.renderWishlist();
    this.renderRecommendations();
  }

  showToast(message) {
    const { toast } = this.elements;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(
      () => toast.classList.remove("is-visible"),
      message.includes("\n") ? 5000 : 2600,
    );
  }

  updateRating(input, output) {
    input.style.setProperty("--rating-color", ratingColor(input.value));
    output.value = input.value;
  }

  resetPerfumeForm() {
    const { elements } = this;
    elements.perfumeForm.reset();
    elements.perfumeId.value = "";
    elements.perfumeRating.value = "75";
    this.updateRating(elements.perfumeRating, elements.perfumeRatingOutput);
    elements.perfumeFormHeading.textContent = "Add a perfume";
    elements.perfumeSubmit.textContent = "Add perfume";
    elements.perfumeCancel.classList.add("is-hidden");
  }

  resetComboForm() {
    const { elements } = this;
    elements.comboForm.reset();
    elements.comboId.value = "";
    elements.comboRating.value = "75";
    this.updateRating(elements.comboRating, elements.comboRatingOutput);
    elements.comboFormHeading.textContent = "Create a combination";
    elements.comboSubmit.textContent = "Save combination";
    elements.comboCancel.classList.add("is-hidden");
    this.renderComboOptions([]);
  }

  editPerfume(perfume) {
    const { elements } = this;
    elements.perfumeId.value = perfume.id;
    elements.perfumeName.value = perfume.name;
    elements.perfumeBrand.value = perfume.brand;
    elements.perfumeNotes.value = perfume.notes.join(", ");
    elements.perfumeRating.value = perfume.rating;
    this.updateRating(elements.perfumeRating, elements.perfumeRatingOutput);
    elements.perfumeFormHeading.textContent = "Edit perfume";
    elements.perfumeSubmit.textContent = "Save changes";
    elements.perfumeCancel.classList.remove("is-hidden");
    elements.perfumeName.focus();
  }

  editCombo(combo) {
    const { elements } = this;
    elements.comboId.value = combo.id;
    elements.comboName.value = combo.name;
    elements.comboRating.value = combo.rating;
    this.updateRating(elements.comboRating, elements.comboRatingOutput);
    elements.comboFormHeading.textContent = "Edit combination";
    elements.comboSubmit.textContent = "Save changes";
    elements.comboCancel.classList.remove("is-hidden");
    this.renderComboOptions(combo.perfumeIds);
    elements.comboName.focus();
  }

  showPanel(panelId) {
    const { elements } = this;
    const tabs = [...elements.tabs.querySelectorAll('[role="tab"]')];
    const isTabPanel = tabs.some((tab) => tab.dataset.panel === panelId);
    tabs.forEach((tab) => {
      const isSelected = tab.dataset.panel === panelId;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected || (!isTabPanel && tab === tabs[0]) ? 0 : -1;
    });
    document.querySelectorAll(".panel").forEach((panel) => {
      const isVisible = panel.id === panelId;
      panel.classList.toggle("is-visible", isVisible);
      panel.hidden = !isVisible;
    });
    elements.profileButton.setAttribute("aria-pressed", String(panelId === "profile-panel"));
  }

  populateProfile() {
    const { state, elements } = this;
    elements.profileName.value = state.profile.name;
    elements.profileNotes.value = state.profile.notes;
    elements.profileBio.value = state.profile.bio;
  }
}

class JournalApp {
  constructor() {
    this.store = new JournalStore();
    this.recommendationService = new RecommendationService(RECOMMENDATION_CATALOG);
    this.view = new JournalView(this.store, this.recommendationService);
    this.bindEvents();
    this.view.updateRating(this.view.elements.perfumeRating, this.view.elements.perfumeRatingOutput);
    this.view.updateRating(this.view.elements.comboRating, this.view.elements.comboRatingOutput);
    this.view.populateProfile();
    this.view.renderNoteFilters();
    this.view.render();
  }

  get state() {
    return this.store.state;
  }

  get elements() {
    return this.view.elements;
  }

  saveState() {
    const saved = this.store.save();
    if (!saved) this.view.showToast("Could not save. Check the available storage on this device.");
    return saved;
  }

  bindBrandSuggestions(input) {
    const list = document.getElementById(input.getAttribute("aria-controls"));
    let active = -1;
    const close = () => {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    };
    const render = () => {
      const query = input.value.trim().toLocaleLowerCase();
      const matches = this.state.brandSuggestions.filter((brand) => brand.toLocaleLowerCase().includes(query));
      list.replaceChildren(...matches.map((brand, index) => {
        const option = document.createElement("span");
        option.id = `${list.id}-${index}`;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.textContent = brand;
        return option;
      }));
      active = -1;
      input.removeAttribute("aria-activedescendant");
      list.hidden = matches.length === 0;
      input.setAttribute("aria-expanded", String(!list.hidden));
    };
    const choose = (option) => {
      input.value = option.textContent;
      close();
      input.focus();
    };
    input.addEventListener("focus", render);
    input.addEventListener("click", render);
    input.addEventListener("input", render);
    input.addEventListener("blur", close);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        close();
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (list.hidden) render();
        const options = [...list.children];
        if (!options.length) return;
        event.preventDefault();
        active = event.key === "ArrowDown"
          ? (active + 1) % options.length
          : (active <= 0 ? options.length - 1 : active - 1);
        options.forEach((option, index) => option.setAttribute("aria-selected", String(index === active)));
        input.setAttribute("aria-activedescendant", options[active].id);
        options[active].scrollIntoView({ block: "nearest" });
      } else if (event.key === "Enter" && !list.hidden && active >= 0) {
        event.preventDefault();
        choose(list.children[active]);
      }
    });
    list.addEventListener("pointerdown", (event) => event.preventDefault());
    list.addEventListener("click", (event) => {
      const option = event.target.closest('[role="option"]');
      if (option) choose(option);
    });
  }

  addWishlistItem(perfume) {
    const name = perfume.name.trim();
    const normalizedName = name.toLocaleLowerCase();
    if (this.state.perfumes.some((item) => item.name.trim().toLocaleLowerCase() === normalizedName)) {
      this.view.showToast("That perfume is already in your collection.");
      return false;
    }
    if (this.state.wishlist.some((item) => item.name.trim().toLocaleLowerCase() === normalizedName)) {
      this.view.showToast("That perfume is already on your wishlist.");
      return false;
    }

    this.state.wishlist = [...this.state.wishlist, {
      id: makeId(),
      name,
      brand: perfume.brand.trim(),
      notes: perfume.notes,
      createdAt: Date.now(),
    }];
    if (!this.saveState()) return false;
    this.view.renderWishlist();
    this.view.renderRecommendations();
    this.view.showToast("Added to your wishlist.");
    return true;
  }

  handlePerfumeSubmit(event) {
    event.preventDefault();
    const { elements } = this;
    const name = elements.perfumeName.value.trim();
    const existing = this.state.perfumes.find((perfume) => perfume.id === elements.perfumeId.value);
    if (!name) return;

    const perfume = {
      id: existing?.id || makeId(),
      name,
      brand: elements.perfumeBrand.value.trim(),
      notes: elements.perfumeNotes.value.split(",").map((note) => note.trim()).filter(Boolean),
      rating: Number(elements.perfumeRating.value),
      createdAt: existing?.createdAt || Date.now(),
    };
    const message = existing ? "Perfume updated." : newItemMessage(perfume, this.state.perfumes, "perfume");
    this.state.perfumes = existing
      ? this.state.perfumes.map((item) => item.id === existing.id ? perfume : item)
      : [...this.state.perfumes, perfume];
    this.state.recommendationSlots = [];
    if (this.saveState()) {
      this.view.resetPerfumeForm();
      this.view.render();
      this.view.showToast(message);
    }
  }

  handlePerfumeListClick(event) {
    const editButton = event.target.closest("[data-edit-perfume]");
    const deleteButton = event.target.closest("[data-delete-perfume]");
    if (editButton) {
      const perfume = this.state.perfumes.find((item) => item.id === editButton.dataset.editPerfume);
      if (perfume) this.view.editPerfume(perfume);
      return;
    }
    if (!deleteButton) return;
    const perfume = this.state.perfumes.find((item) => item.id === deleteButton.dataset.deletePerfume);
    if (!perfume || !window.confirm(`Delete "${perfume.name}" from your collection?`)) return;
    this.state.perfumes = this.state.perfumes.filter((item) => item.id !== perfume.id);
    this.state.combos = this.state.combos.map((combo) => ({
      ...combo,
      perfumeIds: combo.perfumeIds.filter((id) => id !== perfume.id),
    }));
    this.state.recommendationSlots = [];
    if (this.saveState()) {
      this.view.render();
      this.view.showToast("Perfume deleted. Your combinations were kept.");
    }
  }

  handleComboSubmit(event) {
    event.preventDefault();
    const { elements } = this;
    const name = elements.comboName.value.trim();
    const perfumeIds = this.view.selectedComboIds();
    if (!name) return;
    if (perfumeIds.length === 0) {
      this.view.showToast("Choose at least one perfume for the combination.");
      return;
    }
    if (perfumeIds.length > 10) {
      this.view.showToast("A combination can include up to 10 perfumes.");
      return;
    }

    const existing = this.state.combos.find((combo) => combo.id === elements.comboId.value);
    const combo = {
      id: existing?.id || makeId(),
      name,
      perfumeIds,
      rating: Number(elements.comboRating.value),
      createdAt: existing?.createdAt || Date.now(),
    };
    const message = existing ? "Combination updated." : newItemMessage(combo, this.state.combos, "combination");
    this.state.combos = existing
      ? this.state.combos.map((item) => item.id === existing.id ? combo : item)
      : [...this.state.combos, combo];
    if (this.saveState()) {
      this.view.resetComboForm();
      this.view.render();
      this.view.showToast(message);
    }
  }

  handleComboListClick(event) {
    const editButton = event.target.closest("[data-edit-combo]");
    const deleteButton = event.target.closest("[data-delete-combo]");
    if (editButton) {
      const combo = this.state.combos.find((item) => item.id === editButton.dataset.editCombo);
      if (combo) this.view.editCombo(combo);
      return;
    }
    if (!deleteButton) return;
    const combo = this.state.combos.find((item) => item.id === deleteButton.dataset.deleteCombo);
    if (!combo || !window.confirm(`Delete the "${combo.name}" combination?`)) return;
    this.state.combos = this.state.combos.filter((item) => item.id !== combo.id);
    if (this.saveState()) {
      this.view.renderCombos();
      this.view.showToast("Combination deleted.");
    }
  }

  handleWishlistSubmit(event) {
    event.preventDefault();
    const { elements } = this;
    const added = this.addWishlistItem({
      name: elements.wishlistName.value,
      brand: elements.wishlistBrand.value,
      notes: elements.wishlistNotes.value.split(",").map((note) => note.trim()).filter(Boolean),
    });
    if (added) elements.wishlistForm.reset();
  }

  handleWishlistClick(event) {
    const removeButton = event.target.closest("[data-remove-wishlist]");
    if (!removeButton) return;
    const perfume = this.state.wishlist.find((item) => item.id === removeButton.dataset.removeWishlist);
    if (!perfume) return;
    this.state.wishlist = this.state.wishlist.filter((item) => item.id !== perfume.id);
    if (this.saveState()) {
      this.view.renderWishlist();
      this.view.renderRecommendations();
      this.view.showToast("Removed from your wishlist.");
    }
  }

  handleNoteFilterChange(event, key) {
    const input = event.target;
    if (!input.matches('input[type="checkbox"]')) return;
    const previous = this.state[key];
    this.state[key] = [...this.elements[`${key}Options`].querySelectorAll('input[type="checkbox"]:checked')]
      .map((option) => option.value);
    if (!this.saveState()) {
      this.state[key] = previous;
      input.checked = previous.includes(input.value);
      return;
    }
    this.elements[`${key}Count`].textContent = this.state[key].length
      ? `(${this.state[key].length} selected)`
      : "";
    this.view.renderRecommendations();
  }

  handleRecommendationClick(event) {
    const addButton = event.target.closest("[data-add-recommendation]");
    const dismissButton = event.target.closest("[data-dismiss-recommendation]");
    if (addButton) {
      const perfume = RECOMMENDATION_CATALOG.find((item) => item.id === addButton.dataset.addRecommendation);
      if (perfume) this.addWishlistItem(perfume);
    } else if (dismissButton) {
      const id = dismissButton.dataset.dismissRecommendation;
      this.state.skippedRecommendations = [...new Set([...this.state.skippedRecommendations, id])];
      if (this.saveState()) {
        this.view.renderRecommendations();
        this.view.showToast("Suggestion replaced.");
      }
    }
  }

  exportBackup() {
    const backup = new Blob([JSON.stringify({
      version: 1,
      exportedAt: new Date().toISOString(),
      ...this.state,
    }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(backup);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bb-app-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  handleProfileSubmit(event) {
    event.preventDefault();
    const previous = this.state.profile;
    this.state.profile = {
      name: this.elements.profileName.value.trim(),
      notes: this.elements.profileNotes.value.trim(),
      bio: this.elements.profileBio.value.trim(),
    };
    if (!this.saveState()) {
      this.state.profile = previous;
      return;
    }
    this.view.showToast("Profile saved.");
  }

  bindEvents() {
    const { elements } = this;
    this.bindBrandSuggestions(elements.perfumeBrand);
    this.bindBrandSuggestions(elements.wishlistBrand);
    elements.wishlistForm.addEventListener("submit", (event) => this.handleWishlistSubmit(event));
    elements.wishlistList.addEventListener("click", (event) => this.handleWishlistClick(event));
    elements.likedNotesOptions.addEventListener("change", (event) => this.handleNoteFilterChange(event, "likedNotes"));
    elements.dislikedNotesOptions.addEventListener("change", (event) => this.handleNoteFilterChange(event, "dislikedNotes"));
    elements.recommendationList.addEventListener("click", (event) => this.handleRecommendationClick(event));
    elements.resetRecommendations.addEventListener("click", () => {
      this.state.skippedRecommendations = [];
      this.state.recommendationSlots = [];
      if (this.saveState()) {
        this.view.renderRecommendations();
        this.view.showToast("Declined suggestions restored.");
      }
    });
    elements.perfumeRating.addEventListener("input", () =>
      this.view.updateRating(elements.perfumeRating, elements.perfumeRatingOutput));
    elements.comboRating.addEventListener("input", () =>
      this.view.updateRating(elements.comboRating, elements.comboRatingOutput));
    elements.perfumeForm.addEventListener("submit", (event) => this.handlePerfumeSubmit(event));
    elements.perfumeList.addEventListener("click", (event) => this.handlePerfumeListClick(event));
    elements.perfumeCancel.addEventListener("click", () => this.view.resetPerfumeForm());
    elements.perfumeSort.addEventListener("change", () => this.view.renderPerfumes());
    elements.comboOptions.addEventListener("change", () => this.view.renderComboOptions());
    elements.comboForm.addEventListener("submit", (event) => this.handleComboSubmit(event));
    elements.comboList.addEventListener("click", (event) => this.handleComboListClick(event));
    elements.comboCancel.addEventListener("click", () => this.view.resetComboForm());
    elements.comboSort.addEventListener("change", () => this.view.renderCombos());
    elements.tabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-panel]");
      if (tab) this.view.showPanel(tab.dataset.panel);
    });
    elements.tabs.addEventListener("keydown", (event) => {
      const tabs = [...elements.tabs.querySelectorAll('[role="tab"]')];
      const currentIndex = tabs.indexOf(event.target.closest('[role="tab"]'));
      if (currentIndex < 0) return;

      let nextIndex;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;

      event.preventDefault();
      this.view.showPanel(tabs[nextIndex].dataset.panel);
      tabs[nextIndex].focus();
    });
    elements.profileButton.addEventListener("click", () => this.view.showPanel("profile-panel"));
    elements.profileForm.addEventListener("submit", (event) => this.handleProfileSubmit(event));
    elements.exportButton.addEventListener("click", () => this.exportBackup());
  }
}

class OfflineApp {
  static register() {
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch((error) => {
          console.error("Could not register the offline app worker.", error);
        });
      });
    }
  }
}

new JournalApp();
OfflineApp.register();
