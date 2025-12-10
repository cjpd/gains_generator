import { recipes } from "./data/recipes.js";

const loginForm = document.getElementById("login-form");
const loginScreen = document.getElementById("login-screen");
const navBar = document.getElementById("nav-bar");
const generator = document.getElementById("generator");
const groceriesPanel = document.getElementById("groceries");
const navMeals = document.getElementById("nav-meals");
const navGroceries = document.getElementById("nav-groceries");
const loginStatus = document.getElementById("login-status");
const mealTitle = document.getElementById("meal-title");
const mealDescription = document.getElementById("meal-description");
const mealImage = document.getElementById("meal-image");
const mealCanvas = document.getElementById("meal-canvas");
const proteinSelect = document.getElementById("protein-select");
const proteinSelectGrocery = document.getElementById("protein-select-grocery");
const useAiImages = document.getElementById("use-ai-images");
const apiKeyInput = document.getElementById("openai-key");
const aiStatus = document.getElementById("ai-status");
const weeksSelect = document.getElementById("weeks-select");
const groceryStatus = document.getElementById("grocery-status");
const groceryPlanList = document.getElementById("grocery-plan");
const groceryCategories = document.getElementById("grocery-categories");
const groceryMeta = document.getElementById("grocery-meta");
const groceryMacros = document.getElementById("grocery-macros");
const cartList = document.getElementById("cart-list");
const cartCount = document.getElementById("cart-count");
const calendarTitle = document.getElementById("calendar-title");
const calendarDays = document.getElementById("calendar-days");
const macroProtein = document.getElementById("macro-protein");
const macroCarbs = document.getElementById("macro-carbs");
const macroFats = document.getElementById("macro-fats");
const macroCalories = document.getElementById("macro-calories");
const tagsWrap = document.getElementById("meal-tags");
const ingredientsList = document.getElementById("meal-ingredients");
const stepsList = document.getElementById("meal-steps");
const tipBox = document.getElementById("meal-tip");
const generateBtn = document.getElementById("generate-btn");

let currentRecipe = null;
let currentPlan = null;
let mealSchedule = {};
let cart = new Map();

const getValue = (id) => document.getElementById(id)?.value.trim();

const handleLogin = (event) => {
  if (event && event.preventDefault) event.preventDefault();
  loginStatus.textContent = "";
  loginScreen?.classList.add("hidden");
  navBar?.classList.remove("hidden");
  setSection("meals");
  generator?.classList.remove("hidden");
  groceriesPanel?.classList.add("hidden");
};

const randomizeRecipe = async () => {
  const chosenType = proteinSelect?.value || null;
  if (!chosenType) {
    mealDescription.textContent = "Pick a protein lane to start generating meals.";
    return;
  }
  const recipe = pickRecipe(chosenType);
  currentRecipe = recipe;
  generateBtn.disabled = true;
  await renderRecipe(recipe);
  generateBtn.disabled = false;
};

const setSection = (section) => {
  const isMeals = section === "meals";
  navMeals?.classList.toggle("active", isMeals);
  navGroceries?.classList.toggle("active", !isMeals);
  generator?.classList.toggle("hidden", !isMeals);
  groceriesPanel?.classList.toggle("hidden", isMeals);
};

const buildGroceryList = (weeks, proteinType) => {
  const mealsCount = Math.max(1, weeks || 1) * 7;
  const pool = recipes.filter((recipe) => {
    const meetsProtein = recipe.protein >= 50;
    const matchesType = proteinType ? recipe.type === proteinType : true;
    return meetsProtein && matchesType;
  });
  if (!pool.length) {
    return { error: "No recipes available for that protein." };
  }
  const plan = [];
  const items = new Map();
  for (let i = 0; i < mealsCount; i += 1) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    plan.push(pick);
    pick.ingredients.forEach((ingredient) => {
      const key = ingredient.trim();
      items.set(key, (items.get(key) || 0) + 1);
    });
  }
  return { plan, items };
};

const pickRecipe = (proteinType) => {
  const pool = recipes.filter((recipe) => {
    const meetsProtein = recipe.protein >= 50;
    const matchesType = proteinType ? recipe.type === proteinType : true;
    return meetsProtein && matchesType;
  });
  if (!pool.length) return null;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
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
    node.textContent = item;
    el.appendChild(node);
  });
};

const renderRecipe = async (recipe) => {
  if (!recipe) {
    mealDescription.textContent = "Pick a protein lane to start generating meals.";
    return;
  }
  mealTitle.textContent = recipe.name;
  mealDescription.textContent = recipe.description;

  macroProtein.textContent = `${recipe.protein} g`;
  macroCarbs.textContent = `${recipe.carbs} g`;
  macroFats.textContent = `${recipe.fat} g`;
  macroCalories.textContent = `${recipe.calories} kcal`;

  tagsWrap.innerHTML = "";
  recipe.tags.forEach((label) => tagsWrap.appendChild(buildTag(label)));

  fillList(ingredientsList, recipe.ingredients);
  fillList(stepsList, recipe.steps);

  tipBox.textContent = recipe.tip;
  mealImage.src = "";
  mealImage.alt = `${recipe.name} plated`;
  const imgUrl = await getRecipeImage(recipe);
  mealImage.src = imgUrl;
  mealImage.alt = `${recipe.name} plated`;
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

const requestImageFromProxy = async (prompt) => {
  const response = await fetch("/api/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Proxy image API failed: ${response.status} ${text}`);
  }
  const data = await response.json();
  return data?.url;
};

const requestImageDirect = async (prompt, apiKey) => {
  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-image-1",
      prompt,
      size: "1024x1024",
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Direct image API failed: ${response.status} ${text}`);
  }
  const data = await response.json();
  return data?.data?.[0]?.url;
};

const getRecipeImage = async (recipe) => {
  const wantsAi = useAiImages?.checked;
  const apiKey = apiKeyInput?.value.trim();

  if (!wantsAi) {
    return createMealImage(recipe);
  }

  const prompt = `Photographic overhead shot of a plated ${recipe.name}. ${recipe.description}. High-protein, clean presentation, restaurant lighting, sharp focus.`;

  try {
    if (aiStatus) aiStatus.textContent = "Generating with OpenAI.";
    const proxyUrl = await requestImageFromProxy(prompt);
    if (proxyUrl) {
      if (aiStatus) aiStatus.textContent = "";
      return proxyUrl;
    }
  } catch (error) {
    console.error("AI proxy image error", error);
  }

  if (apiKey) {
    try {
      const directUrl = await requestImageDirect(prompt, apiKey);
      if (aiStatus) aiStatus.textContent = "";
      return directUrl || createMealImage(recipe);
    } catch (error) {
      console.error("AI direct image error", error);
      if (aiStatus) aiStatus.textContent = "AI image failed; using fallback.";
    }
  } else if (aiStatus) {
    aiStatus.textContent = "No proxy / key found. Using fallback render.";
  }

  return createMealImage(recipe);
};

const categorizeIngredient = (ingredient) => {
  const t = ingredient.toLowerCase();
  const any = (words) => words.some((w) => t.includes(w));
  if (any(["chicken", "turkey", "beef", "bison", "pork", "steak"])) return "Meat";
  if (any(["salmon", "tuna", "shrimp", "cod", "fish", "ahi", "sardine"])) return "Seafood";
  if (any(["egg", "egg white"])) return "Eggs";
  if (any(["yogurt", "cheese", "cheddar", "parmesan", "cottage", "milk"])) return "Dairy";
  if (any(["spinach", "lettuce", "greens", "arugula", "broccoli", "pepper", "onion", "tomato", "zucchini", "asparagus", "cucumber", "radish", "peas", "beans", "cabbage", "cauliflower", "carrot"])) return "Vegetables";
  if (any(["apple", "berries", "berry", "lemon", "lime"])) return "Fruits";
  if (any(["rice", "quinoa", "pasta", "tortilla", "pita", "bread", "farro", "lentil", "wrap", "granola", "oats"])) return "Grains & Legumes";
  if (any(["almond", "walnut", "pumpkin seed", "chia", "flax", "sesame", "seed", "nut"])) return "Nuts & Seeds";
  if (any(["oil", "sauce", "soy", "mustard", "vinegar", "dressing", "brine", "pesto"])) return "Condiments";
  if (any(["garlic", "paprika", "cumin", "chili", "pepper", "salt", "herb", "spice"])) return "Spices";
  return "Pantry";
};

const highlightIngredients = (ingredients) => {
  const set = new Set(ingredients.map((ing) => ing.toLowerCase().trim()));
  document.querySelectorAll(".grocery-item-row").forEach((row) => {
    const ing = row.getAttribute("data-ingredient");
    if (ing && set.has(ing)) {
      row.classList.add("highlight");
    } else {
      row.classList.remove("highlight");
    }
  });
};

const renderMacroSummary = (recipe) => {
  if (!groceryMacros || !recipe) return;
  groceryMacros.innerHTML = `
    <div class="macro mini"><span>Protein</span><strong>${recipe.protein} g</strong></div>
    <div class="macro mini"><span>Carbs</span><strong>${recipe.carbs} g</strong></div>
    <div class="macro mini"><span>Fat</span><strong>${recipe.fat} g</strong></div>
    <div class="macro mini"><span>Calories</span><strong>${recipe.calories} kcal</strong></div>
  `;
};

const slugify = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const updateCart = () => {
  if (!cartList || !cartCount) return;
  cartList.innerHTML = "";
  const entries = Array.from(cart.entries());
  cartCount.textContent = entries.length;
  entries.forEach(([ing, count]) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <span class="pill-mini">${count > 1 ? `x${count}` : "x1"}</span>
      <span>${ing}</span>
      <button class="ghost mini" data-remove="${ing}">Remove</button>
    `;
    cartList.appendChild(row);
  });
};

const addToCart = (ingredient, count = 1) => {
  const key = ingredient.toLowerCase();
  cart.set(key, (cart.get(key) || 0) + count);
  updateCart();
};

const removeFromCart = (ingredient) => {
  const key = ingredient.toLowerCase();
  cart.delete(key);
  updateCart();
};

const renderGroceryList = (result, weeks, proteinType) => {
  if (!groceryPlanList || !groceryCategories || !groceryStatus || !groceryMeta) return;
  groceryPlanList.innerHTML = "";
  groceryCategories.innerHTML = "";
  if (groceryMacros) groceryMacros.innerHTML = "";

  if (result.error) {
    groceryStatus.textContent = result.error;
    groceryMeta.textContent = "";
    return;
  }

  groceryStatus.textContent = "";
  currentPlan = result.plan;

  result.plan.forEach((recipe, idx) => {
    const row = document.createElement("div");
    row.className = "table-row meal-row";
    row.dataset.index = String(idx);
    row.draggable = true;
    row.innerHTML = `<div class="cell shrink">${idx + 1}</div><div class="cell meal-link">${recipe.name}</div>`;
    groceryPlanList.appendChild(row);
  });

  const grouped = new Map();
  Array.from(result.items.entries()).forEach(([ingredient, count]) => {
    const cat = categorizeIngredient(ingredient);
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat).push({ ingredient, count });
  });

  Array.from(grouped.keys())
    .sort()
    .forEach((cat) => {
      const items = grouped.get(cat).sort((a, b) => a.ingredient.localeCompare(b.ingredient));
      const card = document.createElement("div");
      card.className = `category-card cat-${slugify(cat)}`;
      card.innerHTML = `
        <div class="category-head" data-cat="${cat}">${cat}</div>
        <div class="category-body">
          ${items
            .map(
              (item) => `
                <div class="category-row grocery-item-row" data-ingredient="${item.ingredient.toLowerCase()}">
                  <span class="pill-mini">${item.count > 1 ? `x${item.count}` : "x1"}</span>
                  <span>${item.ingredient}</span>
                  <button class="ghost mini" data-add="${item.ingredient}">Add to cart</button>
                </div>
              `
            )
            .join("")}
        </div>
      `;
      groceryCategories.appendChild(card);
    });

  groceryMeta.textContent = `${weeks} week${weeks > 1 ? "s" : ""} · ${result.plan.length} meals · ${proteinType || "mixed"}`;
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
    cell.dataset.date = `${year}-${month + 1}-${d}`;
    cell.innerHTML = `<div class="cal-date">${d}</div><div class="cal-meal"></div>`;
    calendarDays.appendChild(cell);
  }
};

const handleDropMeal = (event) => {
  event.preventDefault();
  const idx = event.dataTransfer?.getData("text/meal-index");
  if (idx === null || idx === undefined || !currentPlan) return;
  const recipe = currentPlan[Number(idx)];
  if (!recipe) return;
  const cell = event.currentTarget;
  const mealSlot = cell.querySelector(".cal-meal");
  mealSlot.textContent = recipe.name;
  const dateKey = cell.dataset.date;
  mealSchedule[dateKey] = Number(idx);
};

const bindCalendarDnD = () => {
  document.querySelectorAll(".cal-cell.droppable").forEach((cell) => {
    cell.addEventListener("dragover", (e) => e.preventDefault());
    cell.addEventListener("drop", handleDropMeal);
  });
};

loginForm?.addEventListener("submit", handleLogin);
generateBtn?.addEventListener("click", randomizeRecipe);
proteinSelect?.addEventListener("change", () => {
  const hasSelection = Boolean(proteinSelect.value);
  generateBtn.disabled = !hasSelection;
  if (hasSelection) {
    mealDescription.textContent = `Locked on ${proteinSelect.value}. Hit randomize for a fresh plate.`;
  } else {
    mealDescription.textContent = "Pick a protein lane to start generating meals.";
  }
});

navMeals?.addEventListener("click", () => setSection("meals"));
navGroceries?.addEventListener("click", () => setSection("groceries"));

document.getElementById("grocery-generate")?.addEventListener("click", () => {
  const weeks = Number(weeksSelect?.value || 1);
  const chosenType = proteinSelectGrocery?.value || proteinSelect?.value || null;
  const result = buildGroceryList(weeks, chosenType);
  renderGroceryList(result, weeks, chosenType);
  groceryStatus.textContent = "Click a meal to highlight its ingredients. Mark items you already have.";
  bindCalendarDnD();
});

groceryPlanList?.addEventListener("click", (event) => {
  const row = event.target.closest(".meal-row");
  if (!row || !currentPlan) return;
  const idx = Number(row.dataset.index);
  const recipe = currentPlan[idx];
  if (!recipe) return;
  highlightIngredients(recipe.ingredients);
  renderMacroSummary(recipe);
  groceryStatus.textContent = `Highlighting items for: ${recipe.name}`;
});

groceryPlanList?.addEventListener("dragstart", (event) => {
  const row = event.target.closest(".meal-row");
  if (!row) return;
  event.dataTransfer?.setData("text/meal-index", row.dataset.index || "");
});

groceryCategories?.addEventListener("click", (event) => {
  const head = event.target.closest(".category-head");
  if (head) {
    const card = head.parentElement;
    card?.classList.toggle("collapsed");
    return;
  }
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    const ing = addBtn.getAttribute("data-add") || "";
    addToCart(ing, 1);
    groceryStatus.textContent = `${ing} added to cart.`;
    return;
  }
  const item = event.target.closest(".grocery-item-row");
  if (item) {
    item.classList.toggle("have");
  }
});

cartList?.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-remove]");
  if (!btn) return;
  const ing = btn.getAttribute("data-remove");
  if (!ing) return;
  removeFromCart(ing);
});

window.addEventListener("DOMContentLoaded", () => {
  handleLogin();
  navBar?.classList.remove("hidden");
  generator?.classList.remove("hidden");
  groceriesPanel?.classList.add("hidden");
  setSection("meals");
  if (proteinSelect) {
    proteinSelect.value = "chicken";
    generateBtn.disabled = false;
  }
  if (proteinSelectGrocery) {
    proteinSelectGrocery.value = "";
  }
  randomizeRecipe();
  buildCalendar();
  bindCalendarDnD();
  updateCart();
});
