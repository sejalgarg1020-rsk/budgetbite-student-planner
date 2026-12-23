/**
 * BudgetBite — Fictional Sample Data & Budget Math Helpers
 * All restaurants, neighborhoods, menus, prices, nutrition values, fees, and people are fictional.
 */

(function (global) {
  'use strict';

  const CURRENCY_SYMBOL = '₹';

  function formatINR(amount) {
    const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
    const sign = safe < 0 ? '-' : '';
    const abs = Math.abs(safe);
    return sign + CURRENCY_SYMBOL + abs.toLocaleString('en-IN');
  }

  function calculateMealCost(itemPrice, fee) {
    const price = Math.max(0, Math.round(Number(itemPrice) || 0));
    const estimatedFee = Math.max(0, Math.round(Number(fee) || 0));
    const estimatedTax = Math.round(price * 0.05);
    const total = price + estimatedTax + estimatedFee;
    return {
      itemPrice: price,
      estimatedTax,
      estimatedFee,
      total
    };
  }

  function svgDataURI(bg1, bg2, innerSvg) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + bg1 + '"/><stop offset="100%" stop-color="' + bg2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="320" height="200" fill="url(#g)"/>' +
      innerSvg +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  /**
   * 6 Fictional nearby restaurants with real interior/food photos + details
   */
  const RESTAURANTS = {
    'copper-kettle': {
      id: 'copper-kettle',
      name: 'Copper Kettle Tiffins',
      neighborhood: 'North Campus Lane',
      cuisine: 'Homestyle Breakfast & Tiffins',
      hours: '7:30 AM – 10:30 PM',
      avgMeal: '₹110 – ₹155',
      accentColor: '#F59E0B',
      imageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Warm sunlit cafe counter and wooden tables at Copper Kettle Tiffins',
      fallbackUrl: svgDataURI('#FFFBEB', '#FDE68A', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#D97706" stroke-width="4"/>')
    },
    'grain-bowl': {
      id: 'grain-bowl',
      name: 'The Grain & Bowl Co.',
      neighborhood: 'Clocktower Market',
      cuisine: 'Millet Bowls & Grill',
      hours: '11:00 AM – 11:00 PM',
      avgMeal: '₹215 – ₹305',
      accentColor: '#059669',
      imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Modern casual dining interior at The Grain & Bowl Co.',
      fallbackUrl: svgDataURI('#ECFDF5', '#A7F3D0', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#059669" stroke-width="4"/>')
    },
    'marigold-kitchen': {
      id: 'marigold-kitchen',
      name: 'Marigold Spice Kitchen',
      neighborhood: 'Banyan Square',
      cuisine: 'North Indian Curries & Rotis',
      hours: '11:30 AM – 11:00 PM',
      avgMeal: '₹160 – ₹210',
      accentColor: '#DC2626',
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Cozy neighborhood dining room with warm lighting at Marigold Spice Kitchen',
      fallbackUrl: svgDataURI('#FEF2F2', '#FECACA', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#DC2626" stroke-width="4"/>')
    },
    'sunbeam-cafe': {
      id: 'sunbeam-cafe',
      name: 'Sunbeam Corner Cafe',
      neighborhood: 'Library Row',
      cuisine: 'Light Snacks & Coolers',
      hours: '8:30 AM – 9:30 PM',
      avgMeal: '₹65 – ₹115',
      accentColor: '#16A34A',
      imageUrl: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Bright corner cafe seating near Library Row at Sunbeam Corner Cafe',
      fallbackUrl: svgDataURI('#F0FDF4', '#BBF7D0', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#16A34A" stroke-width="4"/>')
    },
    'tandoor-yard': {
      id: 'tandoor-yard',
      name: 'Old Brick Tandoor Yard',
      neighborhood: 'Hostel Crossroad',
      cuisine: 'Tandoor Wraps, Thalis & Curries',
      hours: '12:00 PM – 11:30 PM',
      avgMeal: '₹135 – ₹285',
      accentColor: '#EA580C',
      imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Evening brick-walled eatery at Old Brick Tandoor Yard',
      fallbackUrl: svgDataURI('#FFF7ED', '#FED7AA', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#EA580C" stroke-width="4"/>')
    },
    'leaf-bistro': {
      id: 'leaf-bistro',
      name: 'Green Leaf Bistro',
      neighborhood: 'Botanical Walk',
      cuisine: 'Plant-Forward Bowls & Smoothies',
      hours: '9:00 AM – 10:30 PM',
      avgMeal: '₹125 – ₹195',
      accentColor: '#15803D',
      imageUrl: 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Plant-lined casual bistro tables at Green Leaf Bistro',
      fallbackUrl: svgDataURI('#ECFDF5', '#D1FAE5', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#15803D" stroke-width="4"/>')
    }
  };

  /**
   * 14 Fictional meals — each with a unique real food photo + bespoke SVG fallback
   */
  const MEALS = [
    {
      id: 'meal-poha-chai',
      name: 'Kanda Poha & Ginger Chai',
      restaurantId: 'copper-kettle',
      category: 'breakfast',
      diet: 'vegan',
      itemPrice: 92,
      fee: 18,
      calories: 340,
      protein: 9,
      fibre: 6,
      prepTime: '15–20 min',
      illustration: 'bowl',
      accentColor: '#F59E0B',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kande_pohe.jpg?width=640',
      imageAlt: 'Warm bowl of yellow kanda poha with onions and coriander',
      fallbackUrl: svgDataURI('#FFFBEB', '#FDE68A', '<circle cx="160" cy="104" r="52" fill="#FACC15" stroke="#B45309" stroke-width="4"/>')
    },
    {
      id: 'meal-paneer-paratha',
      name: 'Stuffed Paneer Paratha & Curd',
      restaurantId: 'copper-kettle',
      category: 'breakfast',
      diet: 'vegetarian',
      itemPrice: 128,
      fee: 18,
      calories: 490,
      protein: 19,
      fibre: 5,
      prepTime: '20–25 min',
      illustration: 'flatbread',
      accentColor: '#EA580C',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/ALOO_PARATHA.jpg?width=640',
      imageAlt: 'Golden pan-cooked stuffed paratha served with fresh curd',
      fallbackUrl: svgDataURI('#FFF7ED', '#FED7AA', '<ellipse cx="160" cy="104" rx="68" ry="46" fill="#F59E0B" stroke="#B45309" stroke-width="4"/>')
    },
    {
      id: 'meal-sprout-chaat',
      name: 'Roasted Moong Sprout Chaat',
      restaurantId: 'sunbeam-cafe',
      category: 'snacks',
      diet: 'vegan',
      itemPrice: 85,
      fee: 15,
      calories: 245,
      protein: 14,
      fibre: 9,
      prepTime: '12–18 min',
      illustration: 'salad',
      accentColor: '#16A34A',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Moong_Chaat.JPG?width=640',
      imageAlt: 'Fresh bowl of green moong sprout chaat with diced onion, tomato, and lemon',
      fallbackUrl: svgDataURI('#ECFDF5', '#BBF7D0', '<circle cx="160" cy="104" r="52" fill="#22C55E" stroke="#15803D" stroke-width="4"/>')
    },
    {
      id: 'meal-egg-roll',
      name: 'Double Egg & Herb Kathi Wrap',
      restaurantId: 'tandoor-yard',
      category: 'snacks',
      diet: 'non_vegetarian',
      itemPrice: 110,
      fee: 18,
      calories: 410,
      protein: 21,
      fibre: 4,
      prepTime: '15–22 min',
      illustration: 'wrap',
      accentColor: '#D97706',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/EGG_ROLL.JPG?width=640',
      imageAlt: 'Indian street-style egg kathi roll wrapped in a flaky toasted paratha',
      fallbackUrl: svgDataURI('#FEF3C7', '#FDE68A', '<rect x="86" y="76" width="148" height="50" rx="25" fill="#F59E0B" stroke="#92400E" stroke-width="4"/>')
    },
    {
      id: 'meal-rajma-bowl',
      name: 'Homestyle Rajma & Brown Rice Bowl',
      restaurantId: 'marigold-kitchen',
      category: 'lunch',
      diet: 'vegan',
      itemPrice: 145,
      fee: 20,
      calories: 560,
      protein: 20,
      fibre: 13,
      prepTime: '22–28 min',
      illustration: 'bowl',
      accentColor: '#DC2626',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rajma_Chawal.JPG?width=640',
      imageAlt: 'Homestyle rajma masala kidney bean curry served with steamed rice',
      fallbackUrl: svgDataURI('#FEF2F2', '#FECACA', '<circle cx="160" cy="104" r="54" fill="#B91C1C" stroke="#7F1D1D" stroke-width="4"/>')
    },
    {
      id: 'meal-chicken-thali',
      name: 'Mini Grilled Chicken & Dal Thali',
      restaurantId: 'tandoor-yard',
      category: 'lunch',
      diet: 'non_vegetarian',
      itemPrice: 185,
      fee: 22,
      calories: 620,
      protein: 34,
      fibre: 7,
      prepTime: '25–32 min',
      illustration: 'thali',
      accentColor: '#EA580C',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Non_veg_thali.jpg?width=640',
      imageAlt: 'Indian non-vegetarian thali platter with chicken, dal, flatbread, and salad',
      fallbackUrl: svgDataURI('#FFF7ED', '#FED7AA', '<circle cx="160" cy="102" r="58" fill="#FFFFFF" stroke="#9A3412" stroke-width="4"/>')
    },
    {
      id: 'meal-tofu-quinoa',
      name: 'Charred Tofu & Millet Power Bowl',
      restaurantId: 'grain-bowl',
      category: 'lunch',
      diet: 'vegan',
      itemPrice: 195,
      fee: 22,
      calories: 510,
      protein: 26,
      fibre: 11,
      prepTime: '20–25 min',
      illustration: 'salad',
      accentColor: '#059669',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Vegan_Buddha_Bowl.jpg?width=640',
      imageAlt: 'Plant-based grain and vegetable power bowl with seared tofu and greens',
      fallbackUrl: svgDataURI('#ECFDF5', '#A7F3D0', '<circle cx="160" cy="104" r="54" fill="#10B981" stroke="#047857" stroke-width="4"/>')
    },
    {
      id: 'meal-chole-kulche',
      name: 'Spiced Chole & Whole-Wheat Kulche',
      restaurantId: 'marigold-kitchen',
      category: 'lunch',
      diet: 'vegan',
      itemPrice: 135,
      fee: 20,
      calories: 540,
      protein: 16,
      fibre: 10,
      prepTime: '18–25 min',
      illustration: 'flatbread',
      accentColor: '#B45309',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Chole_Kulche_(Indian_Food).jpg?width=640',
      imageAlt: 'Spiced Indian chole chickpea curry served with warm kulche flatbreads',
      fallbackUrl: svgDataURI('#FFFBEB', '#FDE68A', '<circle cx="160" cy="104" r="52" fill="#92400E" stroke="#78350F" stroke-width="4"/>')
    },
    {
      id: 'meal-palak-paneer',
      name: 'Palak Paneer & Two Phulkas',
      restaurantId: 'marigold-kitchen',
      category: 'dinner',
      diet: 'vegetarian',
      itemPrice: 172,
      fee: 20,
      calories: 530,
      protein: 23,
      fibre: 8,
      prepTime: '25–30 min',
      illustration: 'thali',
      accentColor: '#15803D',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Palak_Paneer_and_Wheat_Roti.jpg?width=640',
      imageAlt: 'Vibrant green palak paneer spinach curry served with whole-wheat rotis',
      fallbackUrl: svgDataURI('#F0FDF4', '#BBF7D0', '<circle cx="160" cy="104" r="52" fill="#15803D" stroke="#14532D" stroke-width="4"/>')
    },
    {
      id: 'meal-soya-keema',
      name: 'Smoky Soya Keema & Multigrain Roti',
      restaurantId: 'leaf-bistro',
      category: 'dinner',
      diet: 'vegan',
      itemPrice: 158,
      fee: 18,
      calories: 480,
      protein: 28,
      fibre: 11,
      prepTime: '20–28 min',
      illustration: 'bowl',
      accentColor: '#C2410C',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ghee_Roast_Soya_Keema_with_Mini_Parathas.jpg?width=640',
      imageAlt: 'Spiced Indian soya keema served with warm flatbreads',
      fallbackUrl: svgDataURI('#FFF7ED', '#FFEDD5', '<circle cx="160" cy="104" r="52" fill="#C2410C" stroke="#7C2D12" stroke-width="4"/>')
    },
    {
      id: 'meal-fish-curry-rice',
      name: 'Coastal Pepper Fish & Steamed Rice',
      restaurantId: 'tandoor-yard',
      category: 'dinner',
      diet: 'non_vegetarian',
      itemPrice: 245,
      fee: 25,
      calories: 590,
      protein: 32,
      fibre: 4,
      prepTime: '28–35 min',
      illustration: 'thali',
      accentColor: '#0284C7',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Fish_curry_rice,_Goa.jpg?width=640',
      imageAlt: 'Coastal spiced fish curry served with steamed rice',
      fallbackUrl: svgDataURI('#F0F9FF', '#BAE6FD', '<circle cx="160" cy="104" r="52" fill="#EA580C" stroke="#0369A1" stroke-width="4"/>')
    },
    {
      id: 'meal-paneer-tikka-platter',
      name: 'Herb Paneer Tikka & Mint Salad',
      restaurantId: 'grain-bowl',
      category: 'dinner',
      diet: 'vegetarian',
      itemPrice: 265,
      fee: 25,
      calories: 520,
      protein: 29,
      fibre: 7,
      prepTime: '25–32 min',
      illustration: 'skewer',
      accentColor: '#E11D48',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Assorted_Indian_Barbecue.jpg?width=640',
      imageAlt: 'Charred paneer tikka platter with roasted peppers and fresh salad',
      fallbackUrl: svgDataURI('#FFF1F2', '#FECDD3', '<line x1="74" y1="128" x2="246" y2="72" stroke="#78350F" stroke-width="6"/>')
    },
    {
      id: 'meal-buttermilk-mint',
      name: 'Spiced Chaas & Roasted Jeera',
      restaurantId: 'sunbeam-cafe',
      category: 'drinks',
      diet: 'vegetarian',
      itemPrice: 52,
      fee: 12,
      calories: 95,
      protein: 4,
      fibre: 1,
      prepTime: '10–15 min',
      illustration: 'drink',
      accentColor: '#0EA5E9',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mint_masala_chaas.JPG?width=640',
      imageAlt: 'Chilled glass of spiced masala chaas buttermilk with fresh mint and roasted cumin',
      fallbackUrl: svgDataURI('#F0F9FF', '#E0F2FE', '<path d="M124 46h72l-10 116h-52z" fill="#FFFFFF" stroke="#0284C7" stroke-width="4"/>')
    },
    {
      id: 'meal-peanut-banana-shake',
      name: 'Oat Milk Banana & Peanut Smoothie',
      restaurantId: 'leaf-bistro',
      category: 'drinks',
      diet: 'vegan',
      itemPrice: 108,
      fee: 15,
      calories: 290,
      protein: 13,
      fibre: 6,
      prepTime: '12–16 min',
      illustration: 'drink',
      accentColor: '#D97706',
      imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Banna_Yogurt_Smoothie.jpg?width=640',
      imageAlt: 'Tall glass of creamy banana smoothie',
      fallbackUrl: svgDataURI('#FFFBEB', '#FDE68A', '<path d="M124 46h72l-10 116h-52z" fill="#D97706" stroke="#78350F" stroke-width="4"/>')
    }
  ];

  const GROUP_VENUES = [
    {
      id: 'venue-banyan-thali',
      venueName: 'Banyan Courtyard Kitchen',
      neighborhood: 'Banyan Square',
      optionName: 'Student Mini Thali Combo',
      dietSupport: ['none', 'vegetarian', 'vegan'],
      dietLabel: 'Vegan & Vegetarian thalis',
      itemPrice: 175,
      fee: 15,
      calories: 560,
      protein: 20,
      fibre: 11,
      note: 'Separate vegan & paneer thali plates available at the same price.',
      illustration: 'thali',
      accentColor: '#16A34A',
      imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Warm casual dining room with wooden tables at Banyan Courtyard Kitchen',
      fallbackUrl: svgDataURI('#ECFDF5', '#D1FAE5', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#15803D" stroke-width="4"/>')
    },
    {
      id: 'venue-grain-collective',
      venueName: 'The Grain & Bowl Co.',
      neighborhood: 'Clocktower Market',
      optionName: 'Custom Millet & Protein Bowl',
      dietSupport: ['none', 'vegetarian', 'vegan', 'non_vegetarian'],
      dietLabel: 'Vegan, Veg & Non-Veg bases',
      itemPrice: 205,
      fee: 18,
      calories: 540,
      protein: 27,
      fibre: 12,
      note: 'Each diner picks tofu, paneer, or grilled chicken base.',
      illustration: 'salad',
      accentColor: '#059669',
      imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Bright modern cafe interior at The Grain & Bowl Co.',
      fallbackUrl: svgDataURI('#F0FDF4', '#BAE6FD', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#059669" stroke-width="4"/>')
    },
    {
      id: 'venue-brick-tandoor',
      venueName: 'Old Brick Tandoor Yard',
      neighborhood: 'Hostel Crossroad',
      optionName: 'Tandoor Platter & Dal Makhani Set',
      dietSupport: ['none', 'vegetarian', 'non_vegetarian'],
      dietLabel: 'Vegetarian & Non-Veg (not vegan)',
      itemPrice: 235,
      fee: 20,
      calories: 640,
      protein: 31,
      fibre: 6,
      note: 'Rich dairy-based gravy; no vegan main in this set.',
      illustration: 'skewer',
      accentColor: '#EA580C',
      imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Cozy brick-walled evening eatery at Old Brick Tandoor Yard',
      fallbackUrl: svgDataURI('#FFF7ED', '#FECACA', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#EA580C" stroke-width="4"/>')
    },
    {
      id: 'venue-lantern-noodle',
      venueName: 'Lantern Street Wok',
      neighborhood: 'North Campus Lane',
      optionName: 'Sesame Veg & Tofu Noodle Bowl',
      dietSupport: ['none', 'vegetarian', 'vegan'],
      dietLabel: '100% Vegan-friendly base',
      itemPrice: 160,
      fee: 15,
      calories: 470,
      protein: 18,
      fibre: 8,
      note: 'Budget-friendly table bowl with optional chilli oil.',
      illustration: 'bowl',
      accentColor: '#D97706',
      imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Steaming bowl of sesame vegetable and tofu noodles at Lantern Street Wok',
      fallbackUrl: svgDataURI('#FEF3C7', '#FED7AA', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#B45309" stroke-width="4"/>')
    },
    {
      id: 'venue-terrace-grill',
      venueName: 'Copper Terrace Grill',
      neighborhood: 'Botanical Walk',
      optionName: 'Chef’s Charcoal Skewers & Flatbread',
      dietSupport: ['none', 'non_vegetarian'],
      dietLabel: 'Non-Veg specialty',
      itemPrice: 290,
      fee: 25,
      calories: 680,
      protein: 36,
      fibre: 5,
      note: 'Higher-priced grill menu focused on meat skewers.',
      illustration: 'skewer',
      accentColor: '#E11D48',
      imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=640&q=75',
      imageAlt: 'Evening rooftop dining terrace at Copper Terrace Grill',
      fallbackUrl: svgDataURI('#1E293B', '#334155', '<circle cx="160" cy="100" r="46" fill="#FFFFFF" stroke="#E11D48" stroke-width="4"/>')
    }
  ];

  const DEFAULT_GROUP_PEOPLE = [
    {
      id: 'person-1',
      name: 'Friend 1',
      budgetLimit: 240,
      diet: 'non_vegetarian',
      nutritionPriority: 'more_protein'
    },
    {
      id: 'person-2',
      name: 'Friend 2',
      budgetLimit: 210,
      diet: 'vegetarian',
      nutritionPriority: 'balanced'
    }
  ];

  function createDemoState() {
    const chaatCost = calculateMealCost(85, 15); // 85 + 4 + 15 = 104
    const pohaCost = calculateMealCost(92, 18);  // 92 + 5 + 18 = 115
    return {
      activeTab: 'plan',
      isDemoData: true,
      plan: {
        period: 'daily',
        budget: 350,
        targetMeals: 3,
        diet: 'none',
        nutritionPriority: 'balanced'
      },
      activities: [
        {
          id: 'act-demo-1',
          mealId: 'meal-sprout-chaat',
          mealName: 'Roasted Moong Sprout Chaat',
          restaurantName: 'Sunbeam Corner Cafe',
          itemPrice: chaatCost.itemPrice,
          estimatedTax: chaatCost.estimatedTax,
          estimatedFee: chaatCost.estimatedFee,
          amount: chaatCost.total,
          status: 'completed',
          timestamp: 'Today, 9:15 AM'
        },
        {
          id: 'act-demo-2',
          mealId: 'meal-poha-chai',
          mealName: 'Kanda Poha & Ginger Chai',
          restaurantName: 'Copper Kettle Tiffins',
          itemPrice: pohaCost.itemPrice,
          estimatedTax: pohaCost.estimatedTax,
          estimatedFee: pohaCost.estimatedFee,
          amount: pohaCost.total,
          status: 'planned',
          timestamp: 'Today, 12:30 PM'
        }
      ],
      groupDinner: {
        people: DEFAULT_GROUP_PEOPLE.map(function (p) { return Object.assign({}, p); }),
        splitMode: 'even',
        selectedVenueId: 'venue-banyan-thali',
        perPersonChoices: {
          'person-1': 'venue-banyan-thali',
          'person-2': 'venue-banyan-thali'
        },
        lastConfirmation: null
      }
    };
  }

  function createEmptyState() {
    return {
      activeTab: 'plan',
      isDemoData: false,
      plan: {
        period: 'daily',
        budget: 0,
        targetMeals: 1,
        diet: 'none',
        nutritionPriority: 'balanced'
      },
      activities: [],
      groupDinner: {
        people: DEFAULT_GROUP_PEOPLE.map(function (p) { return Object.assign({}, p); }),
        splitMode: 'even',
        selectedVenueId: 'venue-banyan-thali',
        perPersonChoices: {
          'person-1': 'venue-banyan-thali',
          'person-2': 'venue-banyan-thali'
        },
        lastConfirmation: null
      }
    };
  }

  function createInitialState() {
    return createDemoState();
  }

  function computeBudgetSummary(state) {
    const totalBudget = Math.max(0, Number(state.plan.budget) || 0);
    const targetMeals = Math.max(1, Math.round(Number(state.plan.targetMeals) || 1));

    let completedSpending = 0;
    let reservedSpending = 0;
    let completedCount = 0;
    let plannedCount = 0;

    for (let i = 0; i < state.activities.length; i++) {
      const act = state.activities[i];
      const amt = Math.max(0, Number(act.amount) || 0);
      if (act.status === 'planned') {
        reservedSpending += amt;
        plannedCount += 1;
      } else if (act.status === 'completed' || act.status === 'simulated_order') {
        completedSpending += amt;
        completedCount += 1;
      }
    }

    const availableBalance = totalBudget - completedSpending - reservedSpending;
    const mealsRemaining = Math.max(0, targetMeals - completedCount - plannedCount);

    return {
      totalBudget,
      targetMeals,
      completedSpending,
      reservedSpending,
      availableBalance,
      completedCount,
      plannedCount,
      mealsRemaining
    };
  }

  function matchesDiet(itemDiet, userDiet) {
    if (!userDiet || userDiet === 'none') return true;
    if (userDiet === 'vegetarian') {
      return itemDiet === 'vegetarian' || itemDiet === 'vegan';
    }
    if (userDiet === 'vegan') {
      return itemDiet === 'vegan';
    }
    if (userDiet === 'non_vegetarian') {
      return itemDiet === 'non_vegetarian';
    }
    return true;
  }

  function venueSupportsDiet(venue, userDiet) {
    if (!userDiet || userDiet === 'none') return true;
    return venue.dietSupport.indexOf(userDiet) !== -1;
  }

  function evaluateGroupVenue(venue, people) {
    const cost = calculateMealCost(venue.itemPrice, venue.fee);
    const issues = [];

    if (!people || people.length === 0) {
      return {
        cost,
        worksForEveryone: false,
        issues: [{ personId: 'none', personName: 'Group', reason: 'Add at least one person to evaluate' }]
      };
    }

    for (let i = 0; i < people.length; i++) {
      const person = people[i];
      const limit = Math.max(0, Number(person.budgetLimit) || 0);

      if (cost.total > limit) {
        issues.push({
          personId: person.id,
          personName: person.name,
          reason: 'Exceeds ' + person.name + '’s ' + formatINR(limit) + ' limit by ' + formatINR(cost.total - limit)
        });
      }

      if (!venueSupportsDiet(venue, person.diet)) {
        const dietWord =
          person.diet === 'vegan'
            ? 'vegan'
            : person.diet === 'vegetarian'
              ? 'vegetarian'
              : 'non-vegetarian';
        issues.push({
          personId: person.id,
          personName: person.name,
          reason: 'No ' + dietWord + ' option for ' + person.name
        });
      }
    }

    return {
      cost,
      worksForEveryone: issues.length === 0,
      issues
    };
  }

  function getFoodIllustrationSVG(type, accent) {
    const color = accent || '#F25C05';
    return (
      '<svg viewBox="0 0 120 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect width="120" height="84" rx="12" fill="' + color + '18"/>' +
      '<circle cx="60" cy="44" r="24" fill="#FFFFFF" stroke="' + color + '" stroke-width="3"/>' +
      '<circle cx="60" cy="44" r="14" fill="' + color + '" opacity="0.75"/>' +
      '</svg>'
    );
  }

  global.BudgetBiteData = {
    formatINR,
    calculateMealCost,
    RESTAURANTS,
    MEALS,
    GROUP_VENUES,
    DEFAULT_GROUP_PEOPLE,
    createInitialState,
    createDemoState,
    createEmptyState,
    computeBudgetSummary,
    matchesDiet,
    venueSupportsDiet,
    evaluateGroupVenue,
    getFoodIllustrationSVG
  };
})(window);
