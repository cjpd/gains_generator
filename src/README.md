# Gains Generator

Offline-first high-protein planner that flows Plan -> Shop -> Cook.

## Features
- Plan mode: generator, favorites, replace-in-plan with filters, 1-4 week plan, macro totals, calendar schedule.
- Shop mode: one grocery list model with edit view (qty/notes/custom items/reorder/have) and shopWork (800 Fairway Dr) checklist (progress, reset).
- Cook mode: today and tomorrow cards from calendar (fallback to plan queue) with scaled macros, ingredients, steps.
- Onboarding: first-run wizard (and retake in nav) to set intent, plan size, goals, and dietary prefs.
- Persistence: localStorage with versioning and corruption fallback.
- Tech: dependency-free vanilla HTML/CSS/JS, served from `public/`.

## Project structure
- `public/` static assets served to the browser (`index.html`, `styles/main.css`, `app.js`, `data/recipes.js`).
- `src/` source equivalents kept in sync with `public/`.
- `server.js` static server and image proxy helper.

## Run locally
1) No deps required. Start server with Node 18+:
   ```bash
   node server.js
   ```
   Opens `http://localhost:3000`.
2) Everything runs client-side/offline; image proxy is optional.

## Product map (North Star)
- **Top nav:** Plan | Shop | Cook (default to Plan).
- **Plan:** generate meals, mark favorites, build 1?4 week plan, replace with filters, see macros, preview grocery categories, drag onto calendar, CTA to Shop.
- **Shop:** single grocery list model with two views: Edit (quantities, notes, reorder, custom items, have/need) and Shop view (large checkboxes, grouped by category, progress and reset trip).
- **Cook:** today/tomorrow meals from schedule first, then plan queue; shows scaled macros, ingredients, steps.

## State model
- `plan`: weeks, proteinType, `meals[]`, `schedule{dateKey -> mealIndex}`.
- `groceryList`: `items{key -> {label, category, qty, note, source, order, omit}}`, `meta{weeks, proteinType, generatedAt}`.
- `shopChecklist`: `checked{key -> true}`.
- `favorites`: array of recipe ids.
- `ui`: mode, shopView, servingScale, replaceFilters.
- `profile`: onboardingComplete, intent, days, mealsPerDay, goal, proteinMin, caloriesMax, dietaryInclude, dietaryExclude, cookTimeMax, servings.
- Derived only: macro summaries, grouped grocery categories, cook day selection.
