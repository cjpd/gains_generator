import { recipes } from "./data/recipes.js";

const qs = (id) => document.getElementById(id);

const navPlan = qs("nav-plan");
const navShop = qs("nav-shop");
const navCook = qs("nav-cook");
const navHint = qs("nav-hint");
const nextStepMessage = qs("next-step-message");
const nextStepBtn = qs("next-step-btn");
const retakeSetupBtn = qs("retake-setup");

const modePlan = qs("mode-plan");
const modeShop = qs("mode-shop");
const modeCook = qs("mode-cook");

const mealTitle = qs("meal-title");
const mealDescription = qs("meal-description");
const mealImage = qs("meal-image");
const mealCanvas = qs("meal-canvas");
const proteinSelect = qs("protein-select");
const proteinSelectPlan = qs("protein-select-grocery");
const servingSelect = qs("serving-select");
const cookServingSelect = qs("cook-serving-select");
const generateBtn = qs("generate-btn");
const favoriteToggleBtn = qs("favorite-toggle");
const tagsWrap = qs("meal-tags");
const ingredientsList = qs("meal-ingredients");
const stepsList = qs("meal-steps");
const tipBox = qs("meal-tip");
const macroProtein = qs("macro-protein");
const macroCarbs = qs("macro-carbs");
const macroFats = qs("macro-fats");
const macroCalories = qs("macro-calories");
const favoritesList = qs("favorites-list");
const favoritesStatus = qs("favorites-status");

const groceryPlanList = qs("grocery-plan");
const groceryCategoriesPreview = qs("grocery-categories");
const groceryEditList = qs("grocery-edit-list");
const groceryMeta = qs("grocery-meta");
const groceryMacros = qs("grocery-macros");
const planMacroTotals = qs("plan-macro-totals");
const groceryStatus = qs("grocery-status");
const planToShopBtn = qs("plan-to-shop");

const inputProteinMin = qs("filter-protein-min");
const inputCaloriesMax = qs("filter-calories-max");
const inputIncludeTags = qs("filter-include-tags");
const inputExcludeTags = qs("filter-exclude-tags");

const weeksSelect = qs("weeks-select");
const profileSummary = qs("profile-summary");
const profileEditBtn = qs("profile-edit");
const profileEditor = qs("profile-editor");
const profileEditorForm = qs("profile-editor-form");
const profileEditorGoal = qs("profile-editor-goal");
const profileEditorLane = qs("profile-editor-lane");
const profileEditorProteinMin = qs("profile-editor-protein");
const profileEditorWeeks = qs("profile-editor-weeks");
const profileEditorSave = qs("profile-editor-save");
const profileEditorCancel = qs("profile-editor-cancel");
const profileEditorReset = qs("profile-editor-reset");

const calendarTitle = qs("calendar-title");
const calendarDays = qs("calendar-days");
const scheduleMacroTotals = qs("schedule-macro-totals");

const shopEditTab = qs("shop-edit-tab");
const shopChecklistTab = qs("shop-checklist-tab");
const shopMeta = qs("shop-meta");
const storeModePanel = qs("store-mode");
const storeList = qs("store-list");
const storeProgress = qs("store-progress");
const storeResetBtn = qs("store-reset");
const shopBackToEdit = qs("shop-back-to-edit");
const groceryCopyBtns = document.querySelectorAll("[data-action=\"grocery-copy\"]");
const groceryPrintBtns = document.querySelectorAll("[data-action=\"grocery-print\"]");
const groceryCsvBtns = document.querySelectorAll("[data-action=\"grocery-csv\"]");

const customItemName = qs("custom-item-name");
const customItemCategory = qs("custom-item-category");
const customItemQty = qs("custom-item-qty");
const customItemNotes = qs("custom-item-notes");
const addCustomItemBtn = qs("add-custom-item");
const cartCount = qs("cart-count");

const cookDays = qs("cook-days");

const resetStorageBtn = qs("reset-storage");
const onboarding = qs("onboarding");
const onboardingBody = qs("onboarding-body");
const onboardingProgress = qs("onboarding-progress");
const onboardingTitle = qs("onboarding-title");
const onboardingSubhead = qs("onboarding-subhead");
const onboardingNext = qs("onboarding-next");
const onboardingBack = qs("onboarding-back");
const onboardingSkip = qs("onboarding-skip");

const STORAGE_KEY = "hpMealPlannerState";
const SCHEMA_VERSION = 3;

const defaultReplaceFilters = {
  proteinMin: "",
  caloriesMax: "",
  includeTags: "",
  excludeTags: "",
};

const goalPresets = {
  "high-protein": { label: "High protein", proteinMin: 50, caloriesMax: 700 },
  cut: { label: "Cut / lean", proteinMin: 55, caloriesMax: 600 },
  maintain: { label: "Maintain", proteinMin: 45, caloriesMax: 750 },
  bulk: { label: "Lean bulk", proteinMin: 45, caloriesMax: 900 },
};

const getGoalDefaults = (goal) => goalPresets[goal] || goalPresets["high-protein"];

const getDefaultProfile = () => {
  const preset = getGoalDefaults("high-protein");
  return {
    onboardingComplete: false,
    intent: "plan",
    goal: "high-protein",
    proteinLane: "any",
    constraints: {
      proteinMin: preset.proteinMin,
      caloriesMax: preset.caloriesMax,
      includeTags: "",
      excludeTags: "",
    },
    servingsDefault: 1,
    weeksDefault: 1,
  };
};

const normalizeProfile = (raw, { defaultComplete = false } = {}) => {
  const defaults = getDefaultProfile();
  const preset = getGoalDefaults(raw?.goal || defaults.goal);
  const proteinLane = raw?.proteinLane || raw?.proteinType || "any";
  const constraints = {
    proteinMin: Math.max(1, Number(raw?.constraints?.proteinMin ?? raw?.proteinMin ?? preset.proteinMin) || preset.proteinMin),
    caloriesMax: raw?.constraints?.caloriesMax ?? raw?.caloriesMax ?? preset.caloriesMax,
    includeTags: raw?.constraints?.includeTags ?? raw?.dietaryInclude ?? "",
    excludeTags: raw?.constraints?.excludeTags ?? raw?.dietaryExclude ?? "",
  };
  return {
    onboardingComplete: defaultComplete ? true : Boolean(raw?.onboardingComplete),
    intent: raw?.intent || defaults.intent,
    goal: raw?.goal || defaults.goal,
    proteinLane,
    constraints,
    servingsDefault: Math.max(1, Number(raw?.servingsDefault ?? raw?.servings) || defaults.servingsDefault),
    weeksDefault: Math.max(1, Number(raw?.weeksDefault ?? raw?.weeks ?? raw?.days ? Math.ceil(raw.days / 7) : defaults.weeksDefault) || defaults.weeksDefault),
  };
};

const getDefaultState = () => ({
  schemaVersion: SCHEMA_VERSION,
  userProfile: getDefaultProfile(),
  profile: getDefaultProfile(),
  favorites: [],
  plan: {
    weeks: 1,
    days: 7,
    mealsPerDay: 1,
    proteinType: "",
    meals: [],
    schedule: {},
  },
  groceryList: {
    items: {},
    meta: { weeks: 1, proteinType: "", generatedAt: null },
  },
  shopChecklist: {
    checked: {},
  },
  ui: {
    mode: "plan",
    shopView: "edit",
    servingScale: 1,
    replaceFilters: { ...defaultReplaceFilters },
  },
});

let state = getDefaultState();
let currentRecipe = null;
let onboardingStepIndex = 0;
let onboardingAnswers = getDefaultProfile();

const isVisible = (el) => !!el && el.offsetParent !== null && !el.classList.contains("hidden");
const focusPlanCta = () => {
  const target =
    qs("grocery-generate") && isVisible(qs("grocery-generate"))
      ? qs("grocery-generate")
      : qs("plan-to-shop") && isVisible(qs("plan-to-shop"))
        ? qs("plan-to-shop")
        : qs("generate-btn") && isVisible(qs("generate-btn"))
          ? qs("generate-btn")
          : qs("nav-plan");
  if (target) target.focus();
};

const normalizeIngredientName = (name) => (name || "").toLowerCase().trim();
const normalizeKey = (value) =>
  (value || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w|]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/[|]+/g, "|");

const categorizeIngredient = (ingredient) => {
  const t = normalizeIngredientName(typeof ingredient === "string" ? ingredient : ingredient?.name || "");
  const any = (words) => words.some((w) => t.includes(w));
  if (any(["chicken", "turkey", "beef", "bison", "pork", "steak"])) return "Meat";
  if (any(["salmon", "tuna", "shrimp", "cod", "fish", "ahi", "sardine"])) return "Seafood";
  if (any(["egg", "egg white"])) return "Eggs";
  if (any(["yogurt", "cheese", "cheddar", "parmesan", "cottage", "milk"])) return "Dairy";
  if (any(["spinach", "lettuce", "greens", "arugula", "broccoli", "pepper", "onion", "tomato", "zucchini", "asparagus", "cucumber", "radish", "peas", "beans", "cabbage", "cauliflower", "carrot"])) return "Vegetables";
  if (any(["apple", "berries", "berry", "lemon", "lime"])) return "Fruits";
  if (any(["rice", "quinoa", "pasta", "tortilla", "pita", "bread", "farro", "lentil", "wrap", "granola", "oats"])) return "Grains and Legumes";
  if (any(["almond", "walnut", "pumpkin seed", "chia", "flax", "sesame", "seed", "nut"])) return "Nuts and Seeds";
  if (any(["oil", "sauce", "soy", "mustard", "vinegar", "dressing", "brine", "pesto"])) return "Condiments";
  if (any(["garlic", "paprika", "cumin", "chili", "pepper", "salt", "herb", "spice"])) return "Spices";
  return "Pantry";
};

const normalizeIngredient = (ingredient) => {
  if (typeof ingredient === "string") {
    return {
      name: ingredient,
      key: normalizeIngredientName(ingredient),
      display: ingredient,
      qty: 1,
      unit: "",
      category: categorizeIngredient(ingredient),
      hasStructuredQty: false,
      optional: false,
      notes: "",
    };
  }
  if (ingredient && typeof ingredient === "object") {
    const name = ingredient.name || "";
    const qty = ingredient.qty ?? ingredient.quantity ?? 1;
    const unit = ingredient.unit || ingredient.uom || "";
    const displayFallback = [qty, unit, name].filter(Boolean).join(" ").trim() || name;
    return {
      name,
      key: normalizeIngredientName(name),
      display: ingredient.display || displayFallback,
      qty: qty || 1,
      unit,
      category: ingredient.category || categorizeIngredient(name),
      optional: Boolean(ingredient.optional),
      notes: ingredient.notes || "",
      hasStructuredQty: ingredient.qty !== undefined || ingredient.quantity !== undefined,
    };
  }
  return {
    name: "",
    key: "",
    display: "",
    qty: 1,
    unit: "",
    category: "Pantry",
    hasStructuredQty: false,
    optional: false,
    notes: "",
  };
};

const slugify = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const getRecipeId = (recipe) => slugify(recipe?.name || "");
const findRecipeById = (id) => recipes.find((recipe) => getRecipeId(recipe) === id);
const isFavorite = (recipe) => state.favorites.includes(getRecipeId(recipe));

const parseQtyToFloat = (text) => {
  if (!text) return NaN;
  const trimmed = String(text).trim();
  if (!trimmed) return NaN;
  // Match mixed number e.g., "2 1/2"
  const mixedMatch = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)/);
  if (mixedMatch) {
    const whole = Number(mixedMatch[1]);
    const num = Number(mixedMatch[2]);
    const den = Number(mixedMatch[3]) || 1;
    if (Number.isFinite(whole) && Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return whole + num / den;
    }
  }
  const fracMatch = trimmed.match(/^(\d+)\/(\d+)/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]) || 1;
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
  }
  const numMatch = trimmed.match(/^(\d+(\.\d+)?)/);
  if (numMatch) return Number(numMatch[1]);
  return NaN;
};

const roundShoppingQty = (qty) => {
  if (!Number.isFinite(qty)) return qty;
  if (qty < 1) return 1;
  return Math.max(1, Math.round(qty));
};

const detectCondiment = (name) => {
  const text = (name || "").toLowerCase();
  const keywords = [
    "salt",
    "pepper",
    "oil",
    "olive oil",
    "vinegar",
    "soy sauce",
    "ketchup",
    "mustard",
    "mayo",
    "hot sauce",
    "spice",
    "spices",
    "seasoning",
    "paprika",
    "cumin",
    "garlic powder",
    "onion powder",
    "dressing",
    "sauce",
    "condiment",
  ];
  return keywords.some((k) => text.includes(k));
};

const mapEntries = (maybeMap) => (maybeMap instanceof Map ? Array.from(maybeMap.entries()) : Object.entries(maybeMap || {}));

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    return migrateStateIfNeeded(parsed);
  } catch (error) {
    console.warn("Falling back to default state; failed to load persisted state.", error);
    return getDefaultState();
  }
};

const migrateStateIfNeeded = (raw) => {
  if (!raw || typeof raw !== "object") return getDefaultState();
  const version = Number(raw.schemaVersion) || 0;
  if (version === SCHEMA_VERSION) {
    return {
      ...getDefaultState(),
      ...raw,
      profile: normalizeProfile(raw.profile),
      userProfile: normalizeProfile(raw.userProfile || raw.profile),
      ui: { ...getDefaultState().ui, ...(raw.ui || {}) },
      plan: { ...getDefaultState().plan, ...(raw.plan || {}) },
      groceryList: { ...getDefaultState().groceryList, ...(raw.groceryList || {}), items: raw.groceryList?.items || {} },
      shopChecklist: { checked: raw.shopChecklist?.checked || {} },
      favorites: raw.favorites || [],
      schemaVersion: SCHEMA_VERSION,
    };
  }

  const migrated = getDefaultState();
  migrated.favorites = raw.favorites || [];
  migrated.ui.servingScale = raw.servingScale || 1;
  migrated.ui.replaceFilters = { ...defaultReplaceFilters, ...(raw.replaceFilters || {}) };
  migrated.plan = {
    weeks: raw.currentPlan?.weeks || 1,
    days: raw.currentPlan?.weeks ? raw.currentPlan.weeks * 7 : migrated.plan.days,
    mealsPerDay: migrated.plan.mealsPerDay,
    proteinType: raw.currentPlan?.proteinType || "",
    meals: raw.currentPlan?.plan || [],
    schedule: raw.mealSchedule || {},
  };
  migrated.groceryList = buildLegacyGroceryList(raw.currentPlan?.items, raw.cart?.items, migrated.plan);
  migrated.shopChecklist.checked = raw.shopping?.checked || {};
  migrated.profile = normalizeProfile(raw.profile, { defaultComplete: true });
  migrated.userProfile = normalizeProfile(raw.userProfile || raw.profile, { defaultComplete: true });
  return { ...migrated, schemaVersion: SCHEMA_VERSION };
};

const saveState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Failed to persist state.", error);
  }
};

const persistState = () => {
  saveState();
};

const clearPersistedState = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Failed to clear saved state", error);
  }
  window.location.reload();
};

const getPlanFiltersFromProfile = (profile) => {
  const normalized = normalizeProfile(profile);
  const defaults = getGoalDefaults(normalized.goal || "high-protein");
  const proteinMin = Number.isFinite(Number(normalized.constraints?.proteinMin))
    ? Number(normalized.constraints.proteinMin)
    : defaults.proteinMin;
  const caloriesMax =
    normalized.constraints?.caloriesMax === null || normalized.constraints?.caloriesMax === undefined
      ? defaults.caloriesMax
      : Number.isFinite(Number(normalized.constraints?.caloriesMax))
        ? Number(normalized.constraints.caloriesMax)
        : defaults.caloriesMax;
  const includeParts = [];
  if (normalized.constraints?.includeTags) includeParts.push(normalized.constraints.includeTags);
  const includeTags = includeParts.filter(Boolean).join(", ");
  return {
    proteinMin,
    caloriesMax,
    includeTags,
    excludeTags: normalized.constraints?.excludeTags || "",
  };
};

const getActiveProfile = () => normalizeProfile(state.userProfile || state.profile);

const filterRecipesByProfile = (recipeList, profile) => {
  const filters = getPlanFiltersFromProfile(profile);
  const lane = profile?.proteinLane || "any";
  const pool = recipeList.filter((recipe) => {
    const matchesLane = lane === "any" ? true : recipe.type === lane;
    return matchesLane && matchesFilters(recipe, filters);
  });
  return pool;
};

const applyProfileToUI = () => {
  const profile = getActiveProfile();
  if (proteinSelect) proteinSelect.value = profile.proteinLane === "any" ? "" : profile.proteinLane;
  if (proteinSelectPlan) proteinSelectPlan.value = profile.proteinLane === "any" ? "" : profile.proteinLane;
  if (weeksSelect) weeksSelect.value = String(profile.weeksDefault || 1);
};

const updateProfileFromOnboarding = (answers) => {
  const baseProfile = normalizeProfile(state.userProfile);
  const preset = getGoalDefaults(answers.goal || baseProfile.goal);
  const profile = {
    onboardingComplete: true,
    intent: answers.intent || baseProfile.intent,
    goal: answers.goal || baseProfile.goal,
    proteinLane: answers.proteinLane || baseProfile.proteinLane || state.plan.proteinType || proteinSelect?.value || "any",
    constraints: {
      proteinMin: answers.proteinMin || preset.proteinMin,
      caloriesMax: answers.caloriesMax ?? preset.caloriesMax,
      includeTags: answers.dietaryInclude || "",
      excludeTags: answers.dietaryExclude || "",
    },
    servingsDefault: answers.servings || baseProfile.servingsDefault || 1,
    weeksDefault: Math.max(1, Math.ceil((answers.days || 7) / 7)),
  };
  state.userProfile = normalizeProfile(profile);
  state.profile = {
    ...state.profile,
    goal: state.userProfile.goal,
    proteinMin: state.userProfile.constraints.proteinMin,
    caloriesMax: state.userProfile.constraints.caloriesMax,
    dietaryInclude: state.userProfile.constraints.includeTags,
    dietaryExclude: state.userProfile.constraints.excludeTags,
    servings: state.userProfile.servingsDefault,
  };
};

const getPlanConfigFromProfile = (profile) => {
  const days = Math.max(1, Number(profile?.days) || (Number(profile?.weeksDefault || 1) * 7) || 7);
  const mealsPerDay = Math.max(1, Number(profile?.mealsPerDay) || 1);
  const mealCount = days * mealsPerDay;
  const weeks = Math.max(1, Math.ceil(mealCount / 7));
  return { days, mealsPerDay, mealCount, weeks };
};

const syncProfileToState = ({ forceFilters = false } = {}) => {
  state.userProfile = normalizeProfile(state.userProfile || state.profile);
  state.profile = {
    ...normalizeProfile(state.profile),
    goal: state.userProfile.goal,
    proteinMin: state.userProfile.constraints.proteinMin,
    caloriesMax: state.userProfile.constraints.caloriesMax,
    dietaryInclude: state.userProfile.constraints.includeTags,
    dietaryExclude: state.userProfile.constraints.excludeTags,
    servings: state.userProfile.servingsDefault,
  };
  const filtersFromProfile = getPlanFiltersFromProfile(state.userProfile);
  const hasReplaceFilters = Object.values(state.ui?.replaceFilters || {}).some((val) => Boolean(val));
  if (forceFilters || !state.ui?.replaceFilters || (!hasReplaceFilters && state.userProfile.onboardingComplete)) {
    state.ui.replaceFilters = { ...defaultReplaceFilters, ...filtersFromProfile };
  }
  const planWeeks = state.plan.weeks || state.userProfile.weeksDefault || 1;
  state.plan.weeks = planWeeks;
  state.plan.days = state.plan.days || planWeeks * 7;
  state.plan.mealsPerDay = state.plan.mealsPerDay || 1;
  state.ui.servingScale = Number(state.userProfile.servingsDefault) || state.ui.servingScale || 1;
};

const sumMacros = (list) => {
  const totals = { protein: 0, carbs: 0, fat: 0, calories: 0 };
  (list || []).forEach((item) => {
    totals.protein += Number(item?.protein || 0);
    totals.carbs += Number(item?.carbs || 0);
    totals.fat += Number(item?.fat || 0);
    totals.calories += Number(item?.calories || 0);
  });
  return totals;
};

const renderMacroRow = (container, macros, label = "") => {
  if (!container) return;
  container.innerHTML = `
    <div class="macro-row mini">
      ${label ? `<div class="macro mini"><span>Label</span><strong>${label}</strong></div>` : ""}
      <div class="macro mini"><span>Protein</span><strong>${Math.round(macros.protein)} g</strong></div>
      <div class="macro mini"><span>Carbs</span><strong>${Math.round(macros.carbs)} g</strong></div>
      <div class="macro mini"><span>Fat</span><strong>${Math.round(macros.fat)} g</strong></div>
      <div class="macro mini"><span>Calories</span><strong>${Math.round(macros.calories)} kcal</strong></div>
    </div>
  `;
};

const pickRecipe = (proteinType, filters = null) => {
  const baseFilters = filters || {};
  const minProtein = Number.isFinite(Number(baseFilters.proteinMin)) && Number(baseFilters.proteinMin) > 0 ? Number(baseFilters.proteinMin) : 50;
  const planFilters = { ...baseFilters, proteinMin: minProtein };
  const profile = getActiveProfile();
  const filteredPool = filterRecipesByProfile(
    recipes.filter((recipe) => {
      const matchesType = proteinType ? recipe.type === proteinType : true;
      return matchesType && matchesFilters(recipe, planFilters);
    }),
    profile
  );
  const pool = filteredPool.length ? filteredPool : recipes;
  if (!pool.length) return null;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
};

const matchesFilters = (recipe, filters) => {
  if (!recipe) return false;
  const proteinMin = Number(filters.proteinMin) || 0;
  const caloriesMax = Number(filters.caloriesMax) || Infinity;
  const includeTags = (filters.includeTags || "")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const excludeTags = (filters.excludeTags || "")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  if (recipe.protein < proteinMin) return false;
  if (recipe.calories > caloriesMax) return false;
  const tagsLower = (recipe.tags || []).map((t) => t.toLowerCase());
  if (includeTags.length && !includeTags.every((tag) => tagsLower.includes(tag))) return false;
  if (excludeTags.some((tag) => tagsLower.includes(tag))) return false;
  return true;
};

const buildPlan = (weeks, proteinType, options = {}) => {
  const mealsCount = Math.max(1, Number(options.mealCount) || Math.max(1, weeks || 1) * 7);
  const baseFilters = options.filters || {};
  const minProtein = Number.isFinite(Number(baseFilters.proteinMin)) && Number(baseFilters.proteinMin) > 0 ? Number(baseFilters.proteinMin) : 50;
  const planFilters = { ...baseFilters, proteinMin: minProtein };
  const profile = getActiveProfile();
  const filteredPool = recipes.filter((recipe) => {
    const matchesType = proteinType ? recipe.type === proteinType : true;
    return matchesType && matchesFilters(recipe, planFilters);
  });
  const profilePool = filterRecipesByProfile(filteredPool, { ...profile, proteinLane: proteinType || profile.proteinLane });
  const fallbackUsed = !profilePool.length && filteredPool.length;
  const pool = profilePool.length ? profilePool : filteredPool;
  if (!pool.length) return { error: "No recipes available for that protein and filters." };
  if (fallbackUsed && groceryStatus) {
    groceryStatus.textContent = "Not enough recipes matched your profile; using a broader pool.";
  }
  const planMeals = [];
  for (let i = 0; i < mealsCount; i += 1) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    planMeals.push(pick);
  }
  return { meals: planMeals };
};

const aggregateItemsFromPlan = (planMeals) => {
  const items = {};
  (planMeals || []).forEach((recipe) => {
    (recipe.ingredients || []).forEach((ingredient) => {
      const normalized = normalizeIngredient(ingredient);
      const cat = normalized.category || "Pantry";
      const key = normalizeKey(`${cat}|${normalized.display || normalized.name || normalized.key}`);
      const parsedQty = normalized.hasStructuredQty && Number.isFinite(Number(normalized.qty)) ? Number(normalized.qty) : parseQtyToFloat(normalized.display || normalized.name || "");
      const rounded = Number.isFinite(parsedQty) ? roundShoppingQty(parsedQty) : 1;
      const qtyToAdd = Number.isFinite(rounded) ? rounded : 1;
      if (!items[key]) {
        items[key] = {
          key,
          label: normalized.display || normalized.name || key,
          category: cat,
          qty: 0,
          unit: normalized.unit || "",
          note: normalized.notes || "",
          source: "plan",
          omit: detectCondiment(normalized.name || normalized.display || ""),
          order: Object.keys(items).length,
        };
      }
      items[key].qty += qtyToAdd;
    });
  });
  return items;
};

const buildLegacyGroceryList = (legacyItems, legacyCartItems, plan) => {
  const derived = aggregateItemsFromPlan(plan?.meals || plan?.plan || []);
  let order = Object.keys(derived).length;
  const merged = { ...derived };
  mapEntries(legacyItems || {}).forEach(([legacyKey, count]) => {
    const norm = normalizeIngredient(legacyKey);
    const key = normalizeKey(`${norm.category || "Pantry"}|${norm.display || norm.name || legacyKey}`);
    if (!merged[key]) {
      merged[key] = {
        key,
        label: norm.display || norm.name || legacyKey,
        category: norm.category || "Pantry",
        qty: roundShoppingQty(Number(count) || 1),
        unit: norm.unit || "",
        note: "",
        source: "plan",
        omit: detectCondiment(norm.name || norm.display || legacyKey),
        order,
      };
      order += 1;
    }
  });
  mapEntries(legacyCartItems || {}).forEach(([legacyKey, count]) => {
    const norm = normalizeIngredient(legacyKey);
    const key = normalizeKey(`${norm.category || "Pantry"}|${norm.display || norm.name || legacyKey}`);
    merged[key] = {
      key,
      label: norm.display || norm.name || legacyKey,
      category: norm.category || "Pantry",
      qty: Number(count) || 1,
      unit: norm.unit || "",
      note: "",
      source: "custom",
      omit: false,
      order,
    };
    order += 1;
  });
  return {
    items: merged,
    meta: {
      weeks: plan?.weeks || 1,
      proteinType: plan?.proteinType || "",
      generatedAt: null,
    },
  };
};

const mergeGroceryItems = (derivedItems, existingItems) => {
  const merged = {};
  const existingPlanItems = Object.values(existingItems || {}).filter((item) => item.source !== "custom");
  const customItems = Object.values(existingItems || {}).filter((item) => item.source === "custom");
  let orderCounter = 0;

  Object.values(derivedItems || {}).forEach((item) => {
    const match = existingPlanItems.find((entry) => entry.key === item.key);
    merged[item.key] = {
      ...item,
      qty: roundShoppingQty(item.qty || 1),
      note: match?.note || "",
      omit: match?.omit !== undefined ? Boolean(match.omit) : detectCondiment(item.label),
      order: match?.order ?? orderCounter,
    };
    orderCounter += 1;
  });

  customItems.forEach((item) => {
    const safeOrder = Number.isFinite(item.order) ? item.order : orderCounter;
    merged[item.key] = { ...item, order: safeOrder };
    orderCounter = Math.max(orderCounter, safeOrder + 1);
  });

  return merged;
};

const buildGroceryListState = (planMeals, weeks, proteinType, existingItems) => {
  const derivedItems = aggregateItemsFromPlan(planMeals);
  const items = mergeGroceryItems(derivedItems, existingItems);
  return {
    items,
    meta: {
      weeks: weeks || 1,
      proteinType: proteinType || "",
      generatedAt: Date.now(),
    },
  };
};

const getGroceryItemsArray = (includeOmitted = true) => {
  const list = Object.values(state.groceryList.items || {});
  const filtered = includeOmitted ? list : list.filter((item) => !item.omit);
  return filtered.sort((a, b) => {
    const cat = a.category.localeCompare(b.category);
    if (cat !== 0) return cat;
    if (a.order !== b.order) return a.order - b.order;
    return a.label.localeCompare(b.label);
  });
};

const getCurrentGroceryGrouped = () => {
  const items = getGroceryItemsArray(false);
  if (!items.length) return [];
  const grouped = {};
  items.forEach((item) => {
    const cat = item.category || "Other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });
  return Object.keys(grouped)
    .sort()
    .map((cat) => ({
      category: cat,
      items: grouped[cat].sort((a, b) => a.label.localeCompare(b.label)),
    }));
};

const updateFavoriteButton = () => {
  if (!favoriteToggleBtn || !currentRecipe) return;
  favoriteToggleBtn.textContent = isFavorite(currentRecipe) ? "Starred" : "Add favorite";
};

const renderFavoritesList = () => {
  if (!favoritesList) return;
  favoritesList.innerHTML = "";
  const ids = state.favorites || [];
  if (!ids.length) {
    favoritesList.innerHTML = '<p class="hint">No favorites yet. Add some with the star.</p>';
    return;
  }
  ids.forEach((id) => {
    const recipe = recipes.find((r) => getRecipeId(r) === id);
    const row = document.createElement("button");
    row.className = "ghost full favorite-item";
    row.dataset.recipeId = id;
    row.textContent = recipe?.name || id;
    favoritesList.appendChild(row);
  });
};

const updatePlanFavoriteButtons = () => {
  document.querySelectorAll(".fav-row").forEach((btn) => {
    const idx = Number(btn.getAttribute("data-fav-index"));
    const recipe = state.plan.meals[idx];
    if (!recipe) return;
    btn.textContent = isFavorite(recipe) ? "Fav" : "Add";
  });
};

const updateFavoriteUI = () => {
  updateFavoriteButton();
  renderFavoritesList();
  updatePlanFavoriteButtons();
};

const updateReplaceFiltersUI = () => {
  if (!state.ui.replaceFilters) return;
  if (inputProteinMin) inputProteinMin.value = state.ui.replaceFilters.proteinMin || "";
  if (inputCaloriesMax) inputCaloriesMax.value = state.ui.replaceFilters.caloriesMax || "";
  if (inputIncludeTags) inputIncludeTags.value = state.ui.replaceFilters.includeTags || "";
  if (inputExcludeTags) inputExcludeTags.value = state.ui.replaceFilters.excludeTags || "";
};

const buildTag = (label) => {
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = label;
  return tag;
};

const fillList = (el, items) => {
  if (!el) return;
  el.innerHTML = "";
  items.forEach((item) => {
    const node = document.createElement("li");
    const normalized = normalizeIngredient(item);
    const label = normalized.display || normalized.name || String(item);
    const hasStructured = normalized.hasStructuredQty;
    const note = state.ui.servingScale !== 1 && !hasStructured ? " (macros scaled; qty unchanged)" : "";
    node.textContent = label + note;
    el.appendChild(node);
  });
};

const createMealImage = (recipe) => {
  if (!mealCanvas) return "";
  mealCanvas.width = 960;
  mealCanvas.height = 540;
  const ctx = mealCanvas.getContext("2d");
  const width = mealCanvas.width;
  const height = mealCanvas.height;

  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0e2a3d");
  gradient.addColorStop(1, "#0b1c2d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(118, 231, 194, 0.12)";
  ctx.beginPath();
  ctx.arc(width * 0.72, height * 0.28, 160, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(91, 179, 240, 0.18)";
  ctx.beginPath();
  ctx.arc(width * 0.32, height * 0.66, 190, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 34px 'Trebuchet MS', sans-serif";
  ctx.fillText(recipe.name, 32, 60, width - 64);

  ctx.font = "16px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#d3deee";
  ctx.fillText(recipe.description.slice(0, 70) + "...", 32, 92, width - 72);

  const plateX = width / 2;
  const plateY = height / 2 + 24;
  const plateRadius = 150;

  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 22;
  ctx.fillStyle = "#0a151f";
  ctx.beginPath();
  ctx.arc(plateX, plateY + 6, plateRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  const plateGrad = ctx.createRadialGradient(plateX - 30, plateY - 24, 40, plateX, plateY, plateRadius);
  plateGrad.addColorStop(0, "#12344a");
  plateGrad.addColorStop(1, "#0f2638");
  ctx.fillStyle = plateGrad;
  ctx.beginPath();
  ctx.arc(plateX, plateY, plateRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#88f0cb";
  ctx.beginPath();
  ctx.arc(plateX - 32, plateY - 18, 60, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#7cc4f5";
  ctx.beginPath();
  ctx.arc(plateX + 46, plateY + 16, 74, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.beginPath();
  ctx.arc(plateX - 18, plateY + 44, 40, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0c1f30";
  ctx.font = "bold 22px 'Trebuchet MS', sans-serif";
  ctx.fillText(`${recipe.protein}g protein`, 32, height - 64);
  ctx.font = "16px 'Trebuchet MS', sans-serif";
  ctx.fillText(`${recipe.carbs}g carbs`, 32, height - 36);
  ctx.fillText(`${recipe.fat}g fat`, 190, height - 36);
  ctx.fillText(`${recipe.calories} kcal`, 320, height - 36);

  return mealCanvas.toDataURL("image/png");
};

const getRecipeImage = async (recipe) => createMealImage(recipe);

const renderRecipe = async (recipe) => {
  if (!recipe) {
    mealDescription.textContent = "Pick a protein lane to start generating meals.";
    return;
  }
  mealTitle.textContent = recipe.name;
  mealDescription.textContent = recipe.description;

  const macrosMultiplier = state.ui.servingScale || 1;
  const proteinVal = Math.round((recipe.protein || 0) * macrosMultiplier);
  const carbsVal = Math.round((recipe.carbs || 0) * macrosMultiplier);
  const fatVal = Math.round((recipe.fat || 0) * macrosMultiplier);
  const caloriesVal = Math.round((recipe.calories || 0) * macrosMultiplier);

  macroProtein.textContent = `${proteinVal} g`;
  macroCarbs.textContent = `${carbsVal} g`;
  macroFats.textContent = `${fatVal} g`;
  macroCalories.textContent = `${caloriesVal} kcal`;

  tagsWrap.innerHTML = "";
  recipe.tags.forEach((label) => tagsWrap.appendChild(buildTag(label)));

  const scaledIngredients = recipe.ingredients.map((item) => {
    const normalized = normalizeIngredient(item);
    if (normalized.hasStructuredQty && normalized.qty !== null && !Number.isNaN(Number(normalized.qty))) {
      const scaledQty = Number((Number(normalized.qty) * macrosMultiplier).toFixed(2));
      const display = [scaledQty, normalized.unit, normalized.name].filter(Boolean).join(" ").trim();
      return { ...normalized, display };
    }
    return normalized;
  });

  fillList(ingredientsList, scaledIngredients);
  fillList(stepsList, recipe.steps);

  tipBox.textContent = recipe.tip;
  mealImage.src = "";
  mealImage.alt = `${recipe.name} plated`;
  const imgUrl = await getRecipeImage(recipe);
  mealImage.src = imgUrl;
  mealImage.alt = `${recipe.name} plated`;
  updateFavoriteButton();
};

const slugCategory = (cat) => slugify(cat || "pantry");

const renderGroceryPreview = () => {
  if (!groceryCategoriesPreview) return;
  const items = getGroceryItemsArray();
  groceryCategoriesPreview.innerHTML = "";
  if (!items.length) {
    groceryCategoriesPreview.innerHTML = '<p class="hint">Generate a plan to preview groceries.</p>';
    return;
  }
  const grouped = {};
  items.forEach((item) => {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  });
  Object.keys(grouped)
    .sort()
    .forEach((cat) => {
      const list = grouped[cat];
      const card = document.createElement("div");
      card.className = `category-card cat-${slugCategory(cat)}`;
      card.innerHTML = `
        <div class="category-head" data-cat="${cat}">${cat}</div>
        <div class="category-body">
          ${list
            .map(
              (item) => `
                <div class="category-row grocery-item-row ${item.omit ? "have" : ""}" data-ingredient="${item.label.toLowerCase()}">
                  <span class="pill-mini">${item.qty > 1 ? `x${item.qty}` : "x1"}</span>
                  <span>${item.label}${item.note ? ` (${item.note})` : ""}</span>
                </div>
              `
            )
            .join("")}
        </div>
      `;
      groceryCategoriesPreview.appendChild(card);
    });
};

const highlightIngredients = (ingredients) => {
  const set = new Set((ingredients || []).map((ing) => normalizeIngredientName(ing.name || ing)));
  document.querySelectorAll(".grocery-item-row").forEach((row) => {
    const ing = row.getAttribute("data-ingredient");
    if (ing && set.has(ing)) {
      row.classList.add("highlight");
    } else {
      row.classList.remove("highlight");
    }
  });
};

const renderPlanMeta = () => {
  const meals = state.plan.meals || [];
  if (groceryMeta) {
    const weeks = state.plan.weeks || 1;
    const days = state.plan.days || weeks * 7;
    const mealsPerDay = state.plan.mealsPerDay || state.profile?.mealsPerDay || 1;
    const protein = state.plan.proteinType || "mixed";
    const metaBits = [`${weeks} week${weeks > 1 ? "s" : ""}`];
    if (days) metaBits.push(`${days} day${days > 1 ? "s" : ""}`);
    metaBits.push(`${meals.length} meals`);
    if (mealsPerDay) metaBits.push(`${mealsPerDay} per day`);
    metaBits.push(protein);
    groceryMeta.textContent = meals.length ? metaBits.join(" | ") : "";
  }
  if (!meals.length) {
    if (planMacroTotals) planMacroTotals.innerHTML = "";
    if (groceryMacros) groceryMacros.innerHTML = "";
    return;
  }
  const planTotals = sumMacros(meals);
  const dailyAvg = {
    protein: planTotals.protein / meals.length,
    carbs: planTotals.carbs / meals.length,
    fat: planTotals.fat / meals.length,
    calories: planTotals.calories / meals.length,
  };
  renderMacroRow(planMacroTotals, planTotals, "Plan total");
  renderMacroRow(groceryMacros, dailyAvg, "Daily avg");
};

const renderPlanTable = () => {
  if (!groceryPlanList) return;
  groceryPlanList.innerHTML = "";
  const meals = state.plan.meals || [];
  if (!meals.length) {
    groceryPlanList.innerHTML = '<div class="cell" style="grid-column: 1 / -1;">Generate a plan to see meals.</div>';
    return;
  }
  meals.forEach((recipe, idx) => {
    const row = document.createElement("div");
    row.className = "table-row meal-row";
    row.dataset.index = String(idx);
    row.draggable = true;
    row.innerHTML = `
      <div class="cell shrink">${idx + 1}</div>
      <div class="cell meal-link">${recipe.name}</div>
      <div class="cell shrink"><button class="ghost mini fav-row" data-fav-index="${idx}" title="Toggle favorite">${isFavorite(recipe) ? "Fav" : "Add"}</button></div>
      <div class="cell shrink"><button class="ghost mini replace-row" data-replace-index="${idx}" title="Replace meal">Replace</button></div>
    `;
    groceryPlanList.appendChild(row);
  });
};

const renderPlan = () => {
  renderPlanTable();
  renderPlanMeta();
  renderGroceryPreview();
  renderScheduleTotals();
};

const renderStoreProgress = () => {
  if (!storeProgress) return;
  const items = getGroceryItemsArray(false);
  const total = items.length;
  const checked = items.filter((item) => state.shopChecklist.checked[item.key]).length;
  storeProgress.textContent = total ? `${total - checked} remaining / ${total} total` : "No items to shop.";
};

const renderStoreList = () => {
  if (!storeList) return;
  storeList.innerHTML = "";
  const items = getGroceryItemsArray(false);
  if (!items.length) {
    storeList.innerHTML = '<p class="hint">Generate a plan and list to start shopping.</p>';
    renderStoreProgress();
    return;
  }
  const grouped = {};
  items.forEach((item) => {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  });
  Object.keys(grouped)
    .sort()
    .forEach((cat) => {
      const section = document.createElement("div");
      section.className = "store-group";
      const header = document.createElement("div");
      header.className = "store-group-head";
      header.textContent = cat;
      section.appendChild(header);

      const list = document.createElement("div");
      list.className = "store-group-list";
      const remaining = [];
      const completed = [];
      grouped[cat].forEach((item) => {
        const checked = Boolean(state.shopChecklist.checked[item.key]);
        const row = document.createElement("label");
        row.className = `store-item ${checked ? "checked" : ""}`;
        row.setAttribute("data-key", item.key);
        row.innerHTML = `
          <input type="checkbox" ${checked ? "checked" : ""} />
          <span class="store-item-label">${item.label}${item.note ? ` (${item.note})` : ""}</span>
          <span class="pill-mini">${item.qty > 1 ? `x${item.qty}` : "x1"}</span>
        `;
        if (checked) {
          completed.push(row);
        } else {
          remaining.push(row);
        }
      });
      remaining.forEach((row) => list.appendChild(row));
      if (completed.length) {
        const doneHeader = document.createElement("div");
        doneHeader.className = "store-completed-head";
        doneHeader.textContent = `Completed (${completed.length})`;
        list.appendChild(doneHeader);
        completed.forEach((row) => list.appendChild(row));
      }
      section.appendChild(list);
      storeList.appendChild(section);
    });
  renderStoreProgress();
};

const renderGroceryEdit = () => {
  if (!groceryEditList) return;
  const items = getGroceryItemsArray(true);
  groceryEditList.innerHTML = "";
  if (!items.length) {
    groceryEditList.innerHTML = '<p class="hint">No items yet. Generate a plan to auto-fill the list.</p>';
    return;
  }
  const grouped = {};
  items.forEach((item) => {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  });

  const customCount = items.filter((item) => item.source === "custom").length;
  if (cartCount) cartCount.textContent = customCount;

  Object.keys(grouped)
    .sort()
    .forEach((cat) => {
      const card = document.createElement("div");
      card.className = `category-card cat-${slugCategory(cat)}`;
      card.innerHTML = `<div class="category-head" data-cat="${cat}">${cat}</div>`;
      const body = document.createElement("div");
      body.className = "category-body";
      grouped[cat].forEach((item) => {
        const row = document.createElement("div");
        const isCondiment = item.category.toLowerCase() === "condiments" || detectCondiment(item.label);
        row.className = `category-row grocery-edit-row ${item.omit ? "have" : ""} ${isCondiment ? "condiment" : ""}`;
        row.dataset.key = item.key;
        row.dataset.category = item.category;
        row.innerHTML = `
          <div class="row-main">
            <div class="row-line">
              <label class="pill-mini qty-label">
                <input type="number" min="0" class="qty-input" value="${item.qty}" aria-label="Quantity for ${item.label}">
              </label>
              <span class="item-label" ${isCondiment ? 'contenteditable="true" data-editable-label="true"' : ""}>${item.label}</span>
              ${item.source === "custom" ? '<span class="pill-mini ghosty">custom</span>' : ""}
            </div>
            <input class="note-input" type="text" value="${item.note || ""}" placeholder="Notes (optional)" aria-label="Notes for ${item.label}">
          </div>
          <div class="row-actions">
            <button class="ghost mini" data-move="up">Up</button>
            <button class="ghost mini" data-move="down">Down</button>
            <button class="ghost mini have-toggle" data-toggle-have="true">${item.omit ? "Have" : "Need"}</button>
            <button class="ghost mini danger" data-remove="true">Remove</button>
          </div>
        `;
        body.appendChild(row);
      });
      card.appendChild(body);
      groceryEditList.appendChild(card);
    });
};

const renderShopMeta = () => {
  if (!shopMeta) return;
  const { meta } = state.groceryList;
  const totalItems = getGroceryItemsArray(false).length;
  const checked = Object.keys(state.shopChecklist.checked || {}).length;
  shopMeta.textContent = totalItems
    ? `${meta.weeks || 1} week${meta.weeks > 1 ? "s" : ""} - ${state.plan.meals.length} meals - ${totalItems} items - ${checked} checked`
    : "No grocery list yet.";
};

const renderShopViews = () => {
  renderGroceryEdit();
  renderStoreList();
  renderShopMeta();
};

const exportGroceryAsText = () => {
  const grouped = getCurrentGroceryGrouped();
  if (!grouped.length) {
    alert("No grocery items to copy. Generate a plan first.");
    return;
  }
  const lines = ["Grocery List"];
  grouped.forEach((group) => {
    lines.push(`[${group.category}]`);
    group.items.forEach((item) => {
      const qtyPart = item.qty ? ` (${item.qty}${item.unit ? ` ${item.unit}` : ""})` : "";
      lines.push(`- ${item.label}${qtyPart}`);
    });
  });
  const text = lines.join("\n");
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch (error) {
        console.warn("Copy failed", error);
      }
      document.body.removeChild(textarea);
    });
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
    } catch (error) {
      console.warn("Copy failed", error);
    }
    document.body.removeChild(textarea);
  }
  alert("Grocery list copied to clipboard.");
};

const exportGroceryForPrint = () => {
  const grouped = getCurrentGroceryGrouped();
  if (!grouped.length) {
    alert("No grocery items to print. Generate a plan first.");
    return;
  }
  const now = new Date().toLocaleString();
  const html = `
    <html>
      <head>
        <title>Grocery List</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { margin-bottom: 4px; }
          .date { color: #444; margin-top: 0; }
          .cat { margin-top: 16px; }
          ul { margin: 6px 0 0 18px; padding: 0; }
        </style>
      </head>
      <body>
        <h1>Grocery List</h1>
        <p class="date">${now}</p>
        ${grouped
          .map(
            (group) => `
              <div class="cat">
                <strong>${group.category}</strong>
                <ul>
                  ${group.items
                    .map((item) => `<li>${item.label}${item.qty ? ` (${item.qty}${item.unit ? ` ${item.unit}` : ""})` : ""}</li>`)
                    .join("")}
                </ul>
              </div>
            `
          )
          .join("")}
        <script>window.print();</script>
      </body>
    </html>
  `;
  const w = window.open("", "_blank");
  if (w) {
    w.document.write(html);
    w.document.close();
  } else {
    alert("Pop-up blocked. Please allow pop-ups to print.");
  }
};

const exportGroceryAsCsv = () => {
  const grouped = getCurrentGroceryGrouped();
  if (!grouped.length) {
    alert("No grocery items to download. Generate a plan first.");
    return;
  }
  const rows = [["Category", "Item", "Quantity", "Unit", "Notes"]];
  grouped.forEach((group) => {
    group.items.forEach((item) => {
      rows.push([group.category, item.label, item.qty || "", item.unit || "", item.note || ""]);
    });
  });
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "grocery-list.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
const renderCookCard = (label, recipe) => {
  const card = document.createElement("div");
  card.className = "cook-card";
  if (!recipe) {
    card.innerHTML = `<div class="cook-head"><p class="eyebrow">${label}</p><h3>No meal scheduled</h3><p class="hint">Drag meals into the calendar in Plan.</p></div>`;
    return card;
  }
  const macrosMultiplier = state.ui.servingScale || 1;
  const normalizedIngredients = recipe.ingredients.map((item) => {
    const normalized = normalizeIngredient(item);
    if (normalized.hasStructuredQty && normalized.qty !== null && !Number.isNaN(Number(normalized.qty))) {
      const scaledQty = Number((Number(normalized.qty) * macrosMultiplier).toFixed(2));
      const display = [scaledQty, normalized.unit, normalized.name].filter(Boolean).join(" ").trim();
      return { ...normalized, display };
    }
    return normalized;
  });
  const ingredientsHtml = normalizedIngredients
    .map((ing) => `<li>${ing.display || ing.name}${ing.note ? ` (${ing.note})` : ""}</li>`)
    .join("");
  const stepsHtml = recipe.steps.slice(0, 6).map((step) => `<li>${step}</li>`).join("");
  card.innerHTML = `
    <div class="cook-head">
      <p class="eyebrow">${label}</p>
      <h3>${recipe.name}</h3>
      <div class="macro-row mini compact">
        <div class="macro mini"><span>Protein</span><strong>${Math.round(recipe.protein * macrosMultiplier)} g</strong></div>
        <div class="macro mini"><span>Carbs</span><strong>${Math.round(recipe.carbs * macrosMultiplier)} g</strong></div>
        <div class="macro mini"><span>Fat</span><strong>${Math.round(recipe.fat * macrosMultiplier)} g</strong></div>
        <div class="macro mini"><span>Calories</span><strong>${Math.round(recipe.calories * macrosMultiplier)} kcal</strong></div>
      </div>
    </div>
    <div class="cook-body">
      <div>
        <h4>Ingredients</h4>
        <ul class="bullets">${ingredientsHtml}</ul>
      </div>
      <div>
        <h4>Steps</h4>
        <ol class="steps">${stepsHtml}</ol>
      </div>
    </div>
  `;
  return card;
};

const renderCookView = () => {
  if (!cookDays) return;
  cookDays.innerHTML = "";
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const todayKey = formatDateKey(today);
  const tomorrowKey = formatDateKey(tomorrow);

  const pickFromSchedule = (dateKey) => {
    const idx = state.plan.schedule[dateKey];
    if (idx === undefined || idx === null) return null;
    return state.plan.meals[idx] || null;
  };

  const fallbackQueue = state.plan.meals || [];
  const todayRecipe = pickFromSchedule(todayKey) || fallbackQueue[0] || null;
  const tomorrowRecipe = pickFromSchedule(tomorrowKey) || fallbackQueue[1] || null;

  cookDays.appendChild(renderCookCard("Today", todayRecipe));
  cookDays.appendChild(renderCookCard("Tomorrow", tomorrowRecipe));
};

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const buildCalendar = () => {
  if (!calendarDays || !calendarTitle) return;
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = first.getDay();
  const daysInMonth = last.getDate();
  calendarTitle.textContent = today.toLocaleString("default", { month: "long", year: "numeric" });
  calendarDays.innerHTML = "";

  for (let i = 0; i < startDay; i += 1) {
    const pad = document.createElement("div");
    pad.className = "cal-cell pad";
    calendarDays.appendChild(pad);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const cell = document.createElement("div");
    cell.className = "cal-cell droppable";
    cell.dataset.date = formatDateKey(new Date(year, month, d));
    cell.innerHTML = `<div class="cal-date">${d}</div><div class="cal-meal"></div>`;
    calendarDays.appendChild(cell);
  }
};

const renderScheduledMeals = () => {
  if (!calendarDays) return;
  document.querySelectorAll(".cal-cell .cal-meal").forEach((node) => {
    node.textContent = "";
  });
  Object.entries(state.plan.schedule || {}).forEach(([dateKey, idx]) => {
    const cell = calendarDays.querySelector(`[data-date="${dateKey}"]`);
    const recipe = state.plan.meals[Number(idx)];
    if (!cell || !recipe) return;
    const slot = cell.querySelector(".cal-meal");
    if (slot) slot.textContent = recipe.name;
  });
  renderScheduleTotals();
};

const renderScheduleTotals = () => {
  if (!scheduleMacroTotals) return;
  scheduleMacroTotals.innerHTML = "";
  if (!state.plan.meals.length || !Object.keys(state.plan.schedule || {}).length) {
    scheduleMacroTotals.innerHTML = '<p class="hint">No meals scheduled yet.</p>';
    return;
  }
  const byDate = {};
  Object.entries(state.plan.schedule).forEach(([dateKey, idx]) => {
    const recipe = state.plan.meals[Number(idx)];
    if (!recipe) return;
    if (!byDate[dateKey]) byDate[dateKey] = [];
    byDate[dateKey].push(recipe);
  });
  const entries = Object.entries(byDate).sort(([a], [b]) => (a > b ? 1 : -1));
  entries.forEach(([dateKey, list]) => {
    const totals = sumMacros(list);
    const row = document.createElement("div");
    row.className = "macro-row mini";
    row.innerHTML = `
      <div class="macro mini"><span>${dateKey}</span><strong>${list.length} meal${list.length > 1 ? "s" : ""}</strong></div>
      <div class="macro mini"><span>Protein</span><strong>${Math.round(totals.protein)} g</strong></div>
      <div class="macro mini"><span>Carbs</span><strong>${Math.round(totals.carbs)} g</strong></div>
      <div class="macro mini"><span>Fat</span><strong>${Math.round(totals.fat)} g</strong></div>
      <div class="macro mini"><span>Calories</span><strong>${Math.round(totals.calories)} kcal</strong></div>
    `;
    scheduleMacroTotals.appendChild(row);
  });
};

const handleDropMeal = (event) => {
  event.preventDefault();
  const idx = event.dataTransfer?.getData("text/meal-index");
  if (idx === null || idx === undefined || !state.plan.meals) return;
  const recipe = state.plan.meals[Number(idx)];
  if (!recipe) return;
  const cell = event.currentTarget;
  const dateKey = cell.dataset.date;
  state.plan.schedule[dateKey] = Number(idx);
  renderScheduledMeals();
  renderCookView();
  persistState();
};

const bindCalendarDnD = () => {
  document.querySelectorAll(".cal-cell.droppable").forEach((cell) => {
    cell.addEventListener("dragover", (e) => e.preventDefault());
    cell.addEventListener("drop", handleDropMeal);
  });
};

const setMode = (mode, { updateHash = true } = {}) => {
  const nextMode = ["plan", "shop", "cook"].includes(mode) ? mode : "plan";
  state.ui.mode = nextMode;
  if (modePlan) modePlan.classList.toggle("hidden", nextMode !== "plan");
  if (modeShop) modeShop.classList.toggle("hidden", nextMode !== "shop");
  if (modeCook) modeCook.classList.toggle("hidden", nextMode !== "cook");
  navPlan?.classList.toggle("active", nextMode === "plan");
  navShop?.classList.toggle("active", nextMode === "shop");
  navCook?.classList.toggle("active", nextMode === "cook");
  if (updateHash) window.location.hash = `#${nextMode}`;
  if (nextMode === "shop") {
    setShopView(state.ui.shopView || "edit");
    renderShopViews();
  }
  if (nextMode === "cook") renderCookView();
  persistState();
};

const setShopView = (view) => {
  const nextView = view === "shop" ? "shop" : "edit";
  state.ui.shopView = nextView;
  shopEditTab?.classList.toggle("active", nextView === "edit");
  shopChecklistTab?.classList.toggle("active", nextView === "shop");
  if (qs("grocery-edit-view")) qs("grocery-edit-view").classList.toggle("hidden", nextView !== "edit");
  storeModePanel?.classList.toggle("hidden", nextView !== "shop");
  if (nextView === "shop") renderStoreList();
  persistState();
};

const toggleFavorite = (recipe) => {
  if (!recipe) return;
  const id = getRecipeId(recipe);
  if (!id) return;
  if (isFavorite(recipe)) {
    state.favorites = state.favorites.filter((fav) => fav !== id);
  } else {
    state.favorites = [...new Set([...(state.favorites || []), id])];
  }
  persistState();
  updateFavoriteUI();
};

const generatePlanFromProfile = (profile, { messagePrefix = "Plan generated from your setup." } = {}) => {
  const config = getPlanConfigFromProfile(profile);
  const filters = getPlanFiltersFromProfile(profile);
  const lane = profile.proteinLane !== "any" ? profile.proteinLane : "";
  const chosenType = proteinSelectPlan?.value || proteinSelect?.value || state.plan.proteinType || lane;
  const result = buildPlan(config.weeks, chosenType, { mealCount: config.mealCount, filters });
  if (result.error) {
    if (groceryStatus) groceryStatus.textContent = result.error;
    return false;
  }
  state.plan = {
    weeks: config.weeks,
    days: config.days,
    mealsPerDay: config.mealsPerDay,
    proteinType: chosenType,
    meals: result.meals,
    schedule: {},
  };
  state.groceryList = buildGroceryListState(result.meals, config.weeks, chosenType, state.groceryList.items);
  state.shopChecklist.checked = {};
  if (groceryStatus) groceryStatus.textContent = messagePrefix;
  renderPlan();
  renderShopViews();
  renderScheduledMeals();
  bindCalendarDnD();
  updateNextStepUI();
  renderCookView();
  persistState();
  return true;
};

const handleGeneratePlan = () => {
  const profile = getActiveProfile();
  const weeks = Math.max(1, Number(weeksSelect?.value || profile.weeksDefault || 1));
  const mealsPerDay = Math.max(1, Number(state.profile?.mealsPerDay) || 1);
  const mealCount = weeks * 7 * mealsPerDay;
  const chosenType = proteinSelectPlan?.value || proteinSelect?.value || (profile.proteinLane !== "any" ? profile.proteinLane : "");
  const result = buildPlan(weeks, chosenType, { mealCount, filters: getPlanFiltersFromProfile(profile) });
  if (result.error) {
    if (groceryStatus) groceryStatus.textContent = result.error;
    return;
  }
  state.plan = {
    weeks,
    days: weeks * 7,
    mealsPerDay,
    proteinType: chosenType,
    meals: result.meals,
    schedule: {},
  };
  state.groceryList = buildGroceryListState(result.meals, weeks, chosenType, state.groceryList.items);
  state.shopChecklist.checked = {};
  if (groceryStatus) groceryStatus.textContent = "Plan generated. Grocery list updated.";
  state.profile.onboardingComplete = true;
  onboardingAnswers = buildOnboardingAnswers(state.profile);
  renderPlan();
  renderShopViews();
  renderScheduledMeals();
  bindCalendarDnD();
  updateNextStepUI();
  renderCookView();
  persistState();
};

const handleReplaceMeal = (index) => {
  if (!state.plan.meals.length) return;
  const recipe = state.plan.meals[index];
  if (!recipe) return;
  state.ui.replaceFilters = {
    proteinMin: inputProteinMin?.value || "",
    caloriesMax: inputCaloriesMax?.value || "",
    includeTags: inputIncludeTags?.value || "",
    excludeTags: inputExcludeTags?.value || "",
  };
  const pool = recipes.filter((r) => {
    const matchesType = recipe.type ? r.type === recipe.type : true;
    const meetsProtein = r.protein >= 50;
    return matchesType && meetsProtein && matchesFilters(r, state.ui.replaceFilters);
  });
  if (!pool.length) {
    groceryStatus.textContent = "No recipe found matching filters.";
    return;
  }
  const pick = pool[Math.floor(Math.random() * pool.length)];
  state.plan.meals[index] = pick;
  state.groceryList = buildGroceryListState(state.plan.meals, state.plan.weeks, state.plan.proteinType, state.groceryList.items);
  groceryStatus.textContent = `Replaced meal #${index + 1} with ${pick.name}.`;
  renderPlan();
  renderShopViews();
  renderScheduledMeals();
  persistState();
  updateFavoriteUI();
};

const updateQty = (key, value) => {
  const parsed = Number(value);
  const qty = Number.isFinite(parsed) ? roundShoppingQty(parsed) : 0;
  if (!state.groceryList.items[key]) return;
  state.groceryList.items[key].qty = qty;
  persistState();
  renderStoreProgress();
};

const updateNote = (key, note) => {
  if (!state.groceryList.items[key]) return;
  state.groceryList.items[key].note = note;
  persistState();
  renderShopMeta();
};

const toggleHave = (key) => {
  if (!state.groceryList.items[key]) return;
  state.groceryList.items[key].omit = !state.groceryList.items[key].omit;
  if (state.groceryList.items[key].omit) {
    delete state.shopChecklist.checked[key];
  }
  persistState();
  renderGroceryEdit();
  renderStoreList();
};

const removeItem = (key) => {
  delete state.groceryList.items[key];
  delete state.shopChecklist.checked[key];
  persistState();
  renderShopViews();
};

const moveItem = (key, direction) => {
  const item = state.groceryList.items[key];
  if (!item) return;
  const items = getGroceryItemsArray(true).filter((entry) => entry.category === item.category);
  const idx = items.findIndex((entry) => entry.key === key);
  if (idx === -1) return;
  const swapWith = direction === "up" ? idx - 1 : idx + 1;
  if (swapWith < 0 || swapWith >= items.length) return;
  const target = items[swapWith];
  const tempOrder = item.order;
  item.order = target.order;
  target.order = tempOrder;
  state.groceryList.items[item.key] = item;
  state.groceryList.items[target.key] = target;
  persistState();
  renderGroceryEdit();
};

const addCustomItem = () => {
  const name = (customItemName?.value || "").trim();
  if (!name) return;
  const category = (customItemCategory?.value || "Pantry").trim() || "Pantry";
  const qty = roundShoppingQty(Number(customItemQty?.value) || 1);
  const note = (customItemNotes?.value || "").trim();
  const baseKey = normalizeKey(`${category}|${name}`);
  let key = baseKey;
  const existingKeys = new Set(Object.keys(state.groceryList.items || {}));
  while (existingKeys.has(key)) {
    key = `${baseKey}-${Math.random().toString(36).slice(2, 6)}`;
  }
  const order = Object.keys(state.groceryList.items || {}).length + 1;
  state.groceryList.items[key] = {
    key,
    label: name,
    category,
    qty,
    unit: "",
    note,
    source: "custom",
    omit: detectCondiment(name),
    order,
  };
  if (customItemName) customItemName.value = "";
  if (customItemNotes) customItemNotes.value = "";
  if (customItemQty) customItemQty.value = "1";
  persistState();
  renderShopViews();
};

const buildOnboardingAnswers = (profile) => {
  const normalized = normalizeProfile(profile);
  const days = profile?.days || normalized.days || normalized.weeksDefault * 7 || 7;
  const mealsPerDay = profile?.mealsPerDay || 1;
  const daysChoice = ["1", "3", "5", "7"].includes(String(days)) ? String(days) : "custom";
  return { ...normalized, days, mealsPerDay, daysChoice, customDays: days };
};

const isChoiceActive = (field, value) => {
  if (field === "days") {
    const chosen = onboardingAnswers.daysChoice || (["1", "3", "5", "7"].includes(String(onboardingAnswers.days)) ? String(onboardingAnswers.days) : "custom");
    return String(chosen) === String(value);
  }
  return String(onboardingAnswers[field]) === String(value);
};

const renderChoiceButton = (field, value, label, description = "") => {
  const active = isChoiceActive(field, value) ? "active" : "";
  return `
    <button type="button" class="choice-btn ${active}" data-choice="true" data-field="${field}" data-value="${value}">
      <span class="choice-label">${label}</span>
      ${description ? `<span class="choice-desc">${description}</span>` : ""}
    </button>
  `;
};

const renderIntentStep = () => `
  <p class="hint">We'll route you to the right lane after setup.</p>
  <div class="choice-grid">
    ${renderChoiceButton("intent", "plan", "Plan", "Generate a plan first")}
    ${renderChoiceButton("intent", "shop", "Shop", "Build a list and go to Shop")}
    ${renderChoiceButton("intent", "ideas", "Ideas", "Browse recipes before planning")}
  </div>
`;

const renderTimeStep = () => {
  const customActive = isChoiceActive("days", "custom");
  const customValue = onboardingAnswers.customDays || onboardingAnswers.days || 7;
  return `
    <div class="stack">
      <p class="eyebrow">How many days?</p>
      <div class="choice-grid">
        ${renderChoiceButton("days", "1", "1 day")}
        ${renderChoiceButton("days", "3", "3 days")}
        ${renderChoiceButton("days", "5", "5 days")}
        ${renderChoiceButton("days", "7", "7 days")}
        ${renderChoiceButton("days", "custom", "Custom")}
      </div>
      <label class="field inline ${customActive ? "" : "disabled"}">
        <span>Custom days</span>
        <input data-field="customDays" type="number" min="1" max="30" value="${customValue}" ${customActive ? "" : "disabled"}>
      </label>
    </div>
    <div class="stack">
      <p class="eyebrow">Meals per day</p>
      <div class="choice-grid">
        ${renderChoiceButton("mealsPerDay", "1", "1 meal")}
        ${renderChoiceButton("mealsPerDay", "2", "2 meals")}
        ${renderChoiceButton("mealsPerDay", "3", "3 meals")}
      </div>
    </div>
  `;
};

const renderGoalStep = () => {
  const preset = getGoalDefaults(onboardingAnswers.goal);
  const caloriesVal = onboardingAnswers.caloriesMax || preset.caloriesMax;
  const caloriesDisplay = caloriesVal ? `${caloriesVal} kcal` : "--";
  return `
    <p class="hint">Goal sets default macro filters for plan + replace.</p>
    <div class="choice-grid">
      ${Object.entries(goalPresets)
        .map(([key, info]) => renderChoiceButton("goal", key, info.label, `${info.proteinMin}g protein min${info.caloriesMax ? `, ${info.caloriesMax} kcal max` : ""}`))
        .join("")}
    </div>
    <p class="eyebrow" style="margin-top:4px;">Protein lane</p>
    <div class="choice-grid">
      ${renderChoiceButton("proteinLane", "any", "Any protein")}
      ${renderChoiceButton("proteinLane", "chicken", "Chicken")}
      ${renderChoiceButton("proteinLane", "fish", "Fish/Seafood")}
      ${renderChoiceButton("proteinLane", "meat", "Red meat")}
    </div>
    <div class="macro-row mini compact">
      <div class="macro mini"><span>Protein min</span><strong>${onboardingAnswers.proteinMin || preset.proteinMin} g</strong></div>
      <div class="macro mini"><span>Calories max</span><strong>${caloriesDisplay}</strong></div>
    </div>
  `;
};

const renderDietStep = () => `
  <div class="stack">
    <p class="eyebrow">Dietary tags</p>
    <div class="split">
      <label class="field">
        <span>Include (comma list)</span>
        <input data-field="dietaryInclude" type="text" placeholder="low carb, grill" value="${onboardingAnswers.dietaryInclude || ""}">
      </label>
      <label class="field">
        <span>Exclude (comma list)</span>
        <input data-field="dietaryExclude" type="text" placeholder="dairy, spicy" value="${onboardingAnswers.dietaryExclude || ""}">
      </label>
    </div>
    <p class="hint">Tags match recipe labels (quick, low carb, sheet pan, etc.).</p>
  </div>
`;

const renderPrepStep = () => `
  <div class="stack">
    <label class="field inline">
      <span>Max cook time (minutes)</span>
      <input data-field="cookTimeMax" type="number" min="10" max="120" value="${onboardingAnswers.cookTimeMax || 30}">
    </label>
    <div>
      <p class="eyebrow">How many meals per cook?</p>
      <div class="choice-grid">
        ${renderChoiceButton("servings", "1", "1 person")}
        ${renderChoiceButton("servings", "2", "2 persons")}
        ${renderChoiceButton("servings", "3", "3 persons")}
        ${renderChoiceButton("servings", "4", "4 persons")}
      </div>
    </div>
  </div>
  <p class="hint">We'll scale macros, grocery list, and cook cards to this cook size.</p>
`;

const renderReviewStep = () => {
  const config = getPlanConfigFromProfile(onboardingAnswers);
  const preset = getGoalDefaults(onboardingAnswers.goal);
  const caloriesVal = onboardingAnswers.caloriesMax || preset.caloriesMax;
  const caloriesDisplay = caloriesVal ? `${caloriesVal} kcal` : "--";
  const includeTags = onboardingAnswers.dietaryInclude || "None";
  const excludeTags = onboardingAnswers.dietaryExclude || "none";
  const intentCopy =
    onboardingAnswers.intent === "shop"
      ? "Generate a plan + grocery list, then open Shop."
      : onboardingAnswers.intent === "ideas"
        ? "Stay in Plan with the generator pre-filtered for ideas."
        : "Generate a plan and stay in Plan.";
  return `
    <div class="pill-row">
      <span class="pill-mini ghosty">${config.days} days</span>
      <span class="pill-mini ghosty">${config.mealsPerDay} meal(s)/day</span>
      <span class="pill-mini ghosty">${config.mealCount} total meals</span>
      <span class="pill-mini ghosty">Cook for: ${onboardingAnswers.servings || 1} person(s)</span>
      <span class="pill-mini ghosty">Cook time <= ${onboardingAnswers.cookTimeMax || 30}m</span>
    </div>
    <div class="macro-row mini compact">
      <div class="macro mini"><span>Goal</span><strong>${goalPresets[onboardingAnswers.goal]?.label || onboardingAnswers.goal}</strong></div>
      <div class="macro mini"><span>Protein min</span><strong>${onboardingAnswers.proteinMin || preset.proteinMin} g</strong></div>
      <div class="macro mini"><span>Calories max</span><strong>${caloriesDisplay}</strong></div>
      <div class="macro mini"><span>Tags</span><strong>${onboardingAnswers.dietaryInclude || onboardingAnswers.dietaryExclude ? `${includeTags} / -${excludeTags}` : "None"}</strong></div>
    </div>
    <p class="hint">${intentCopy}</p>
  `;
};

const onboardingSteps = [
  { key: "intent", title: "Pick your flow", description: "We'll start you on Plan, Shop, or ideas.", render: renderIntentStep },
  { key: "time", title: "Sizing", description: "How many days and meals should we plan for?", render: renderTimeStep },
  { key: "goal", title: "Goal + macros", description: "Set the default macro floor/ceiling.", render: renderGoalStep },
  { key: "diet", title: "Dietary tags", description: "Include or exclude tags that matter.", render: renderDietStep },
  { key: "prep", title: "Cook + servings", description: "Speed + batch size preferences.", render: renderPrepStep },
  { key: "review", title: "Review", description: "Confirm and jump into the right lane.", render: renderReviewStep },
];

const isOnboardingStepValid = () => {
  const step = onboardingSteps[onboardingStepIndex];
  if (!step) return false;
  if (step.key === "intent") return Boolean(onboardingAnswers.intent);
  if (step.key === "time") return onboardingAnswers.days > 0 && onboardingAnswers.mealsPerDay > 0;
  if (step.key === "goal") return Boolean(onboardingAnswers.goal) && onboardingAnswers.proteinMin > 0;
  if (step.key === "prep") return onboardingAnswers.servings > 0 && onboardingAnswers.cookTimeMax > 0;
  return true;
};

const syncOnboardingInputs = () => {
  if (!onboardingBody) return;
  const includeInput = onboardingBody.querySelector('[data-field="dietaryInclude"]');
  const excludeInput = onboardingBody.querySelector('[data-field="dietaryExclude"]');
  const cookTimeInput = onboardingBody.querySelector('[data-field="cookTimeMax"]');
  const servingsInput = onboardingBody.querySelector('[data-field="servings"]');
  const customDaysInput = onboardingBody.querySelector('[data-field="customDays"]');
  if (includeInput) onboardingAnswers.dietaryInclude = includeInput.value;
  if (excludeInput) onboardingAnswers.dietaryExclude = excludeInput.value;
  if (cookTimeInput) onboardingAnswers.cookTimeMax = Math.max(5, Number(cookTimeInput.value) || onboardingAnswers.cookTimeMax);
  if (servingsInput) onboardingAnswers.servings = Math.max(1, Number(servingsInput.value) || onboardingAnswers.servings);
  if (customDaysInput && !customDaysInput.disabled) {
    const customVal = Math.max(1, Number(customDaysInput.value) || onboardingAnswers.customDays || 1);
    onboardingAnswers.customDays = customVal;
    onboardingAnswers.days = customVal;
    onboardingAnswers.daysChoice = "custom";
  }
};

const updateOnboardingButtons = () => {
  if (!onboardingNext || !onboardingBack || !onboardingProgress) return;
  const isLast = onboardingStepIndex === onboardingSteps.length - 1;
  const intent = onboardingAnswers.intent || "plan";
  onboardingNext.textContent =
    isLast && intent === "shop" ? "Finish and go to Shop" : isLast && intent === "ideas" ? "Finish and browse ideas" : isLast ? "Finish and plan" : "Next";
  onboardingBack.disabled = onboardingStepIndex === 0;
  onboardingProgress.textContent = `Step ${onboardingStepIndex + 1}/${onboardingSteps.length}`;
  onboardingNext.disabled = !isOnboardingStepValid();
};

const renderOnboardingStep = () => {
  const step = onboardingSteps[onboardingStepIndex];
  if (!onboarding || !onboardingBody || !step) return;
  onboardingTitle.textContent = step.title;
  onboardingSubhead.textContent = step.description;
  onboardingBody.innerHTML = step.render();
  updateOnboardingButtons();
};

const setOnboardingChoice = (field, value) => {
  if (field === "days") {
    if (value === "custom") {
      onboardingAnswers.daysChoice = "custom";
      onboardingAnswers.days = onboardingAnswers.customDays || onboardingAnswers.days || 7;
    } else {
      const num = Math.max(1, Number(value));
      onboardingAnswers.daysChoice = value;
      onboardingAnswers.days = num;
      onboardingAnswers.customDays = num;
    }
    return;
  }
  if (field === "mealsPerDay") {
    onboardingAnswers.mealsPerDay = Math.max(1, Number(value) || 1);
    return;
  }
  if (field === "goal") {
    onboardingAnswers.goal = value;
    const preset = getGoalDefaults(value);
    onboardingAnswers.proteinMin = preset.proteinMin;
    onboardingAnswers.caloriesMax = preset.caloriesMax;
    return;
  }
  if (field === "servings") {
    onboardingAnswers.servings = Math.max(1, Number(value) || 1);
    return;
  }
  if (field === "proteinLane") {
    onboardingAnswers.proteinLane = value;
    return;
  }
  if (field === "intent") {
    onboardingAnswers.intent = value;
  }
};

const handleOnboardingInput = (event) => {
  const field = event.target.getAttribute("data-field");
  if (!field) return;
  if (field === "dietaryInclude" || field === "dietaryExclude") {
    onboardingAnswers[field] = event.target.value;
  }
  if (field === "cookTimeMax") {
    onboardingAnswers.cookTimeMax = Math.max(5, Number(event.target.value) || onboardingAnswers.cookTimeMax);
  }
  if (field === "customDays") {
    onboardingAnswers.customDays = Math.max(1, Number(event.target.value) || onboardingAnswers.customDays || 1);
    onboardingAnswers.days = onboardingAnswers.customDays;
    onboardingAnswers.daysChoice = "custom";
  }
  updateOnboardingButtons();
};

const closeOnboarding = () => {
  focusPlanCta();
  if (onboarding) {
    onboarding.classList.add("hidden");
    onboarding.setAttribute("aria-hidden", "true");
    onboarding.setAttribute("inert", "true");
  }
  document.body.classList.remove("modal-open");
  onboardingStepIndex = 0;
};

const startOnboarding = ({ resetAnswers = false } = {}) => {
  onboardingAnswers = buildOnboardingAnswers(resetAnswers ? getDefaultProfile() : state.userProfile || state.profile);
  onboardingStepIndex = 0;
  if (onboarding) {
    onboarding.classList.remove("hidden");
    onboarding.setAttribute("aria-hidden", "false");
    onboarding.removeAttribute("inert");
  }
  if (profileEditor) profileEditor.classList.add("hidden");
  document.body.classList.add("modal-open");
  renderOnboardingStep();
};

const prepareIdeasFlow = () => {
  const filters = getPlanFiltersFromProfile(getActiveProfile());
  state.ui.replaceFilters = { ...defaultReplaceFilters, ...filters };
  updateReplaceFiltersUI();
  setMode("plan");
  const initialType = proteinSelect?.value || state.plan.proteinType || "";
  const suggested = pickRecipe(initialType, filters) || pickRecipe("", filters);
  if (suggested) {
    if (proteinSelect) proteinSelect.value = suggested.type || "";
    currentRecipe = suggested;
    renderRecipe(suggested);
    mealDescription.textContent = "Ideas pulled from your setup. Hit randomize for more.";
  } else if (groceryStatus) {
    groceryStatus.textContent = "No recipes matched your filters. Loosen include/exclude tags.";
  }
  updateNextStepUI();
  const generator = qs("generator");
  if (generator?.scrollIntoView) {
    generator.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

const completeOnboarding = () => {
  syncOnboardingInputs();
  updateProfileFromOnboarding(onboardingAnswers);
  state.profile.days = onboardingAnswers.days;
  state.profile.mealsPerDay = onboardingAnswers.mealsPerDay;
  onboardingAnswers = buildOnboardingAnswers(state.profile);
  syncProfileToState({ forceFilters: true });
  applyProfileToUI();
  if (servingSelect) servingSelect.value = String(state.ui.servingScale || 1);
  if (cookServingSelect) cookServingSelect.value = String(state.ui.servingScale || 1);
  persistState();
  const intent = state.userProfile.intent || "plan";
  let generated = false;
  try {
    generated =
      intent === "ideas"
        ? false
        : generatePlanFromProfile(state.profile, { messagePrefix: "Plan + grocery list generated from setup." });
  } catch (error) {
    console.warn("Failed to generate from onboarding.", error);
  }
  closeOnboarding();
  if (!generated && intent !== "ideas" && groceryStatus) {
    groceryStatus.textContent = "No recipes matched your setup. Loosen filters.";
  }
  if (intent === "shop" && generated) {
    setMode("shop");
    setShopView("edit");
  } else {
    setMode("plan");
  }
  if (intent === "ideas") {
    prepareIdeasFlow();
  }
  updateNextStepUI();
  renderProfileSummary();
};

const skipOnboarding = () => {
  state.userProfile = normalizeProfile(state.userProfile);
  state.userProfile.onboardingComplete = true;
  state.profile = { ...state.profile, onboardingComplete: true };
  onboardingAnswers = buildOnboardingAnswers(state.userProfile);
  syncProfileToState({ forceFilters: true });
  applyProfileToUI();
  persistState();
  closeOnboarding();
  hydrateUIFromState();
  updateNextStepUI();
  renderProfileSummary();
};

const updateNextStepUI = () => {
  if (!state.userProfile?.onboardingComplete) {
    if (nextStepBtn) nextStepBtn.classList.add("hidden");
    if (nextStepMessage) nextStepMessage.textContent = "Finish setup to size your plan and list.";
    if (navHint) navHint.textContent = "Walk through setup to land in Plan, Shop, or ideas.";
    return;
  }
  const hasPlan = state.plan.meals.length > 0;
  if (nextStepBtn) nextStepBtn.classList.toggle("hidden", !hasPlan);
  if (nextStepMessage) {
    if (hasPlan) {
      nextStepMessage.textContent = "Plan ready. Head to Shop when you are at the store.";
    } else if (state.profile?.intent === "ideas") {
      nextStepMessage.textContent = "Browse ideas in the generator, then drop meals into your plan.";
    } else {
      nextStepMessage.textContent = "Generate a plan in under 2 minutes, then start shopping.";
    }
  }
  if (navHint) navHint.textContent = hasPlan ? "Plan is set. Grocery list is synced to Shop." : "Land on Plan, generate, then head to Shop.";
};

const renderProfileSummary = () => {
  if (!profileSummary) return;
  const profile = getActiveProfile();
  const goalLabel = goalPresets[profile.goal]?.label || profile.goal;
  const laneLabel = profile.proteinLane === "any" ? "Any protein" : profile.proteinLane;
  profileSummary.innerHTML = `
    <span>Goal: ${goalLabel}</span>
    <span>Protein: ${laneLabel}</span>
    <span>Min Protein: ${profile.constraints.proteinMin || 50}g</span>
    <span>Weeks: ${profile.weeksDefault || 1}</span>
  `;
};

const hydrateUIFromState = () => {
  syncProfileToState();
  const profile = getActiveProfile();
  const lane = state.plan.proteinType || (profile.proteinLane === "any" ? "" : profile.proteinLane);
  if (proteinSelect) proteinSelect.value = lane;
  if (proteinSelectPlan) proteinSelectPlan.value = lane;
  if (weeksSelect) weeksSelect.value = String(state.plan.weeks || profile.weeksDefault || 1);
  if (servingSelect) servingSelect.value = String(state.ui.servingScale || profile.servingsDefault || 1);
  if (cookServingSelect) cookServingSelect.value = String(state.ui.servingScale || profile.servingsDefault || 1);
  updateReplaceFiltersUI();
  if (profileEditorGoal) profileEditorGoal.value = profile.goal || "high-protein";
  if (profileEditorLane) profileEditorLane.value = profile.proteinLane || "any";
  if (profileEditorProteinMin) profileEditorProteinMin.value = profile.constraints?.proteinMin || 50;
  if (profileEditorWeeks) profileEditorWeeks.value = String(profile.weeksDefault || 1);
  renderPlan();
  renderShopViews();
  renderScheduledMeals();
  updateFavoriteUI();
  updateNextStepUI();
  renderCookView();
  renderProfileSummary();
};

const handleHashChange = () => {
  const mode = window.location.hash.replace("#", "");
  if (["plan", "shop", "cook"].includes(mode)) {
    setMode(mode, { updateHash: false });
  }
};

const init = () => {
  state = loadState();
  onboardingAnswers = buildOnboardingAnswers(state.userProfile || state.profile);
  syncProfileToState({ forceFilters: state.profile.onboardingComplete });
  buildCalendar();
  bindCalendarDnD();
  hydrateUIFromState();
  const startingMode = window.location.hash.replace("#", "") || state.ui.mode || "plan";
  setMode(startingMode, { updateHash: false });

  if (!state.userProfile.onboardingComplete) {
    startOnboarding();
  }

  if (!state.plan.meals.length && proteinSelect) {
    const profile = getActiveProfile();
    const lane = profile.proteinLane !== "any" ? profile.proteinLane : "chicken";
    proteinSelect.value = lane;
    generateBtn.disabled = false;
  }
  if (!currentRecipe) {
    const profile = getActiveProfile();
    const filters = getPlanFiltersFromProfile(profile);
    const lane = proteinSelect?.value || (profile.proteinLane !== "any" ? profile.proteinLane : "chicken");
    currentRecipe = pickRecipe(lane, filters) || pickRecipe("", filters);
    if (currentRecipe) renderRecipe(currentRecipe);
  }
};

onboardingBody?.addEventListener("click", (event) => {
  const choice = event.target.closest("[data-choice]");
  if (!choice) return;
  const field = choice.getAttribute("data-field");
  const value = choice.getAttribute("data-value");
  if (!field) return;
  setOnboardingChoice(field, value);
  renderOnboardingStep();
});

onboardingBody?.addEventListener("input", (event) => {
  handleOnboardingInput(event);
});

onboardingNext?.addEventListener("click", () => {
  syncOnboardingInputs();
  if (!isOnboardingStepValid()) return;
  const isLast = onboardingStepIndex === onboardingSteps.length - 1;
  if (isLast) {
    completeOnboarding();
  } else {
    onboardingStepIndex = Math.min(onboardingSteps.length - 1, onboardingStepIndex + 1);
    renderOnboardingStep();
  }
});

onboardingBack?.addEventListener("click", () => {
  onboardingStepIndex = Math.max(0, onboardingStepIndex - 1);
  renderOnboardingStep();
});

onboardingSkip?.addEventListener("click", () => {
  skipOnboarding();
});

retakeSetupBtn?.addEventListener("click", () => {
  state.profile.onboardingComplete = false;
  persistState();
  startOnboarding();
  updateNextStepUI();
});

profileEditBtn?.addEventListener("click", () => {
  if (profileEditor) {
    profileEditor.classList.toggle("hidden");
  } else {
    startOnboarding();
  }
});

navPlan?.addEventListener("click", () => setMode("plan"));
navShop?.addEventListener("click", () => setMode("shop"));
navCook?.addEventListener("click", () => setMode("cook"));
window.addEventListener("hashchange", handleHashChange);

generateBtn?.addEventListener("click", async () => {
  const chosenType = proteinSelect?.value || null;
  if (!chosenType) {
    mealDescription.textContent = "Pick a protein lane to start generating meals.";
    return;
  }
  const filters = getPlanFiltersFromProfile(getActiveProfile());
  currentRecipe = pickRecipe(chosenType, filters);
  if (!currentRecipe) {
    mealDescription.textContent = "No recipes matched your filters. Loosen include/exclude tags.";
    return;
  }
  generateBtn.disabled = true;
  await renderRecipe(currentRecipe);
  generateBtn.disabled = false;
});

proteinSelect?.addEventListener("change", () => {
  const hasSelection = Boolean(proteinSelect.value);
  generateBtn.disabled = !hasSelection;
  if (hasSelection) {
    mealDescription.textContent = `Locked on ${proteinSelect.value}. Hit randomize for a fresh plate.`;
  } else {
    mealDescription.textContent = "Pick a protein lane to start generating meals.";
  }
});

servingSelect?.addEventListener("change", async (event) => {
  const value = Number(event.target.value) || 1;
  state.ui.servingScale = value;
  persistState();
  if (currentRecipe) {
    await renderRecipe(currentRecipe);
  }
  renderCookView();
});

cookServingSelect?.addEventListener("change", async (event) => {
  const value = Number(event.target.value) || 1;
  state.ui.servingScale = value;
  persistState();
  if (currentRecipe) await renderRecipe(currentRecipe);
  renderCookView();
});

favoriteToggleBtn?.addEventListener("click", () => {
  toggleFavorite(currentRecipe);
});

favoritesList?.addEventListener("click", async (event) => {
  const btn = event.target.closest(".favorite-item");
  if (!btn) return;
  const id = btn.getAttribute("data-recipe-id");
  const recipe = findRecipeById(id);
  if (!recipe) {
    if (favoritesStatus) favoritesStatus.textContent = "Recipe not found in data.";
    return;
  }
  if (proteinSelect) proteinSelect.value = recipe.type || "";
  currentRecipe = recipe;
  await renderRecipe(recipe);
  setMode("plan");
  if (favoritesStatus) favoritesStatus.textContent = `Loaded favorite: ${recipe.name}`;
});

groceryPlanList?.addEventListener("click", (event) => {
  const row = event.target.closest(".meal-row");
  if (!row || !state.plan.meals.length) return;
  const favBtn = event.target.closest("[data-fav-index]");
  if (favBtn) {
    const idx = Number(favBtn.getAttribute("data-fav-index"));
    const recipe = state.plan.meals[idx];
    if (!recipe) return;
    toggleFavorite(recipe);
    favBtn.textContent = isFavorite(recipe) ? "Fav" : "Add";
    return;
  }
  const replaceBtn = event.target.closest("[data-replace-index]");
  if (replaceBtn) {
    const idx = Number(replaceBtn.getAttribute("data-replace-index"));
    handleReplaceMeal(idx);
    return;
  }
  const idx = Number(row.dataset.index);
  const recipe = state.plan.meals[idx];
  if (!recipe) return;
  highlightIngredients(recipe.ingredients);
  renderMacroRow(groceryMacros, {
    protein: recipe.protein,
    carbs: recipe.carbs,
    fat: recipe.fat,
    calories: recipe.calories,
  });
  groceryStatus.textContent = `Highlighting items for: ${recipe.name}`;
});

groceryPlanList?.addEventListener("dragstart", (event) => {
  const row = event.target.closest(".meal-row");
  if (!row) return;
  event.dataTransfer?.setData("text/meal-index", row.dataset.index || "");
});

const handleGroceryExportClick = (type) => {
  if (type === "copy") exportGroceryAsText();
  if (type === "print") exportGroceryForPrint();
  if (type === "csv") exportGroceryAsCsv();
};

groceryCopyBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    handleGroceryExportClick("copy");
  })
);
groceryPrintBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    handleGroceryExportClick("print");
  })
);
groceryCsvBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    handleGroceryExportClick("csv");
  })
);

document.getElementById("grocery-plan")?.addEventListener("dragover", (event) => {
  event.preventDefault();
});

document.getElementById("grocery-plan")?.addEventListener("drop", (event) => {
  event.preventDefault();
  const fromIdx = Number(event.dataTransfer?.getData("text/meal-index"));
  const targetRow = event.target.closest(".meal-row");
  if (!targetRow) return;
  const toIdx = Number(targetRow.dataset.index);
  const meals = state.plan.meals;
  if (Number.isNaN(fromIdx) || Number.isNaN(toIdx) || !meals[fromIdx] || !meals[toIdx]) return;
  const [moved] = meals.splice(fromIdx, 1);
  meals.splice(toIdx, 0, moved);
  state.plan.meals = meals;
  state.groceryList = buildGroceryListState(meals, state.plan.weeks, state.plan.proteinType, state.groceryList.items);
  renderPlan();
  renderShopViews();
  persistState();
});

document.getElementById("grocery-categories")?.addEventListener("click", (event) => {
  const head = event.target.closest(".category-head");
  if (head) {
    const card = head.parentElement;
    card?.classList.toggle("collapsed");
  }
});

document.getElementById("grocery-edit-list")?.addEventListener("input", (event) => {
  const row = event.target.closest(".grocery-edit-row");
  if (!row) return;
  const key = row.dataset.key;
  if (!key) return;
  if (event.target.classList.contains("qty-input")) {
    updateQty(key, event.target.value);
  }
  if (event.target.classList.contains("note-input")) {
    updateNote(key, event.target.value);
  }
  if (event.target.dataset.editableLabel) {
    const nextLabel = (event.target.textContent || "").trim();
    if (state.groceryList.items[key] && nextLabel) {
      state.groceryList.items[key].label = nextLabel;
      persistState();
      renderStoreList();
    }
  }
});

document.getElementById("grocery-edit-list")?.addEventListener("click", (event) => {
  const row = event.target.closest(".grocery-edit-row");
  if (!row) return;
  const key = row.dataset.key;
  if (!key) return;
  if (event.target.closest("[data-remove]")) {
    removeItem(key);
    return;
  }
  if (event.target.closest("[data-move]")) {
    const direction = event.target.getAttribute("data-move");
    moveItem(key, direction);
    return;
  }
  if (event.target.closest("[data-toggle-have]")) {
    toggleHave(key);
  }
});

storeList?.addEventListener("change", (event) => {
  const row = event.target.closest(".store-item");
  if (!row) return;
  const key = row.getAttribute("data-key");
  if (!key) return;
  const checked = Boolean(event.target.checked);
  if (checked) {
    state.shopChecklist.checked[key] = true;
  } else {
    delete state.shopChecklist.checked[key];
  }
  if (checked) {
    row.classList.add("checked");
  } else {
    row.classList.remove("checked");
  }
  renderStoreProgress();
  persistState();
});

storeResetBtn?.addEventListener("click", () => {
  state.shopChecklist.checked = {};
  persistState();
  renderStoreList();
});

const saveProfileEditor = () => {
  const goal = profileEditorGoal?.value || "high-protein";
  const proteinLane = profileEditorLane?.value || "any";
  const proteinMin = Math.max(1, Number(profileEditorProteinMin?.value) || 50);
  const weeksDefault = Math.max(1, Number(profileEditorWeeks?.value) || 1);
  const profile = {
    ...getActiveProfile(),
    goal,
    proteinLane,
    constraints: { ...getActiveProfile().constraints, proteinMin },
    weeksDefault,
    onboardingComplete: true,
  };
  state.userProfile = normalizeProfile(profile);
  persistState();
  syncProfileToState({ forceFilters: true });
  applyProfileToUI();
  renderProfileSummary();
  if (profileEditor) profileEditor.classList.add("hidden");
};

profileEditorSave?.addEventListener("click", () => {
  saveProfileEditor();
});

profileEditorCancel?.addEventListener("click", () => {
  if (profileEditor) profileEditor.classList.add("hidden");
  hydrateUIFromState();
});

profileEditorReset?.addEventListener("click", () => {
  state.userProfile = getDefaultProfile();
  persistState();
  syncProfileToState({ forceFilters: true });
  applyProfileToUI();
  renderProfileSummary();
  if (profileEditor) profileEditor.classList.add("hidden");
});

shopEditTab?.addEventListener("click", () => setShopView("edit"));
shopChecklistTab?.addEventListener("click", () => setShopView("shop"));
shopBackToEdit?.addEventListener("click", () => setShopView("edit"));

addCustomItemBtn?.addEventListener("click", addCustomItem);

resetStorageBtn?.addEventListener("click", () => {
  const confirmed = window.confirm("Reset saved data? This clears plan, grocery list, and schedule.");
  if (confirmed) clearPersistedState();
});

document.getElementById("grocery-generate")?.addEventListener("click", handleGeneratePlan);

planToShopBtn?.addEventListener("click", () => {
  setMode("shop");
  setShopView("shop");
});

nextStepBtn?.addEventListener("click", () => {
  const target = nextStepBtn.getAttribute("data-target") || "shop";
  setMode(target);
  if (target === "shop") setShopView("shop");
});

calendarDays?.addEventListener("click", (event) => {
  const cell = event.target.closest(".cal-cell.droppable");
  if (!cell) return;
});

window.addEventListener("DOMContentLoaded", init);
