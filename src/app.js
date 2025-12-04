import { recipes } from "./data/recipes.js";

const loginForm = document.getElementById("login-form");
const loginScreen = document.getElementById("login-screen");
const generator = document.getElementById("generator");
const loginStatus = document.getElementById("login-status");
const mealTitle = document.getElementById("meal-title");
const mealDescription = document.getElementById("meal-description");
const mealImage = document.getElementById("meal-image");
const mealCanvas = document.getElementById("meal-canvas");
const proteinSelect = document.getElementById("protein-select");
const useAiImages = document.getElementById("use-ai-images");
const apiKeyInput = document.getElementById("openai-key");
const aiStatus = document.getElementById("ai-status");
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

const getValue = (id) => document.getElementById(id)?.value.trim();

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
    if (aiStatus) aiStatus.textContent = "Generating with OpenAI…";
    // Preferred path: call local proxy (keeps key server-side)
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

const handleLogin = (event) => {
  event.preventDefault();
  const name = getValue("login-name");
  const password = getValue("login-password");

  if (!name || !password) {
    loginStatus.textContent = "Add a name and password to continue.";
    return;
  }

  loginStatus.textContent = "Access granted. Loading your plate...";
  loginScreen.classList.add("hidden");
  generator.classList.remove("hidden");
  setTimeout(() => {
    randomizeRecipe();
  }, 120);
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

window.addEventListener("DOMContentLoaded", () => {
  if (!loginScreen) return;
  if (loginScreen.classList.contains("hidden") && proteinSelect?.value) {
    randomizeRecipe();
  } else {
    generateBtn.disabled = true;
  }
});
