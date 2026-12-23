/**
 * BudgetBite — Single-Page Phone-First Application Logic
 * Self-contained showcase app with localStorage persistence.
 */

(function () {
  'use strict';

  const D = window.BudgetBiteData;
  const STORAGE_KEY = 'budgetbite_state_v1';

  let state = loadState();
  let bannerTimer = null;
  let shouldPopSummary = false;
  let idCounter = 0;

  let mealFilters = {
    query: '',
    diet: state.plan.diet || 'none',
    category: 'all',
    nutrition: state.plan.nutritionPriority || 'balanced',
    restaurantId: 'all'
  };

  let planErrors = {
    budget: '',
    targetMeals: ''
  };

  // DOM References
  const liveBanner = document.getElementById('live-banner');
  const demoDataChip = document.getElementById('demo-data-chip');
  const loadDemoBtn = document.getElementById('load-demo-btn');
  const resetPlanBtn = document.getElementById('reset-plan-btn');
  const anchorLinks = document.querySelectorAll('.anchor-link');

  const secSummary = document.getElementById('summary');
  const secBudget = document.getElementById('budget');
  const secMeals = document.getElementById('meals');
  const secGroup = document.getElementById('group');
  const secSpending = document.getElementById('spending');

  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalDialog = document.getElementById('modal-dialog');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  /* --------------------------------------------------------------------------
     State Persistence & Helpers
     -------------------------------------------------------------------------- */
  function generateId(prefix) {
    idCounter += 1;
    return prefix + '-' + Date.now() + '-' + idCounter + '-' + Math.floor(Math.random() * 1000);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return D.createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.plan || !Array.isArray(parsed.activities) || !parsed.groupDinner) {
        return D.createInitialState();
      }
      return parsed;
    } catch (_err) {
      return D.createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrentTimeLabel() {
    const now = new Date();
    let hours = now.getHours();
    const mins = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return 'Today, ' + hours + ':' + mins + ' ' + ampm;
  }

  function dismissBanner() {
    if (bannerTimer) {
      clearTimeout(bannerTimer);
      bannerTimer = null;
    }
    liveBanner.hidden = true;
    liveBanner.innerHTML = '';
  }

  function showBanner(message, variant) {
    if (bannerTimer) clearTimeout(bannerTimer);
    liveBanner.className = 'live-banner';
    if (variant === 'warning') liveBanner.classList.add('is-warning');
    if (variant === 'error') liveBanner.classList.add('is-error');
    liveBanner.innerHTML =
      '<span>' + escapeHTML(message) + '</span>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="dismiss-banner-btn" aria-label="Dismiss notification">Dismiss</button>';
    liveBanner.hidden = false;

    const dismissBtn = document.getElementById('dismiss-banner-btn');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        dismissBanner();
      });
    }

    bannerTimer = setTimeout(dismissBanner, 6500);
  }

  function updateDemoChip() {
    if (demoDataChip) {
      demoDataChip.hidden = !state.isDemoData;
    }
  }

  function loadDemoData() {
    state = D.createDemoState();
    mealFilters = {
      query: '',
      diet: state.plan.diet,
      category: 'all',
      nutrition: state.plan.nutritionPriority,
      restaurantId: 'all'
    };
    planErrors = { budget: '', targetMeals: '' };
    shouldPopSummary = true;
    saveState();
    renderAll();
    showBanner('Demo data loaded: ₹350 daily budget, 1 completed meal (₹104), 1 reserved meal (₹115), ₹131 available.', 'success');
  }

  function resetPlan() {
    state = D.createEmptyState();
    mealFilters = {
      query: '',
      diet: state.plan.diet,
      category: 'all',
      nutrition: state.plan.nutritionPriority,
      restaurantId: 'all'
    };
    planErrors = { budget: '', targetMeals: '' };
    shouldPopSummary = true;
    saveState();
    renderAll();
    showBanner('Plan cleared back to empty.', 'success');
  }

  /* --------------------------------------------------------------------------
     Media & Graceful Fallback Helper
     -------------------------------------------------------------------------- */
  function renderMediaHTML(item, badgeHTML) {
    const imgSrc = item.imageUrl ? escapeHTML(item.imageUrl) : '';
    const imgAlt = item.imageAlt ? escapeHTML(item.imageAlt) : escapeHTML(item.name || item.venueName || 'Meal');
    const illusType = escapeHTML(item.illustration || 'bowl');
    const accent = escapeHTML(item.accentColor || '#F25C05');
    const fallbackAttr = item.fallbackUrl ? ' data-fallback="' + escapeHTML(item.fallbackUrl) + '"' : '';

    return (
      '<div class="card-media">' +
        (imgSrc
          ? '<img src="' + imgSrc + '" alt="' + imgAlt + '" loading="lazy" data-illus="' + illusType + '" data-accent="' + accent + '"' + fallbackAttr + ' />'
          : '<div class="media-fallback" style="background:' + accent + '16;">' + D.getFoodIllustrationSVG(illusType, accent) + '</div>') +
        (badgeHTML ? '<div class="media-badge-overlay">' + badgeHTML + '</div>' : '') +
      '</div>'
    );
  }

  function attachImageFallbacks(container) {
    container.querySelectorAll('img[data-illus]').forEach(function (img) {
      img.addEventListener('error', function () {
        const customFallback = img.getAttribute('data-fallback');
        if (customFallback && img.src !== customFallback) {
          img.src = customFallback;
          return;
        }
        const type = img.getAttribute('data-illus') || 'bowl';
        const color = img.getAttribute('data-accent') || '#F25C05';
        const fallback = document.createElement('div');
        fallback.className = 'media-fallback';
        fallback.style.background = color + '16';
        fallback.innerHTML = D.getFoodIllustrationSVG(type, color);
        img.replaceWith(fallback);
      }, { once: true });
    });
  }

  /* --------------------------------------------------------------------------
     Modal Management
     -------------------------------------------------------------------------- */
  let lastFocusedEl = null;

  function openModal(title, bodyHTML) {
    lastFocusedEl = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;
    modalBackdrop.hidden = false;
    modalDialog.focus();
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBody.innerHTML = '';
    if (lastFocusedEl && document.contains(lastFocusedEl) && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  modalCloseBtn.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    closeModal();
  });
  modalBackdrop.addEventListener('click', function (e) {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modalBackdrop.hidden) {
      closeModal();
    }
  });

  /* --------------------------------------------------------------------------
     SECTION 1: WELCOME & TODAY'S BUDGET SUMMARY
     -------------------------------------------------------------------------- */
  function renderSummarySection() {
    const summary = D.computeBudgetSummary(state);
    const totalUsed = summary.completedSpending + summary.reservedSpending;
    const budgetDenom = Math.max(summary.totalBudget, 1);
    const usedPct = Math.min(100, Math.max(0, Math.round((totalUsed / budgetDenom) * 100)));
    const isOver = summary.availableBalance < 0;

    const radius = 37;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (usedPct / 100) * circumference;

    const mealsDoneOrPlanned = summary.completedCount + summary.plannedCount;
    const mealsPct = Math.min(100, Math.round((mealsDoneOrPlanned / Math.max(summary.targetMeals, 1)) * 100));

    const popClass = shouldPopSummary ? 'is-popping' : '';

    secSummary.innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-eyebrow">Campus Food Planner</span>' +
          '<h1 id="summary-heading" class="section-title">Stretch your student food budget further</h1>' +
          '<p class="section-subtitle">See what is left after today’s meals, compare sample nutrition &amp; full prices, and plan group dinners without overspending.</p>' +
        '</div>' +
        '<a href="#meals" class="btn btn-primary">Find fitting meals</a>' +
      '</div>' +

      '<div class="hero-grid">' +
        '<div class="hero-progress-card">' +
          '<div class="ring-wrap" aria-hidden="true">' +
            '<svg class="ring-svg" viewBox="0 0 92 92">' +
              '<circle class="ring-bg" cx="46" cy="46" r="' + radius + '"></circle>' +
              '<circle class="ring-fill ' + (isOver ? 'is-danger' : '') + '" cx="46" cy="46" r="' + radius + '" stroke-dasharray="' + circumference.toFixed(1) + '" stroke-dashoffset="' + dashOffset.toFixed(1) + '"></circle>' +
            '</svg>' +
            '<div class="ring-label">' +
              '<span class="ring-pct">' + usedPct + '%</span>' +
              '<span class="ring-sub">used</span>' +
            '</div>' +
          '</div>' +
          '<div style="flex:1; min-width:0;">' +
            '<div style="font-weight:700; font-size:0.96rem;">' +
              (isOver
                ? 'Over budget by ' + D.formatINR(Math.abs(summary.availableBalance))
                : D.formatINR(summary.availableBalance) + ' left to spend') +
            '</div>' +
            '<div class="stat-note">' + mealsDoneOrPlanned + ' of ' + summary.targetMeals + ' planned meals accounted for</div>' +
            '<div class="meals-progress-track" aria-hidden="true">' +
              '<div class="meals-progress-fill" style="width:' + mealsPct + '%;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="summary-grid" aria-label="Budget totals">' +
          '<div class="stat-card ' + (isOver ? 'is-danger' : 'is-highlight') + '">' +
            '<div class="stat-label">Available to spend</div>' +
            '<div class="stat-value ' + popClass + '">' + D.formatINR(summary.availableBalance) + '</div>' +
            '<div class="stat-note">' + (isOver ? 'Adjust budget or remove a meal' : 'Includes tax &amp; fee room') + '</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="stat-label">Total budget</div>' +
            '<div class="stat-value">' + D.formatINR(summary.totalBudget) + '</div>' +
            '<div class="stat-note">' + (state.plan.period === 'weekly' ? 'Weekly plan' : 'Daily plan') + '</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="stat-label">Completed</div>' +
            '<div class="stat-value ' + popClass + '">' + D.formatINR(summary.completedSpending) + '</div>' +
            '<div class="stat-note">' + summary.completedCount + ' eaten / ordered</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="stat-label">Reserved</div>' +
            '<div class="stat-value ' + popClass + '">' + D.formatINR(summary.reservedSpending) + '</div>' +
            '<div class="stat-note">' + summary.plannedCount + ' planned</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="stat-label">Meals left</div>' +
            '<div class="stat-value ' + popClass + '">' + summary.mealsRemaining + '</div>' +
            '<div class="stat-note">Target: ' + summary.targetMeals + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    shouldPopSummary = false;
  }

  /* --------------------------------------------------------------------------
     SECTION 2: SET OR EDIT BUDGET
     -------------------------------------------------------------------------- */
  function getBudgetShortfallData(summary) {
    const matchingMeals = D.MEALS.filter(function (m) {
      return D.matchesDiet(m.diet, state.plan.diet);
    }).map(function (m) {
      return { meal: m, cost: D.calculateMealCost(m.itemPrice, m.fee) };
    }).sort(function (a, b) {
      return a.cost.total - b.cost.total;
    });

    const cheapest = matchingMeals[0];
    const fittingCount = matchingMeals.filter(function (item) {
      return item.cost.total <= summary.availableBalance;
    }).length;

    return { cheapest: cheapest, fittingCount: fittingCount };
  }

  function updateBudgetBreakdownCard() {
    const summary = D.computeBudgetSummary(state);
    const card = document.getElementById('budget-balance-card');
    if (card) {
      card.innerHTML =
        '<h3 class="card-title">How your balance is calculated</h3>' +
        '<p class="card-subtitle">Completed meals and reserved plans are kept separate so nothing is ever double-counted.</p>' +
        '<div class="price-breakdown" style="border-top:none; padding-top:0; gap:10px;">' +
          '<div class="price-line"><span>Total ' + escapeHTML(state.plan.period) + ' budget</span><strong>' + D.formatINR(summary.totalBudget) + '</strong></div>' +
          '<div class="price-line"><span>Less completed (' + summary.completedCount + ' meal' + (summary.completedCount === 1 ? '' : 's') + ')</span><strong>− ' + D.formatINR(summary.completedSpending) + '</strong></div>' +
          '<div class="price-line"><span>Less reserved (' + summary.plannedCount + ' planned)</span><strong>− ' + D.formatINR(summary.reservedSpending) + '</strong></div>' +
          '<div class="price-total" style="border-top:1px solid var(--border); padding-top:10px;"><span>Available to spend</span><span>' + D.formatINR(summary.availableBalance) + '</span></div>' +
        '</div>' +
        '<div class="callout callout-info" style="margin-top:14px;">' +
          '<strong>Full-cost rule:</strong> A meal only counts as within budget when item price + 5% estimated tax + delivery fee fits inside your ' + D.formatINR(summary.availableBalance) + ' remaining balance.' +
        '</div>';
    }

    const slot = document.getElementById('budget-shortfall-slot');
    if (slot) {
      const info = getBudgetShortfallData(summary);
      if (info.cheapest && info.fittingCount === 0) {
        const gap = Math.max(0, info.cheapest.cost.total - summary.availableBalance);
        slot.innerHTML =
          '<div class="callout callout-danger" style="margin-top:14px;">' +
            '<strong>No sample meals fit your remaining ' + D.formatINR(summary.availableBalance) + '.</strong> ' +
            'Lowest-cost match (' + escapeHTML(info.cheapest.meal.name) + ') is ' + D.formatINR(info.cheapest.cost.total) +
            ' with tax &amp; fee — short by ' + D.formatINR(gap) + '. ' +
            '<button type="button" class="btn btn-outline btn-sm" id="quick-raise-budget-btn" style="margin-top:8px;">' +
              'Increase budget by ' + D.formatINR(gap) +
            '</button>' +
          '</div>';
        const btn = document.getElementById('quick-raise-budget-btn');
        if (btn) {
          btn.addEventListener('click', function () {
            state.plan.budget = summary.totalBudget + gap;
            planErrors.budget = '';
            shouldPopSummary = true;
            saveState();
            renderSummarySection();
            renderBudgetSection();
            renderMealsResults();
            renderSpendingSection();
            showBanner('Budget raised to ' + D.formatINR(state.plan.budget) + ' so a meal fits.', 'success');
          });
        }
      } else {
        slot.innerHTML = '';
      }
    }
  }

  function renderBudgetSection() {
    secBudget.innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-eyebrow">Step 1 · Your Plan</span>' +
          '<h2 id="budget-heading" class="section-title">Set or edit your budget</h2>' +
          '<p class="section-subtitle">Pick daily or weekly, set your target meals, and choose your food preferences.</p>' +
        '</div>' +
      '</div>' +

      '<div class="grid-2">' +
        '<div class="card">' +
          '<div class="form-grid">' +
            '<div class="field field-full">' +
              '<span class="field-label">Planning period</span>' +
              '<div class="segmented" role="group" aria-label="Planning period">' +
                '<button type="button" class="segmented-btn ' + (state.plan.period === 'daily' ? 'is-active' : '') + '" data-period="daily">Daily</button>' +
                '<button type="button" class="segmented-btn ' + (state.plan.period === 'weekly' ? 'is-active' : '') + '" data-period="weekly">Weekly</button>' +
              '</div>' +
            '</div>' +

            '<div class="field">' +
              '<label class="field-label" for="plan-budget-input">Food budget (₹)</label>' +
              '<input id="plan-budget-input" class="input ' + (planErrors.budget ? 'is-invalid' : '') + '" type="number" inputmode="numeric" min="1" max="100000" step="10" value="' + escapeHTML(state.plan.budget) + '" />' +
              '<span id="plan-budget-error" class="field-error"' + (planErrors.budget ? '' : ' hidden') + '>' + escapeHTML(planErrors.budget) + '</span>' +
            '</div>' +

            '<div class="field">' +
              '<label class="field-label" for="plan-meals-input">Meals planned to buy</label>' +
              '<input id="plan-meals-input" class="input ' + (planErrors.targetMeals ? 'is-invalid' : '') + '" type="number" inputmode="numeric" min="1" max="35" step="1" value="' + escapeHTML(state.plan.targetMeals) + '" />' +
              '<span id="plan-meals-error" class="field-error"' + (planErrors.targetMeals ? '' : ' hidden') + '>' + escapeHTML(planErrors.targetMeals) + '</span>' +
            '</div>' +

            '<div class="field">' +
              '<label class="field-label" for="plan-diet-select">Food preference</label>' +
              '<select id="plan-diet-select" class="select">' +
                '<option value="none"' + (state.plan.diet === 'none' ? ' selected' : '') + '>No preference</option>' +
                '<option value="vegetarian"' + (state.plan.diet === 'vegetarian' ? ' selected' : '') + '>Vegetarian</option>' +
                '<option value="vegan"' + (state.plan.diet === 'vegan' ? ' selected' : '') + '>Vegan</option>' +
                '<option value="non_vegetarian"' + (state.plan.diet === 'non_vegetarian' ? ' selected' : '') + '>Non-vegetarian</option>' +
              '</select>' +
            '</div>' +

            '<div class="field">' +
              '<label class="field-label" for="plan-nutrition-select">Nutrition priority</label>' +
              '<select id="plan-nutrition-select" class="select">' +
                '<option value="balanced"' + (state.plan.nutritionPriority === 'balanced' ? ' selected' : '') + '>Balanced</option>' +
                '<option value="more_protein"' + (state.plan.nutritionPriority === 'more_protein' ? ' selected' : '') + '>More protein</option>' +
                '<option value="more_fibre"' + (state.plan.nutritionPriority === 'more_fibre' ? ' selected' : '') + '>More fibre</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div id="budget-shortfall-slot"></div>' +
        '</div>' +

        '<div class="card" id="budget-balance-card"></div>' +
      '</div>';

    updateBudgetBreakdownCard();

    secBudget.querySelectorAll('[data-period]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const newPeriod = btn.getAttribute('data-period');
        if (state.plan.period === newPeriod) return;
        state.plan.period = newPeriod;
        if (newPeriod === 'weekly' && state.plan.budget <= 500) {
          state.plan.budget = 2100;
          state.plan.targetMeals = 12;
        } else if (newPeriod === 'daily' && state.plan.budget >= 1500) {
          state.plan.budget = 350;
          state.plan.targetMeals = 2;
        }
        shouldPopSummary = true;
        saveState();
        renderSummarySection();
        renderBudgetSection();
        renderMealsResults();
        renderSpendingSection();
      });
    });

    const budgetInput = document.getElementById('plan-budget-input');
    const budgetErrEl = document.getElementById('plan-budget-error');
    budgetInput.addEventListener('input', function () {
      const val = Number(budgetInput.value);
      if (!budgetInput.value || !Number.isFinite(val) || val <= 0 || val > 100000) {
        planErrors.budget = 'Enter a budget between ₹1 and ₹1,00,000.';
        budgetInput.classList.add('is-invalid');
        budgetErrEl.textContent = planErrors.budget;
        budgetErrEl.hidden = false;
      } else {
        planErrors.budget = '';
        budgetInput.classList.remove('is-invalid');
        budgetErrEl.hidden = true;
        state.plan.budget = Math.round(val);
        saveState();
      }
      renderSummarySection();
      updateBudgetBreakdownCard();
      renderMealsResults();
      renderSpendingSection();
    });

    const mealsInput = document.getElementById('plan-meals-input');
    const mealsErrEl = document.getElementById('plan-meals-error');
    mealsInput.addEventListener('input', function () {
      const val = Number(mealsInput.value);
      if (!mealsInput.value || !Number.isFinite(val) || val < 1 || val > 35) {
        planErrors.targetMeals = 'Choose between 1 and 35 meals.';
        mealsInput.classList.add('is-invalid');
        mealsErrEl.textContent = planErrors.targetMeals;
        mealsErrEl.hidden = false;
      } else {
        planErrors.targetMeals = '';
        mealsInput.classList.remove('is-invalid');
        mealsErrEl.hidden = true;
        state.plan.targetMeals = Math.round(val);
        saveState();
      }
      renderSummarySection();
      updateBudgetBreakdownCard();
      renderMealsResults();
    });

    document.getElementById('plan-diet-select').addEventListener('change', function (e) {
      state.plan.diet = e.target.value;
      mealFilters.diet = state.plan.diet;
      const mealDietEl = document.getElementById('meal-diet-filter');
      if (mealDietEl) mealDietEl.value = mealFilters.diet;
      saveState();
      updateBudgetBreakdownCard();
      renderMealsResults();
    });

    document.getElementById('plan-nutrition-select').addEventListener('change', function (e) {
      state.plan.nutritionPriority = e.target.value;
      mealFilters.nutrition = state.plan.nutritionPriority;
      const mealNutriEl = document.getElementById('meal-nutri-filter');
      if (mealNutriEl) mealNutriEl.value = mealFilters.nutrition;
      saveState();
      renderMealsResults();
    });
  }

  /* --------------------------------------------------------------------------
     SECTION 3: MEAL SUGGESTIONS
     -------------------------------------------------------------------------- */
  function getPerMealShare(summary) {
    return summary.mealsRemaining > 0
      ? summary.availableBalance / summary.mealsRemaining
      : summary.availableBalance;
  }

  function getMealBudgetStatus(costTotal, summary) {
    const perMealShare = getPerMealShare(summary);
    if (costTotal <= perMealShare) {
      return {
        tier: 0,
        text: 'Within meal budget',
        cssClass: 'is-fit',
        badgeClass: 'badge-success',
        overBudget: false
      };
    }
    if (costTotal <= summary.availableBalance) {
      const pct = summary.availableBalance > 0
        ? Math.round((costTotal / summary.availableBalance) * 100)
        : 100;
      return {
        tier: 1,
        text: "Uses " + pct + "% of today's budget",
        cssClass: 'is-warn',
        badgeClass: 'badge-warning',
        overBudget: false
      };
    }
    return {
      tier: 2,
      text: 'Over budget',
      cssClass: 'is-over',
      badgeClass: 'badge-danger',
      overBudget: true
    };
  }

  function rankMeals(items, summary, nutritionPriority) {
    return items.slice().sort(function (a, b) {
      const aTier = getMealBudgetStatus(a.cost.total, summary).tier;
      const bTier = getMealBudgetStatus(b.cost.total, summary).tier;
      if (aTier !== bTier) return aTier - bTier;

      if (nutritionPriority === 'more_protein') {
        if (b.meal.protein !== a.meal.protein) return b.meal.protein - a.meal.protein;
      } else if (nutritionPriority === 'more_fibre') {
        if (b.meal.fibre !== a.meal.fibre) return b.meal.fibre - a.meal.fibre;
      } else {
        // 'balanced' maps to calories (lower calories first)
        if (a.meal.calories !== b.meal.calories) return a.meal.calories - b.meal.calories;
      }
      return a.cost.total - b.cost.total;
    });
  }

  function renderMealsHeader() {
    const sub = document.getElementById('meals-header-sub');
    if (!sub) return;
    const summary = D.computeBudgetSummary(state);
    sub.innerHTML = '<strong>' + D.formatINR(summary.availableBalance) + '</strong> available · <strong>' + summary.mealsRemaining + '</strong> meal' + (summary.mealsRemaining === 1 ? '' : 's') + ' left. Ranked by meal-budget fit, then nutrition priority, then lowest total.';
  }

  function renderMealsResults() {
    const container = document.getElementById('meals-results-area');
    if (!container) return;

    renderMealsHeader();
    const summary = D.computeBudgetSummary(state);

    const filtered = D.MEALS.filter(function (meal) {
      if (mealFilters.restaurantId !== 'all' && meal.restaurantId !== mealFilters.restaurantId) return false;
      if (!D.matchesDiet(meal.diet, mealFilters.diet)) return false;
      if (mealFilters.category !== 'all' && meal.category !== mealFilters.category) return false;
      if (mealFilters.query.trim()) {
        const q = mealFilters.query.trim().toLowerCase();
        const rest = D.RESTAURANTS[meal.restaurantId];
        const hay = (meal.name + ' ' + rest.name + ' ' + rest.neighborhood).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).map(function (meal) {
      return {
        meal: meal,
        restaurant: D.RESTAURANTS[meal.restaurantId],
        cost: D.calculateMealCost(meal.itemPrice, meal.fee)
      };
    });

    const ranked = rankMeals(filtered, summary, mealFilters.nutrition);
    const fittingMeals = ranked.filter(function (x) { return x.cost.total <= summary.availableBalance; });

    let shortfallHTML = '';
    if (ranked.length > 0 && fittingMeals.length === 0) {
      const cheapest = ranked.slice().sort(function (a, b) { return a.cost.total - b.cost.total; })[0];
      const gap = Math.max(0, cheapest.cost.total - summary.availableBalance);
      shortfallHTML =
        '<div class="callout callout-danger" style="margin-bottom:16px;">' +
          '<strong>No matching meals fit your remaining ' + D.formatINR(summary.availableBalance) + '.</strong> ' +
          'Lowest match is <em>' + escapeHTML(cheapest.meal.name) + '</em> at ' + D.formatINR(cheapest.cost.total) +
          ' (short by ' + D.formatINR(gap) + '). ' +
          '<a href="#budget" class="btn btn-outline btn-sm" style="margin-top:8px;">Adjust budget above</a>' +
        '</div>';
    }

    let cardsHTML = '';
    if (ranked.length === 0) {
      const dietName =
        mealFilters.diet === 'non_vegetarian'
          ? 'non-vegetarian '
          : mealFilters.diet === 'vegan'
            ? 'vegan '
            : mealFilters.diet === 'vegetarian'
              ? 'vegetarian '
              : '';
      cardsHTML =
        '<div class="empty-state">' +
          '<h3 class="card-title">No ' + dietName + 'meals match your filters</h3>' +
          '<p class="card-subtitle">Try clearing your search or switching meal type to see available sample options.</p>' +
          '<button type="button" class="btn btn-primary" id="clear-meal-filters-btn">Clear filters</button>' +
        '</div>';
    } else {
      cardsHTML = '<div class="meals-grid">' + ranked.map(function (entry) {
        const meal = entry.meal;
        const rest = entry.restaurant;
        const cost = entry.cost;
        const budgetStatus = getMealBudgetStatus(cost.total, summary);
        const dietBadge =
          meal.diet === 'vegan'
            ? '<span class="badge badge-success">Vegan</span>'
            : meal.diet === 'vegetarian'
              ? '<span class="badge badge-info">Vegetarian</span>'
              : '<span class="badge badge-warning">Non-vegetarian</span>';
        const overlayBadges = dietBadge + '<span class="badge badge-neutral">' + escapeHTML(meal.prepTime) + '</span>';

        return (
          '<article class="meal-card ' + (budgetStatus.overBudget ? 'is-over-budget' : '') + '">' +
            renderMediaHTML(meal, overlayBadges) +

            '<div>' +
              '<h3 class="meal-title">' + escapeHTML(meal.name) + '</h3>' +
              '<div class="meal-restaurant">' + escapeHTML(rest.name) + ' · ' + escapeHTML(rest.neighborhood) + '</div>' +
            '</div>' +

            '<div class="meal-reason ' + budgetStatus.cssClass + '">' +
              escapeHTML(budgetStatus.text) +
            '</div>' +

            '<div class="nutrition-row" aria-label="Sample nutrition values">' +
              '<div><span class="nutri-val">' + meal.calories + ' kcal</span><span class="nutri-lbl">Calories</span></div>' +
              '<div><span class="nutri-val">' + meal.protein + 'g</span><span class="nutri-lbl">Protein</span></div>' +
              '<div><span class="nutri-val">' + meal.fibre + 'g</span><span class="nutri-lbl">Fibre</span></div>' +
            '</div>' +

            '<div class="price-breakdown">' +
              '<div class="price-line"><span>Item price</span><span>' + D.formatINR(cost.itemPrice) + '</span></div>' +
              '<div class="price-line"><span>Est. tax (5%) + delivery fee</span><span>' + D.formatINR(cost.estimatedTax) + ' + ' + D.formatINR(cost.estimatedFee) + '</span></div>' +
              '<div class="price-total"><span>Full estimated total</span><span>' + D.formatINR(cost.total) + '</span></div>' +
            '</div>' +

            '<div class="meal-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" data-action="plan-meal" data-meal-id="' + meal.id + '"' + (budgetStatus.overBudget ? ' disabled' : '') + '>Plan this meal</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-action="eat-meal" data-meal-id="' + meal.id + '">Mark as eaten</button>' +
              '<button type="button" class="btn btn-outline btn-sm btn-order" data-action="order-meal" data-meal-id="' + meal.id + '"' + (budgetStatus.overBudget ? ' disabled' : '') + '>Order (simulated)</button>' +
            '</div>' +
          '</article>'
        );
      }).join('') + '</div>';
    }

    container.innerHTML = shortfallHTML + cardsHTML;
    attachImageFallbacks(container);

    const clearBtn = document.getElementById('clear-meal-filters-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        mealFilters = { query: '', diet: 'none', category: 'all', nutrition: 'balanced', restaurantId: 'all' };
        const qEl = document.getElementById('meal-search-input');
        const dEl = document.getElementById('meal-diet-filter');
        const cEl = document.getElementById('meal-cat-filter');
        const nEl = document.getElementById('meal-nutri-filter');
        if (qEl) qEl.value = '';
        if (dEl) dEl.value = 'none';
        if (cEl) cEl.value = 'all';
        if (nEl) nEl.value = 'balanced';
        renderMealsResults();
        renderRestaurantsStrip();
      });
    }

    container.querySelectorAll('[data-action="plan-meal"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        recordMealActivity(btn.getAttribute('data-meal-id'), 'planned');
      });
    });

    container.querySelectorAll('[data-action="eat-meal"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        recordMealActivity(btn.getAttribute('data-meal-id'), 'completed');
      });
    });

    container.querySelectorAll('[data-action="order-meal"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openOrderReviewModal(btn.getAttribute('data-meal-id'));
      });
    });
  }

  function renderRestaurantsStrip() {
    const strip = document.getElementById('meals-restaurants-area');
    if (!strip) return;

    const restList = Object.keys(D.RESTAURANTS).map(function (k) { return D.RESTAURANTS[k]; });
    strip.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin:24px 0 12px 0;">' +
        '<div>' +
          '<h3 class="card-title" style="margin:0;">Nearby sample restaurants</h3>' +
          '<p class="card-subtitle" style="margin:0;">Fictional campus spots — tap one to filter its meals above.</p>' +
        '</div>' +
        (mealFilters.restaurantId !== 'all'
          ? '<button type="button" class="btn btn-outline btn-sm" id="clear-rest-filter-btn">Show all restaurants</button>'
          : '') +
      '</div>' +
      '<div class="restaurants-strip">' +
        restList.map(function (r) {
          const isSelected = mealFilters.restaurantId === r.id;
          return (
            '<article class="restaurant-card ' + (isSelected ? 'is-active' : '') + '">' +
              renderMediaHTML(r, '<span class="badge badge-neutral">' + escapeHTML(r.neighborhood) + '</span>') +
              '<div>' +
                '<h4 class="meal-title">' + escapeHTML(r.name) + '</h4>' +
                '<div class="restaurant-meta">' +
                  '<span>' + escapeHTML(r.cuisine) + '</span>' +
                  '<span>Hours: ' + escapeHTML(r.hours) + ' · Avg ' + escapeHTML(r.avgMeal) + '</span>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn ' + (isSelected ? 'btn-primary' : 'btn-outline') + ' btn-sm" data-filter-rest="' + r.id + '">' +
                (isSelected ? 'Showing menu (Clear)' : 'Filter menu') +
              '</button>' +
            '</article>'
          );
        }).join('') +
      '</div>';

    attachImageFallbacks(strip);

    const clearRestBtn = document.getElementById('clear-rest-filter-btn');
    if (clearRestBtn) {
      clearRestBtn.addEventListener('click', function () {
        mealFilters.restaurantId = 'all';
        renderMealsResults();
        renderRestaurantsStrip();
      });
    }

    strip.querySelectorAll('[data-filter-rest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rid = btn.getAttribute('data-filter-rest');
        mealFilters.restaurantId = mealFilters.restaurantId === rid ? 'all' : rid;
        renderMealsResults();
        renderRestaurantsStrip();
        if (mealFilters.restaurantId !== 'all') {
          const resultsEl = document.getElementById('meals-results-area');
          if (resultsEl) resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function renderMealsSection() {
    secMeals.innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-eyebrow">Step 2 · Pick Meals</span>' +
          '<h2 id="meals-heading" class="section-title">Meal suggestions</h2>' +
          '<p class="section-subtitle" id="meals-header-sub"></p>' +
        '</div>' +
      '</div>' +

      '<div class="filters-bar" aria-label="Filter meals">' +
        '<div class="field">' +
          '<label class="field-label" for="meal-search-input">Search meals or restaurants</label>' +
          '<input id="meal-search-input" class="input" type="search" placeholder="e.g. rajma, tofu, Copper Kettle" value="' + escapeHTML(mealFilters.query) + '" />' +
        '</div>' +
        '<div class="field">' +
          '<label class="field-label" for="meal-diet-filter">Dietary preference</label>' +
          '<select id="meal-diet-filter" class="select">' +
            '<option value="none"' + (mealFilters.diet === 'none' ? ' selected' : '') + '>All options</option>' +
            '<option value="vegetarian"' + (mealFilters.diet === 'vegetarian' ? ' selected' : '') + '>Vegetarian</option>' +
            '<option value="vegan"' + (mealFilters.diet === 'vegan' ? ' selected' : '') + '>Vegan</option>' +
            '<option value="non_vegetarian"' + (mealFilters.diet === 'non_vegetarian' ? ' selected' : '') + '>Non-vegetarian</option>' +
          '</select>' +
        '</div>' +
        '<div class="field">' +
          '<label class="field-label" for="meal-cat-filter">Meal type</label>' +
          '<select id="meal-cat-filter" class="select">' +
            '<option value="all"' + (mealFilters.category === 'all' ? ' selected' : '') + '>All types</option>' +
            '<option value="breakfast"' + (mealFilters.category === 'breakfast' ? ' selected' : '') + '>Breakfast</option>' +
            '<option value="snacks"' + (mealFilters.category === 'snacks' ? ' selected' : '') + '>Snacks</option>' +
            '<option value="lunch"' + (mealFilters.category === 'lunch' ? ' selected' : '') + '>Lunch</option>' +
            '<option value="dinner"' + (mealFilters.category === 'dinner' ? ' selected' : '') + '>Dinner</option>' +
            '<option value="drinks"' + (mealFilters.category === 'drinks' ? ' selected' : '') + '>Drinks</option>' +
          '</select>' +
        '</div>' +
        '<div class="field">' +
          '<label class="field-label" for="meal-nutri-filter">Nutrition priority</label>' +
          '<select id="meal-nutri-filter" class="select">' +
            '<option value="balanced"' + (mealFilters.nutrition === 'balanced' ? ' selected' : '') + '>Balanced</option>' +
            '<option value="more_protein"' + (mealFilters.nutrition === 'more_protein' ? ' selected' : '') + '>More protein</option>' +
            '<option value="more_fibre"' + (mealFilters.nutrition === 'more_fibre' ? ' selected' : '') + '>More fibre</option>' +
          '</select>' +
        '</div>' +
      '</div>' +

      '<div id="meals-results-area"></div>' +
      '<div id="meals-restaurants-area"></div>';

    renderMealsResults();
    renderRestaurantsStrip();

    const searchInput = document.getElementById('meal-search-input');
    searchInput.addEventListener('input', function () {
      mealFilters.query = searchInput.value;
      renderMealsResults();
    });

    document.getElementById('meal-diet-filter').addEventListener('change', function (e) {
      mealFilters.diet = e.target.value;
      renderMealsResults();
    });
    document.getElementById('meal-cat-filter').addEventListener('change', function (e) {
      mealFilters.category = e.target.value;
      renderMealsResults();
    });
    document.getElementById('meal-nutri-filter').addEventListener('change', function (e) {
      mealFilters.nutrition = e.target.value;
      renderMealsResults();
    });
  }

  function recordMealActivity(mealId, status) {
    const meal = D.MEALS.find(function (m) { return m.id === mealId; });
    if (!meal) return;
    const rest = D.RESTAURANTS[meal.restaurantId];
    const cost = D.calculateMealCost(meal.itemPrice, meal.fee);

    state.activities = [{
      id: generateId('act'),
      mealId: meal.id,
      mealName: meal.name,
      restaurantName: rest.name,
      itemPrice: cost.itemPrice,
      estimatedTax: cost.estimatedTax,
      estimatedFee: cost.estimatedFee,
      amount: cost.total,
      status: status,
      timestamp: formatCurrentTimeLabel()
    }].concat(state.activities);

    shouldPopSummary = true;
    saveState();
    renderSummarySection();
    updateBudgetBreakdownCard();
    renderMealsResults();
    renderSpendingSection();

    const updated = D.computeBudgetSummary(state);
    if (status === 'planned') {
      showBanner('Reserved ' + D.formatINR(cost.total) + ' for ' + meal.name + '. Available balance: ' + D.formatINR(updated.availableBalance) + '.', updated.availableBalance < 0 ? 'warning' : 'success');
    } else {
      showBanner('Marked ' + meal.name + ' (' + D.formatINR(cost.total) + ') as eaten. Available balance: ' + D.formatINR(updated.availableBalance) + '.', updated.availableBalance < 0 ? 'warning' : 'success');
    }
  }

  function openOrderReviewModal(mealId) {
    const meal = D.MEALS.find(function (m) { return m.id === mealId; });
    if (!meal) return;
    const rest = D.RESTAURANTS[meal.restaurantId];
    const cost = D.calculateMealCost(meal.itemPrice, meal.fee);
    const summary = D.computeBudgetSummary(state);
    const fits = cost.total <= summary.availableBalance;

    const html =
      '<div class="callout ' + (fits ? 'callout-info' : 'callout-danger') + '">' +
        (fits
          ? 'Fits within your ' + D.formatINR(summary.availableBalance) + ' available balance.'
          : 'Exceeds your available balance by ' + D.formatINR(cost.total - summary.availableBalance) + '.') +
      '</div>' +
      '<div>' +
        '<strong>' + escapeHTML(meal.name) + '</strong>' +
        '<div class="meal-restaurant">' + escapeHTML(rest.name) + ' · ' + escapeHTML(rest.neighborhood) + ' · Est. ' + escapeHTML(meal.prepTime) + '</div>' +
      '</div>' +
      '<div class="price-breakdown">' +
        '<div class="price-line"><span>Item price</span><span>' + D.formatINR(cost.itemPrice) + '</span></div>' +
        '<div class="price-line"><span>Estimated tax (5%)</span><span>' + D.formatINR(cost.estimatedTax) + '</span></div>' +
        '<div class="price-line"><span>Estimated platform &amp; delivery fee</span><span>' + D.formatINR(cost.estimatedFee) + '</span></div>' +
        '<div class="price-total"><span>Full estimated total</span><span>' + D.formatINR(cost.total) + '</span></div>' +
      '</div>' +
      '<p class="card-subtitle" style="margin:0;">Sample showcase action: confirming records a simulated order in your Spending Review. No real order or payment occurs.</p>' +
      '<div class="modal-footer">' +
        '<button type="button" class="btn btn-outline" id="modal-cancel-order-btn">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="modal-confirm-order-btn">Confirm simulated order</button>' +
      '</div>';

    openModal('Review simulated order', html);

    document.getElementById('modal-cancel-order-btn').addEventListener('click', function (e) {
      e.preventDefault();
      closeModal();
    });
    const confirmBtn = document.getElementById('modal-confirm-order-btn');
    confirmBtn.addEventListener('click', function () {
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Simulating order...';

      setTimeout(function () {
        state.activities = [{
          id: generateId('act'),
          mealId: meal.id,
          mealName: meal.name,
          restaurantName: rest.name,
          itemPrice: cost.itemPrice,
          estimatedTax: cost.estimatedTax,
          estimatedFee: cost.estimatedFee,
          amount: cost.total,
          status: 'simulated_order',
          timestamp: formatCurrentTimeLabel()
        }].concat(state.activities);

        shouldPopSummary = true;
        saveState();
        closeModal();
        renderSummarySection();
        updateBudgetBreakdownCard();
        renderMealsResults();
        renderSpendingSection();
        showBanner('Simulated order confirmed for ' + meal.name + ' (' + D.formatINR(cost.total) + '). No real order or payment occurred.', 'success');
      }, 240);
    });
  }

  /* --------------------------------------------------------------------------
     SECTION 4: GROUP DINNER PLANNER
     -------------------------------------------------------------------------- */
  function renderGroupVenuesArea() {
    const container = document.getElementById('group-venues-area');
    if (!container) return;

    const gd = state.groupDinner;
    const people = gd.people;

    const evaluatedVenues = D.GROUP_VENUES.map(function (venue) {
      const evalResult = D.evaluateGroupVenue(venue, people);
      return {
        venue: venue,
        cost: evalResult.cost,
        worksForEveryone: evalResult.worksForEveryone,
        issues: evalResult.issues
      };
    });

    let venuesHTML = '';
    if (gd.splitMode === 'even') {
      venuesHTML = '<div class="grid-2">' + evaluatedVenues.map(function (item) {
        const v = item.venue;
        const isSelected = gd.selectedVenueId === v.id;
        const statusBadge = item.worksForEveryone
          ? '<span class="badge badge-success">Works for everyone</span>'
          : '<span class="badge badge-danger">Needs adjustment</span>';

        return (
          '<article class="venue-card ' + (isSelected ? 'is-selected' : '') + '">' +
            renderMediaHTML(v, statusBadge) +

            '<div>' +
              '<h3 class="meal-title">' + escapeHTML(v.venueName) + '</h3>' +
              '<div class="meal-restaurant">' + escapeHTML(v.neighborhood) + ' · ' + escapeHTML(v.optionName) + '</div>' +
            '</div>' +

            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
              '<span class="badge badge-neutral">' + escapeHTML(v.dietLabel) + '</span>' +
              '<span class="badge badge-neutral">' + v.calories + ' kcal · ' + v.protein + 'g protein · ' + v.fibre + 'g fibre</span>' +
            '</div>' +

            '<p class="card-subtitle" style="margin:0;">' + escapeHTML(v.note) + '</p>' +

            (item.issues.length > 0
              ? '<ul class="issue-list">' + item.issues.map(function (iss) {
                  return '<li>' + escapeHTML(iss.reason) + '</li>';
                }).join('') + '</ul>'
              : '') +

            '<div class="price-breakdown">' +
              '<div class="price-line"><span>Per-person item + 5% tax + fee</span><span>' + D.formatINR(item.cost.itemPrice) + ' + ' + D.formatINR(item.cost.estimatedTax) + ' + ' + D.formatINR(item.cost.estimatedFee) + '</span></div>' +
              '<div class="price-total"><span>' + people.length + ' ' + (people.length === 1 ? 'person' : 'people') + ' · ' + D.formatINR(item.cost.total * people.length) + ' total · ' + D.formatINR(item.cost.total) + ' each</span></div>' +
            '</div>' +

            '<button type="button" class="btn ' + (isSelected ? 'btn-primary' : 'btn-outline') + '" data-select-venue="' + v.id + '">' +
              (isSelected ? 'Selected for group' : 'Choose this venue') +
            '</button>' +
          '</article>'
        );
      }).join('') + '</div>';
    } else {
      venuesHTML = '<div class="card"><h3 class="card-title">Assign a meal option per person</h3><p class="card-subtitle">Pick a specific option for each friend based on their own limit and diet.</p><div class="people-list">' +
        people.map(function (person) {
          const chosenId = gd.perPersonChoices[person.id] || D.GROUP_VENUES[0].id;
          const chosenVenue = D.GROUP_VENUES.find(function (v) { return v.id === chosenId; }) || D.GROUP_VENUES[0];
          const cost = D.calculateMealCost(chosenVenue.itemPrice, chosenVenue.fee);
          const fitsBudget = cost.total <= person.budgetLimit;
          const fitsDiet = D.venueSupportsDiet(chosenVenue, person.diet);
          const dietLabel =
            person.diet === 'none'
              ? 'No preference'
              : person.diet === 'non_vegetarian'
                ? 'Non-vegetarian'
                : person.diet;

          return (
            '<div class="activity-row">' +
              '<div>' +
                '<strong>' + escapeHTML(person.name) + '</strong>' +
                '<div class="meal-restaurant">Limit: ' + D.formatINR(person.budgetLimit) + ' · ' + escapeHTML(dietLabel) + '</div>' +
              '</div>' +
              '<div class="field">' +
                '<label class="field-label" for="pchoice-' + person.id + '">Chosen option for ' + escapeHTML(person.name) + '</label>' +
                '<select id="pchoice-' + person.id + '" class="select" data-person-choice="' + person.id + '">' +
                  D.GROUP_VENUES.map(function (v) {
                    const vc = D.calculateMealCost(v.itemPrice, v.fee);
                    return '<option value="' + v.id + '"' + (v.id === chosenVenue.id ? ' selected' : '') + '>' + escapeHTML(v.venueName + ' — ' + v.optionName + ' (' + D.formatINR(vc.total) + ')') + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div>' +
                (fitsBudget && fitsDiet
                  ? '<span class="badge badge-success">Fits ' + escapeHTML(person.name) + '</span>'
                  : '<span class="badge badge-danger">' + (!fitsDiet ? 'Diet mismatch' : 'Over limit by ' + D.formatINR(cost.total - person.budgetLimit)) + '</span>') +
              '</div>' +
            '</div>'
          );
        }).join('') +
      '</div></div>';
    }

    container.innerHTML = venuesHTML;
    attachImageFallbacks(container);

    container.querySelectorAll('[data-select-venue]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const vid = btn.getAttribute('data-select-venue');
        gd.selectedVenueId = vid;
        const nextChoices = Object.assign({}, gd.perPersonChoices);
        gd.people.forEach(function (p) {
          nextChoices[p.id] = vid;
        });
        gd.perPersonChoices = nextChoices;
        saveState();
        renderGroupVenuesArea();
      });
    });

    container.querySelectorAll('[data-person-choice]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const pid = sel.getAttribute('data-person-choice');
        gd.perPersonChoices = Object.assign({}, gd.perPersonChoices, {});
        gd.perPersonChoices[pid] = sel.value;
        saveState();
        renderGroupVenuesArea();
      });
    });
  }

  function renderGroupPeopleList() {
    const listEl = document.getElementById('group-people-list');
    if (!listEl) return;

    const gd = state.groupDinner;
    const people = gd.people;
    const isLastPerson = people.length <= 1;

    listEl.innerHTML = people.map(function (person, idx) {
      const safeName = person.name.trim() || ('Diner ' + (idx + 1));
      return (
        '<div class="person-card" data-person-id="' + person.id + '">' +
          '<div class="person-card-header">' +
            '<strong data-person-heading="' + person.id + '">' + escapeHTML(safeName) + '</strong>' +
            '<button type="button" class="btn btn-danger-outline btn-sm" data-remove-person="' + person.id + '" aria-label="Remove ' + escapeHTML(safeName) + '"' + (isLastPerson ? ' disabled' : '') + '>' +
              'Remove ' + escapeHTML(safeName) +
            '</button>' +
          '</div>' +
          (isLastPerson ? '<p class="stat-note" style="margin:0;">At least one diner is required for a group plan.</p>' : '') +
          '<div class="person-fields">' +
            '<div class="field">' +
              '<label class="field-label" for="pname-' + person.id + '">Name</label>' +
              '<input id="pname-' + person.id + '" class="input" type="text" value="' + escapeHTML(person.name) + '" data-person-field="name" data-person-id="' + person.id + '" />' +
            '</div>' +
            '<div class="field">' +
              '<label class="field-label" for="plimit-' + person.id + '">Limit (₹)</label>' +
              '<input id="plimit-' + person.id + '" class="input" type="number" inputmode="numeric" min="50" max="5000" step="10" value="' + escapeHTML(person.budgetLimit) + '" data-person-field="budgetLimit" data-person-id="' + person.id + '" />' +
            '</div>' +
            '<div class="field">' +
              '<label class="field-label" for="pdiet-' + person.id + '">Diet</label>' +
              '<select id="pdiet-' + person.id + '" class="select" data-person-field="diet" data-person-id="' + person.id + '">' +
                '<option value="none"' + (person.diet === 'none' ? ' selected' : '') + '>No preference</option>' +
                '<option value="vegetarian"' + (person.diet === 'vegetarian' ? ' selected' : '') + '>Vegetarian</option>' +
                '<option value="vegan"' + (person.diet === 'vegan' ? ' selected' : '') + '>Vegan</option>' +
                '<option value="non_vegetarian"' + (person.diet === 'non_vegetarian' ? ' selected' : '') + '>Non-vegetarian</option>' +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<label class="field-label" for="pnutri-' + person.id + '">Nutrition</label>' +
              '<select id="pnutri-' + person.id + '" class="select" data-person-field="nutritionPriority" data-person-id="' + person.id + '">' +
                '<option value="balanced"' + (person.nutritionPriority === 'balanced' ? ' selected' : '') + '>Balanced</option>' +
                '<option value="more_protein"' + (person.nutritionPriority === 'more_protein' ? ' selected' : '') + '>More protein</option>' +
                '<option value="more_fibre"' + (person.nutritionPriority === 'more_fibre' ? ' selected' : '') + '>More fibre</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    listEl.querySelectorAll('[data-remove-person]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const pid = btn.getAttribute('data-remove-person');
        if (gd.people.length <= 1) return;
        const removed = gd.people.find(function (p) { return p.id === pid; });
        gd.people = gd.people.filter(function (p) { return p.id !== pid; });
        const nextChoices = Object.assign({}, gd.perPersonChoices);
        delete nextChoices[pid];
        gd.perPersonChoices = nextChoices;
        saveState();
        renderGroupPeopleList();
        renderGroupVenuesArea();
        if (removed) {
          showBanner('Removed ' + removed.name + ' from the group dinner.', 'success');
        }
      });
    });

    listEl.querySelectorAll('[data-person-field]').forEach(function (input) {
      const evt = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(evt, function () {
        const pid = input.getAttribute('data-person-id');
        const field = input.getAttribute('data-person-field');
        gd.people = gd.people.map(function (p) {
          if (p.id !== pid) return p;
          const updated = Object.assign({}, p);
          if (field === 'budgetLimit') {
            updated.budgetLimit = Math.max(0, Math.round(Number(input.value) || 0));
          } else {
            updated[field] = input.value;
          }
          return updated;
        });

        if (field === 'name') {
          const safe = input.value.trim() || 'Diner';
          const heading = listEl.querySelector('[data-person-heading="' + pid + '"]');
          const remBtn = listEl.querySelector('[data-remove-person="' + pid + '"]');
          if (heading) heading.textContent = safe;
          if (remBtn) {
            remBtn.textContent = 'Remove ' + safe;
            remBtn.setAttribute('aria-label', 'Remove ' + safe);
          }
        }

        saveState();
        renderGroupVenuesArea();
      });
    });
  }

  function renderGroupSection() {
    const gd = state.groupDinner;
    const lastConfHTML = gd.lastConfirmation
      ? '<div class="callout callout-info" style="margin-bottom:16px;"><strong>Last saved sample plan:</strong> ' + escapeHTML(gd.lastConfirmation) + '</div>'
      : '';

    secGroup.innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-eyebrow">Step 3 · Eat Together</span>' +
          '<h2 id="group-heading" class="section-title">Group dinner planner</h2>' +
          '<p class="section-subtitle">Check which fictional venues fit everyone’s personal spending limit and food restrictions.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="review-dinner-plan-btn">Review dinner plan</button>' +
      '</div>' +

      lastConfHTML +

      '<div class="card" style="margin-bottom:16px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px;">' +
          '<div>' +
            '<h3 class="card-title">People &amp; personal limits</h3>' +
            '<p class="card-subtitle" style="margin-bottom:0;">Edit names, limits, or diets to test compatibility live.</p>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="add-person-btn">+ Add person</button>' +
        '</div>' +
        '<div class="people-list" id="group-people-list"></div>' +
      '</div>' +

      '<div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:14px;">' +
        '<h3 class="card-title" style="margin:0;">Sample dinner venues</h3>' +
        '<div class="segmented" style="max-width:420px;" role="group" aria-label="Cost splitting mode">' +
          '<button type="button" class="segmented-btn ' + (gd.splitMode === 'even' ? 'is-active' : '') + '" data-split-mode="even">Split evenly</button>' +
          '<button type="button" class="segmented-btn ' + (gd.splitMode === 'individual' ? 'is-active' : '') + '" data-split-mode="individual">Per-person choices</button>' +
        '</div>' +
      '</div>' +

      '<div id="group-venues-area"></div>';

    renderGroupPeopleList();
    renderGroupVenuesArea();

    document.getElementById('add-person-btn').addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const existingNames = gd.people.map(function (p) { return p.name.trim().toLowerCase(); });
      let nextNum = 1;
      while (existingNames.indexOf('friend ' + nextNum) !== -1) {
        nextNum += 1;
      }
      const newId = generateId('person');
      const newPerson = {
        id: newId,
        name: 'Friend ' + nextNum,
        budgetLimit: 220,
        diet: 'none',
        nutritionPriority: 'balanced'
      };
      gd.people = gd.people.concat([newPerson]);
      gd.perPersonChoices = Object.assign({}, gd.perPersonChoices);
      gd.perPersonChoices[newId] = gd.selectedVenueId || D.GROUP_VENUES[0].id;
      saveState();
      renderGroupPeopleList();
      renderGroupVenuesArea();
      showBanner('Added ' + newPerson.name + ' to the group dinner.', 'success');
    });

    secGroup.querySelectorAll('[data-split-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        gd.splitMode = btn.getAttribute('data-split-mode');
        secGroup.querySelectorAll('[data-split-mode]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        saveState();
        renderGroupVenuesArea();
      });
    });

    document.getElementById('review-dinner-plan-btn').addEventListener('click', openGroupReviewModal);
  }

  function openGroupReviewModal() {
    const gd = state.groupDinner;
    const people = gd.people;

    let groupTotal = 0;
    let rowsHTML = '';
    let hasWarning = false;

    if (gd.splitMode === 'even') {
      const venue = D.GROUP_VENUES.find(function (v) { return v.id === gd.selectedVenueId; }) || D.GROUP_VENUES[0];
      const evalRes = D.evaluateGroupVenue(venue, people);
      hasWarning = !evalRes.worksForEveryone;
      groupTotal = evalRes.cost.total * people.length;

      rowsHTML = people.map(function (p) {
        return (
          '<div class="price-line">' +
            '<span>' + escapeHTML(p.name) + ' · ' + escapeHTML(venue.venueName) + '</span>' +
            '<strong>' + D.formatINR(evalRes.cost.total) + '</strong>' +
          '</div>'
        );
      }).join('');
    } else {
      rowsHTML = people.map(function (p) {
        const vid = gd.perPersonChoices[p.id] || D.GROUP_VENUES[0].id;
        const venue = D.GROUP_VENUES.find(function (v) { return v.id === vid; }) || D.GROUP_VENUES[0];
        const cost = D.calculateMealCost(venue.itemPrice, venue.fee);
        groupTotal += cost.total;
        if (cost.total > p.budgetLimit || !D.venueSupportsDiet(venue, p.diet)) {
          hasWarning = true;
        }
        return (
          '<div class="price-line">' +
            '<span>' + escapeHTML(p.name) + ' · ' + escapeHTML(venue.venueName) + '</span>' +
            '<strong>' + D.formatINR(cost.total) + '</strong>' +
          '</div>'
        );
      }).join('');
    }

    const html =
      '<div class="callout ' + (hasWarning ? 'callout-danger' : 'callout-info') + '">' +
        (hasWarning
          ? 'One or more people have a budget or dietary mismatch in this selection.'
          : 'Works for everyone! All budgets and dietary preferences are respected.') +
      '</div>' +
      '<div class="price-breakdown" style="border-top:none; padding-top:0; gap:8px;">' +
        rowsHTML +
        '<div class="price-total" style="border-top:1px solid var(--border); padding-top:8px;">' +
          '<span>Estimated group total (' + people.length + ' people)</span>' +
          '<span>' + D.formatINR(groupTotal) + '</span>' +
        '</div>' +
      '</div>' +
      '<p class="card-subtitle" style="margin:0;">This only saves a sample dinner plan locally. It does not reserve a real table or place an order.</p>' +
      '<div class="modal-footer">' +
        '<button type="button" class="btn btn-outline" id="modal-cancel-group-btn">Back</button>' +
        '<button type="button" class="btn btn-primary" id="modal-confirm-group-btn">Confirm simulated dinner plan</button>' +
      '</div>';

    openModal('Review dinner plan', html);

    document.getElementById('modal-cancel-group-btn').addEventListener('click', function (e) {
      e.preventDefault();
      closeModal();
    });
    const confirmBtn = document.getElementById('modal-confirm-group-btn');
    confirmBtn.addEventListener('click', function () {
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Saving sample plan...';

      setTimeout(function () {
        const msg = people.length + ' people · Est. group total ' + D.formatINR(groupTotal) + ' (' + (gd.splitMode === 'even' ? 'split evenly' : 'per-person choices') + ')';
        gd.lastConfirmation = msg + ' — saved as a sample plan only.';
        saveState();
        closeModal();
        renderGroupSection();
        showBanner('Simulated dinner plan saved (' + msg + '). This did not reserve a real table or place an order.', 'success');
      }, 240);
    });
  }

  /* --------------------------------------------------------------------------
     SECTION 5: SPENDING REVIEW
     -------------------------------------------------------------------------- */
  function renderSpendingSection() {
    const summary = D.computeBudgetSummary(state);
    const denom = Math.max(summary.totalBudget, summary.completedSpending + summary.reservedSpending, 1);

    const compPct = Math.round((summary.completedSpending / denom) * 100);
    const resPct = Math.round((summary.reservedSpending / denom) * 100);
    const availPct = Math.max(0, 100 - compPct - resPct);

    const activitiesHTML = state.activities.length === 0
      ? '<div class="empty-state"><h3 class="card-title">No meal activity yet</h3><p class="card-subtitle">Plan, mark eaten, or simulate an order in Meal Suggestions to see it here.</p><a href="#meals" class="btn btn-primary">Browse meals</a></div>'
      : '<div class="activity-list">' + state.activities.map(function (act) {
          const badge =
            act.status === 'planned'
              ? '<span class="badge badge-warning">Planned (reserved)</span>'
              : act.status === 'simulated_order'
                ? '<span class="badge badge-info">Simulated order</span>'
                : '<span class="badge badge-success">Completed</span>';

          const actions = act.status === 'planned'
            ? '<button type="button" class="btn btn-secondary btn-sm" data-act-complete="' + act.id + '">Mark eaten</button>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-act-remove="' + act.id + '">Remove</button>'
            : '<button type="button" class="btn btn-outline btn-sm" data-act-edit="' + act.id + '">Correct amount</button>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-act-remove="' + act.id + '">Undo</button>';

          return (
            '<div class="activity-row">' +
              '<div class="activity-top">' +
                '<div>' +
                  '<strong>' + escapeHTML(act.mealName) + '</strong>' +
                  '<div class="meal-restaurant">' + escapeHTML(act.restaurantName) + ' · ' + escapeHTML(act.timestamp) + '</div>' +
                '</div>' +
                '<div style="font-weight:800; font-size:1.05rem;">' + D.formatINR(act.amount) + '</div>' +
              '</div>' +
              '<div>' + badge + '</div>' +
              '<div class="activity-actions">' + actions + '</div>' +
            '</div>'
          );
        }).join('') + '</div>';

    secSpending.innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-eyebrow">Step 4 · Review</span>' +
          '<h2 id="spending-heading" class="section-title">Spending review</h2>' +
          '<p class="section-subtitle">Completed spending, simulated orders, and reserved plans are clearly separated.</p>' +
        '</div>' +
        '<a href="#meals" class="btn btn-outline">Add or plan a meal</a>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px;">' +
        '<h3 class="card-title">Budget breakdown</h3>' +
        '<p class="card-subtitle">Planned meals are reserved from your available balance, and are <strong>not</strong> counted as completed spending until marked eaten.</p>' +

        '<div class="bar-track" role="img" aria-label="Completed ' + compPct + '%, Reserved ' + resPct + '%, Available ' + availPct + '%">' +
          '<div class="bar-seg-completed" style="width:' + compPct + '%;"></div>' +
          '<div class="bar-seg-reserved" style="width:' + resPct + '%;"></div>' +
          '<div class="bar-seg-available" style="width:' + availPct + '%;"></div>' +
        '</div>' +

        '<div class="legend-grid">' +
          '<div class="legend-item">' +
            '<span class="legend-swatch" style="background:var(--accent);"></span>' +
            '<div><strong>Completed: ' + D.formatINR(summary.completedSpending) + '</strong><div class="stat-note">' + compPct + '% of budget</div></div>' +
          '</div>' +
          '<div class="legend-item">' +
            '<span class="legend-swatch" style="background:#F59E0B;"></span>' +
            '<div><strong>Reserved: ' + D.formatINR(summary.reservedSpending) + '</strong><div class="stat-note">' + resPct + '% of budget</div></div>' +
          '</div>' +
          '<div class="legend-item">' +
            '<span class="legend-swatch" style="background:#16A34A;"></span>' +
            '<div><strong>Available: ' + D.formatINR(Math.max(0, summary.availableBalance)) + '</strong><div class="stat-note">' + availPct + '% remaining</div></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<h3 class="card-title">Activity log</h3>' +
        '<p class="card-subtitle">Undo or remove planned items, or correct completed amounts anytime.</p>' +
        activitiesHTML +
      '</div>';

    secSpending.querySelectorAll('[data-act-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-act-remove');
        const target = state.activities.find(function (a) { return a.id === id; });
        state.activities = state.activities.filter(function (a) { return a.id !== id; });
        shouldPopSummary = true;
        saveState();
        renderSummarySection();
        updateBudgetBreakdownCard();
        renderMealsResults();
        renderSpendingSection();
        if (target) {
          showBanner('Removed "' + target.mealName + '" (' + D.formatINR(target.amount) + ').', 'success');
        }
      });
    });

    secSpending.querySelectorAll('[data-act-complete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-act-complete');
        const target = state.activities.find(function (a) { return a.id === id; });
        if (!target) return;
        state.activities = state.activities.map(function (a) {
          if (a.id !== id) return a;
          return Object.assign({}, a, { status: 'completed', timestamp: formatCurrentTimeLabel() });
        });
        shouldPopSummary = true;
        saveState();
        renderSummarySection();
        updateBudgetBreakdownCard();
        renderMealsResults();
        renderSpendingSection();
        showBanner('Moved "' + target.mealName + '" from reserved to completed spending.', 'success');
      });
    });

    secSpending.querySelectorAll('[data-act-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openEditAmountModal(btn.getAttribute('data-act-edit'));
      });
    });
  }

  function openEditAmountModal(actId) {
    const act = state.activities.find(function (a) { return a.id === actId; });
    if (!act) return;

    const html =
      '<p class="card-subtitle" style="margin:0;">Adjust the recorded amount for <strong>' + escapeHTML(act.mealName) + '</strong>.</p>' +
      '<div class="field">' +
        '<label class="field-label" for="edit-act-amount">Recorded total (₹)</label>' +
        '<input id="edit-act-amount" class="input" type="number" inputmode="numeric" min="1" max="50000" step="1" value="' + escapeHTML(act.amount) + '" />' +
        '<span id="edit-act-error" class="field-error" hidden></span>' +
      '</div>' +
      '<div class="modal-footer">' +
        '<button type="button" class="btn btn-outline" id="edit-cancel-btn">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="edit-save-btn">Save correction</button>' +
      '</div>';

    openModal('Correct completed amount', html);

    document.getElementById('edit-cancel-btn').addEventListener('click', function (e) {
      e.preventDefault();
      closeModal();
    });
    document.getElementById('edit-save-btn').addEventListener('click', function () {
      const input = document.getElementById('edit-act-amount');
      const err = document.getElementById('edit-act-error');
      const val = Number(input.value);
      if (!Number.isFinite(val) || val <= 0 || val > 50000) {
        err.textContent = 'Enter a valid amount between ₹1 and ₹50,000.';
        err.hidden = false;
        input.classList.add('is-invalid');
        return;
      }
      const nextAmt = Math.round(val);
      state.activities = state.activities.map(function (a) {
        if (a.id !== actId) return a;
        return Object.assign({}, a, { amount: nextAmt });
      });
      shouldPopSummary = true;
      saveState();
      closeModal();
      renderSummarySection();
      updateBudgetBreakdownCard();
      renderMealsResults();
      renderSpendingSection();
      showBanner('Updated "' + act.mealName + '" to ' + D.formatINR(nextAmt) + '.', 'success');
    });
  }

  /* --------------------------------------------------------------------------
     Scroll Spy for Sticky Anchor Nav
     -------------------------------------------------------------------------- */
  function setupScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    const sections = [secSummary, secBudget, secMeals, secGroup, secSpending];
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          anchorLinks.forEach(function (link) {
            if (link.getAttribute('data-section') === id) {
              link.classList.add('is-active');
            } else {
              link.classList.remove('is-active');
            }
          });
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 });

    sections.forEach(function (sec) {
      if (sec) observer.observe(sec);
    });
  }

  /* --------------------------------------------------------------------------
     Init
     -------------------------------------------------------------------------- */
  function renderAll() {
    updateDemoChip();
    renderSummarySection();
    renderBudgetSection();
    renderMealsSection();
    renderGroupSection();
    renderSpendingSection();
  }

  if (loadDemoBtn) {
    loadDemoBtn.addEventListener('click', loadDemoData);
  }
  resetPlanBtn.addEventListener('click', resetPlan);
  renderAll();
  setupScrollSpy();
})();
