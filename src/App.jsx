import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Utensils,
  Calendar,
  BookOpen,
  Dumbbell,
  TrendingUp,
  Plus,
  Check,
  Trash2,
  Zap,
  Sparkles,
  Scale,
  Cloud,
  RefreshCw,
  Download,
  Upload,
  Search,
  ScanBarcode,
  X,
  ChevronDown,
  ChevronUp,
  Edit3,
  Clock,
  ShoppingBag,
  AlertTriangle,
  ChefHat,
  ArrowRight,
  Layers,
  Info
} from 'lucide-react';

// ============================================================================
// STANDAARD CONFIGURATIE & CLOUD SYNC (REST Realtime DB)
// ============================================================================
const RTDB_BASE_URL = 'https://sabine-app-bcea3-default-rtdb.europe-west1.firebasedatabase.app';

const DEFAULT_GOALS = {
  kcal: 2200,
  protein: 95,
  carbs: 285,
  fat: 70
};

const STORAGE_KEYS = {
  dailyLogs: 'sabine_v3_daily_logs',
  goals: 'sabine_v3_goals',
  weightLogs: 'sabine_v3_weight_logs',
  workouts: 'sabine_v3_workouts',
  customRecipes: 'sabine_v3_custom_recipes',
  deletedRecipeIds: 'sabine_v3_deleted_recipe_ids',
  customProducts: 'sabine_v3_custom_products',
  shiftOverrides: 'sabine_v3_shift_overrides',
  mealOverrides: 'sabine_v3_meal_overrides',
  checkedGroceries: 'sabine_v3_checked_groceries',
  syncCode: 'sabine_v3_sync_code'
};

// ============================================================================
// LOKALE PRODUCTCATALOGUS (Basis supermarktproducten per 100g/ml)
// ============================================================================
const DEFAULT_PRODUCTS = [
  { id: 'prod-1', name: 'Volle kwark', category: 'Zuivel & Eieren', defaultUnit: 'g', per100: { kcal: 96, protein: 8.8, carbs: 3.6, fat: 4.8 }, servings: [{ label: '1 schaaltje (150g)', grams: 150 }, { label: '1 bakje (250g)', grams: 250 }] },
  { id: 'prod-2', name: 'Magere kwark', category: 'Zuivel & Eieren', defaultUnit: 'g', per100: { kcal: 52, protein: 8.9, carbs: 3.8, fat: 0.2 }, servings: [{ label: '1 schaaltje (150g)', grams: 150 }, { label: '1 bakje (250g)', grams: 250 }] },
  { id: 'prod-3', name: 'Griekse yoghurt (10% vet)', category: 'Zuivel & Eieren', defaultUnit: 'g', per100: { kcal: 118, protein: 4.5, carbs: 3.5, fat: 10.0 }, servings: [{ label: '1 schaaltje (150g)', grams: 150 }, { label: '1 kom (250g)', grams: 250 }] },
  { id: 'prod-4', name: 'Volle melk', category: 'Zuivel & Eieren', defaultUnit: 'ml', per100: { kcal: 62, protein: 3.3, carbs: 4.7, fat: 3.5 }, servings: [{ label: '1 glas (250ml)', grams: 250 }] },
  { id: 'prod-5', name: 'Havermelk (barista / vol)', category: 'Zuivel & Eieren', defaultUnit: 'ml', per100: { kcal: 59, protein: 1.0, carbs: 6.6, fat: 3.0 }, servings: [{ label: '1 glas (250ml)', grams: 250 }] },
  { id: 'prod-6', name: 'Kippenei (gekookt of gebakken)', category: 'Zuivel & Eieren', defaultUnit: 'g', per100: { kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.9 }, servings: [{ label: '1 ei (55g)', grams: 55 }, { label: '2 eieren (110g)', grams: 110 }] },
  { id: 'prod-7', name: 'Jonge kaas 48+ (gesmolten)', category: 'Zuivel & Eieren', defaultUnit: 'g', per100: { kcal: 365, protein: 24.5, carbs: 0.0, fat: 29.8 }, servings: [{ label: '1 plak (25g)', grams: 25 }, { label: 'Handje geraspt (30g)', grams: 30 }] },
  { id: 'prod-8', name: 'Mozzarella (gepasteuriseerd)', category: 'Zuivel & Eieren', defaultUnit: 'g', per100: { kcal: 250, protein: 18.0, carbs: 1.0, fat: 19.0 }, servings: [{ label: 'Halve bol (62g)', grams: 62 }, { label: '1 bol (125g)', grams: 125 }] },
  { id: 'prod-9', name: 'Feta (gepasteuriseerd)', category: 'Zuivel & Eieren', defaultUnit: 'g', per100: { kcal: 264, protein: 14.2, carbs: 1.5, fat: 21.5 }, servings: [{ label: 'Portie (40g)', grams: 40 }] },
  { id: 'prod-10', name: 'Volkorenbrood', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 238, protein: 9.8, carbs: 42.5, fat: 2.1 }, servings: [{ label: '1 snee (35g)', grams: 35 }, { label: '2 sneetjes (70g)', grams: 70 }] },
  { id: 'prod-11', name: 'Meergranenbrood', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 252, protein: 10.2, carbs: 43.0, fat: 3.4 }, servings: [{ label: '1 snee (35g)', grams: 35 }, { label: '2 sneetjes (70g)', grams: 70 }] },
  { id: 'prod-12', name: 'Volkoren wrap (groot)', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 298, protein: 8.8, carbs: 48.5, fat: 6.8 }, servings: [{ label: '1 wrap (62g)', grams: 62 }] },
  { id: 'prod-13', name: 'Havermout', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 372, protein: 13.2, carbs: 60.5, fat: 6.9 }, servings: [{ label: '1 portie (50g)', grams: 50 }, { label: 'Grote kom (65g)', grams: 65 }] },
  { id: 'prod-14', name: 'Granola (noten/krokant)', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 445, protein: 9.5, carbs: 61.0, fat: 16.5 }, servings: [{ label: 'Topping (25g)', grams: 25 }, { label: '1 portie (45g)', grams: 45 }] },
  { id: 'prod-15', name: 'Witte rijst / Basmati (ongekookt)', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 352, protein: 7.5, carbs: 77.5, fat: 0.8 }, servings: [{ label: '1 portie (80g)', grams: 80 }] },
  { id: 'prod-16', name: 'Volkoren pasta (ongekookt)', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 348, protein: 12.5, carbs: 66.0, fat: 2.5 }, servings: [{ label: '1 portie (80g)', grams: 80 }] },
  { id: 'prod-17', name: 'Soba noodles (ongekookt)', category: 'Brood & Granen', defaultUnit: 'g', per100: { kcal: 345, protein: 13.0, carbs: 69.0, fat: 1.2 }, servings: [{ label: '1 bundel (80g)', grams: 80 }] },
  { id: 'prod-18', name: 'Kipfilet (rauw/gewogen)', category: 'Vlees, Vis & Vega', defaultUnit: 'g', per100: { kcal: 110, protein: 23.2, carbs: 0.0, fat: 1.8 }, servings: [{ label: '1 portie (120g)', grams: 120 }] },
  { id: 'prod-19', name: 'Verse zalmfilet (doorbakken)', category: 'Vlees, Vis & Vega', defaultUnit: 'g', per100: { kcal: 208, protein: 20.4, carbs: 0.0, fat: 13.6 }, servings: [{ label: '1 moot (125g)', grams: 125 }] },
  { id: 'prod-20', name: 'Tonijn uit blik (in water)', category: 'Vlees, Vis & Vega', defaultUnit: 'g', per100: { kcal: 108, protein: 24.5, carbs: 0.0, fat: 1.0 }, servings: [{ label: '1 blikje uitgelekt (112g)', grams: 112 }] },
  { id: 'prod-21', name: 'Tofu naturel', category: 'Vlees, Vis & Vega', defaultUnit: 'g', per100: { kcal: 126, protein: 12.8, carbs: 1.9, fat: 7.5 }, servings: [{ label: '1 portie (125g)', grams: 125 }] },
  { id: 'prod-22', name: 'Hummus naturel', category: 'Vlees, Vis & Vega', defaultUnit: 'g', per100: { kcal: 245, protein: 6.5, carbs: 14.0, fat: 17.5 }, servings: [{ label: 'Voor 2 boterhammen (40g)', grams: 40 }] },
  { id: 'prod-23', name: 'Pindakaas (100% pinda)', category: 'Noten & Vetten', defaultUnit: 'g', per100: { kcal: 625, protein: 26.5, carbs: 12.0, fat: 51.0 }, servings: [{ label: '1 eetlepel (15g)', grams: 15 }, { label: 'Royaal (25g)', grams: 25 }] },
  { id: 'prod-24', name: 'Avocado', category: 'Noten & Vetten', defaultUnit: 'g', per100: { kcal: 160, protein: 2.0, carbs: 1.8, fat: 14.7 }, servings: [{ label: 'Halve avocado (75g)', grams: 75 }, { label: '1 hele (150g)', grams: 150 }] },
  { id: 'prod-25', name: 'Ongezouten cashewnoten', category: 'Noten & Vetten', defaultUnit: 'g', per100: { kcal: 585, protein: 18.2, carbs: 26.5, fat: 44.0 }, servings: [{ label: '1 handje (25g)', grams: 25 }] },
  { id: 'prod-26', name: 'Walnoten / Pecannoten', category: 'Noten & Vetten', defaultUnit: 'g', per100: { kcal: 675, protein: 12.5, carbs: 5.5, fat: 68.0 }, servings: [{ label: '1 handje (25g)', grams: 25 }] },
  { id: 'prod-27', name: 'Extra vierge olijfolie', category: 'Noten & Vetten', defaultUnit: 'ml', per100: { kcal: 884, protein: 0.0, carbs: 0.0, fat: 100.0 }, servings: [{ label: '1 eetlepel (10ml)', grams: 10 }] },
  { id: 'prod-28', name: 'Kokosmelk (vol, uit blik)', category: 'Noten & Vetten', defaultUnit: 'ml', per100: { kcal: 185, protein: 1.6, carbs: 2.8, fat: 18.5 }, servings: [{ label: '1 portie (80ml)', grams: 80 }] },
  { id: 'prod-29', name: 'Banaan', category: 'Fruit', defaultUnit: 'g', per100: { kcal: 89, protein: 1.1, carbs: 20.5, fat: 0.3 }, servings: [{ label: '1 banaan (120g)', grams: 120 }] },
  { id: 'prod-30', name: 'Blauwe bessen', category: 'Fruit', defaultUnit: 'g', per100: { kcal: 57, protein: 0.7, carbs: 12.2, fat: 0.3 }, servings: [{ label: '1 handje (60g)', grams: 60 }] },
  { id: 'prod-31', name: 'Medjoul dadels (ontpit)', category: 'Fruit', defaultUnit: 'g', per100: { kcal: 277, protein: 1.8, carbs: 68.0, fat: 0.2 }, servings: [{ label: '2 dadels (40g)', grams: 40 }] },
  { id: 'prod-32', name: 'Broccoli', category: 'Groenten', defaultUnit: 'g', per100: { kcal: 34, protein: 2.8, carbs: 4.0, fat: 0.4 }, servings: [{ label: '1 portie (150g)', grams: 150 }] },
  { id: 'prod-33', name: 'Spinazie (roerbak/gewassen)', category: 'Groenten', defaultUnit: 'g', per100: { kcal: 23, protein: 2.9, carbs: 1.4, fat: 0.4 }, servings: [{ label: '100g', grams: 100 }] },
  { id: 'prod-34', name: 'Groene pesto', category: 'Sauzen & Smaakmakers', defaultUnit: 'g', per100: { kcal: 475, protein: 4.8, carbs: 6.5, fat: 47.0 }, servings: [{ label: '1 eetlepel (20g)', grams: 20 }] },
  { id: 'prod-35', name: 'Honing', category: 'Zoet & Snacks', defaultUnit: 'g', per100: { kcal: 304, protein: 0.3, carbs: 82.0, fat: 0.0 }, servings: [{ label: '1 eetlepel (15g)', grams: 15 }] },
  { id: 'prod-36', name: 'Pure chocolade (70%+)', category: 'Zoet & Snacks', defaultUnit: 'g', per100: { kcal: 565, protein: 7.8, carbs: 34.0, fat: 42.0 }, servings: [{ label: '2 blokjes (20g)', grams: 20 }] }
];

// ============================================================================
// STANDAARD ZWANGER-PROOF RECEPTEN (Basispool)
// ============================================================================
const INITIAL_RECIPES = [
  {
    id: 'seed-ontbijt-1',
    title: 'Overnight Oats Deluxe met Pindakaas & Banaan',
    category: 'Ontbijt',
    prepTime: '5 min',
    shiftTag: 'Dagdienst / Meenemen',
    kcal: 565,
    protein: 28,
    carbs: 68,
    fat: 18,
    ingredients: [
      { name: 'Havermout', amount: 60, unit: 'g' },
      { name: 'Volle kwark', amount: 150, unit: 'g' },
      { name: 'Volle melk', amount: 100, unit: 'ml' },
      { name: 'Pindakaas (100%)', amount: 15, unit: 'g' },
      { name: 'Banaan', amount: 100, unit: 'g' }
    ],
    steps: [
      'Meng havermout, volle kwark en melk in een afsluitbare pot.',
      'Zet een nacht in de koelkast en top af met plakjes banaan en een lepel pindakaas.'
    ],
    pregnancyTip: '100% zwanger-proof: gepasteuriseerde zuivel en rijk aan vezels & energie.'
  },
  {
    id: 'seed-lunch-togo-1',
    title: 'Pasta Pesto Kip & Mozzarella (Koud/Warm)',
    category: 'Lunch To-Go',
    prepTime: '15 min',
    shiftTag: 'UMC Dagdienst To-Go',
    kcal: 640,
    protein: 38,
    carbs: 56,
    fat: 28,
    ingredients: [
      { name: 'Volkoren pasta (ongekookt)', amount: 80, unit: 'g' },
      { name: 'Kipfilet (goed doorbakken)', amount: 120, unit: 'g' },
      { name: 'Groene pesto', amount: 25, unit: 'g' },
      { name: 'Mozzarella (gepasteuriseerd)', amount: 50, unit: 'g' },
      { name: 'Cherrytomaatjes', amount: 80, unit: 'g' }
    ],
    steps: [
      'Kook de pasta beetgaar en bak de kipfiletblokjes rondom volledig gaar.',
      'Meng de afgekoelde pasta met groene pesto, blokjes mozzarella en gehalveerde tomaatjes.'
    ],
    pregnancyTip: 'Kip volledig doorbakken en mozzarella gemaakt van gepasteuriseerde melk.'
  },
  {
    id: 'seed-lunch-thuis-1',
    title: 'Uitsmijter XXL met Gesmolten Kaas & Avocado',
    category: 'Lunch Thuis',
    prepTime: '10 min',
    shiftTag: 'Avonddienst / Vrije dag',
    kcal: 660,
    protein: 34,
    carbs: 48,
    fat: 35,
    ingredients: [
      { name: 'Volkorenbrood', amount: 105, unit: 'g' },
      { name: 'Kippenei (volledig gestold)', amount: 165, unit: 'g' },
      { name: 'Jonge kaas 48+', amount: 30, unit: 'g' },
      { name: 'Avocado', amount: 75, unit: 'g' }
    ],
    steps: [
      'Bak 3 eieren in een pan met deksel tot zowel het eiwit als de dooier volledig gestold zijn.',
      'Laat de jonge kaas op de hete eieren smelten en serveer op 3 sneetjes volkorenbrood met plakjes avocado.'
    ],
    pregnancyTip: 'Bak de eieren altijd tot het eigeel helemaal gestold is.'
  },
  {
    id: 'seed-avond-1',
    title: 'Rijstbowl Kip, Broccoli & Romige Kokos-Teriyaki',
    category: 'Avondeten',
    prepTime: '20 min',
    shiftTag: 'Mealprep geschikt',
    kcal: 710,
    protein: 42,
    carbs: 76,
    fat: 25,
    ingredients: [
      { name: 'Witte rijst (ongekookt)', amount: 85, unit: 'g' },
      { name: 'Kipfilet (goed doorbakken)', amount: 130, unit: 'g' },
      { name: 'Broccoli', amount: 150, unit: 'g' },
      { name: 'Kokosmelk (vol)', amount: 80, unit: 'ml' },
      { name: 'Cashewnoten', amount: 20, unit: 'g' }
    ],
    steps: [
      'Kook de rijst en stoom of wok de broccoliroosjes beetgaar.',
      'Bak de kipfilet helemaal gaar, blus af met kokosmelk en scheutje teriyaki, en bestrooi met cashewnoten.'
    ],
    pregnancyTip: 'Ideaal om een dubbele portie van te maken voor de volgende dienst.'
  },
  {
    id: 'seed-snack-1',
    title: 'Volle Kwark met Honing, Granola & Pecannoten',
    category: 'Tussendoortje',
    prepTime: '3 min',
    shiftTag: 'Snelle energie-boost',
    kcal: 340,
    protein: 18,
    carbs: 31,
    fat: 15,
    ingredients: [
      { name: 'Volle kwark', amount: 180, unit: 'g' },
      { name: 'Granola', amount: 25, unit: 'g' },
      { name: 'Pecannoten', amount: 15, unit: 'g' },
      { name: 'Honing', amount: 10, unit: 'g' }
    ],
    steps: [
      'Schep de volle kwark in een schaaltje en garneer met granola, gehakte pecannoten en honing.'
    ],
    pregnancyTip: 'Gepasteuriseerde zuivel en gezonde vetten uit noten.'
  },
  {
    id: 'seed-snack-2',
    title: 'Handje Cashewnoten & Pure Chocolade',
    category: 'Tussendoortje',
    prepTime: '1 min',
    shiftTag: 'Onderweg / Nachtdienst',
    kcal: 260,
    protein: 6,
    carbs: 14,
    fat: 19,
    ingredients: [
      { name: 'Ongezouten cashewnoten', amount: 25, unit: 'g' },
      { name: 'Pure chocolade (70%+)', amount: 20, unit: 'g' }
    ],
    steps: ['Combineer een handje cashewnoten met 2 blokjes pure chocolade.'],
    pregnancyTip: 'Makkelijk mee te nemen in de jaszak tijdens een drukke dienst.'
  }
];

const QUICK_BOOSTERS = [
  { id: 'boost-1', title: '2 blokjes pure chocolade + handje cashewnoten', kcal: 260, protein: 6, carbs: 14, fat: 19 },
  { id: 'boost-2', title: 'Schaaltje volle kwark (200g) met honing', kcal: 238, protein: 18, carbs: 20, fat: 10 },
  { id: 'boost-3', title: 'Volkoren boterham met dik pindakaas & banaan', kcal: 245, protein: 8, carbs: 32, fat: 9 }
];

// ============================================================================
// TRAININGSDATA (Bowflex 41kg, Bankje, Zweeds Rek, Weerstandsbanden)
// ============================================================================
const BOWFLEX_WEIGHTS = [0, 2, 4, 6, 7, 9, 11, 13, 16, 18, 20, 23, 25, 27, 29, 32, 34, 36, 38, 41];

const EXERCISE_LIBRARY = [
  { id: 'ex-goblet', name: 'Goblet Squat (Bowflex Dumbbell)', targetSets: 3, targetReps: '8-10', defaultWeight: 11, note: 'Focus op diepte & bilspieren' },
  { id: 'ex-rdl', name: 'Romanian Deadlift (2x Bowflex)', targetSets: 3, targetReps: '8-10', defaultWeight: 9, note: 'Houd rug recht, rek op hamstrings' },
  { id: 'ex-hipthrust', name: 'Dumbbell Hip Thrust (op bankje)', targetSets: 3, targetReps: '10-12', defaultWeight: 16, note: '1 sec vasthouden bovenaan' },
  { id: 'ex-lunge', name: 'Bulgarian Split Squat / Lunges', targetSets: 3, targetReps: '8-10/been', defaultWeight: 6, note: 'Gebruik verstelbaar bankje' },
  { id: 'ex-bench', name: 'Dumbbell Bench Press (op bankje)', targetSets: 3, targetReps: '8-10', defaultWeight: 7, note: 'Schouders laag in het bankje' },
  { id: 'ex-row', name: 'One-Arm Dumbbell Row (op bankje)', targetSets: 3, targetReps: '10-12', defaultWeight: 9, note: 'Trek elleboog richting heup' },
  { id: 'ex-shoulder', name: 'Seated Dumbbell Shoulder Press', targetSets: 3, targetReps: '10', defaultWeight: 6, note: 'Rugleuning op 75-80 graden' },
  { id: 'ex-pullup', name: 'Assisted Pull-ups (Zweeds rek + band)', targetSets: 3, targetReps: '6-8', defaultWeight: 0, note: 'Gebruik groene of paarse band' },
  { id: 'ex-plank', name: 'Incline / Floor Plank', targetSets: 3, targetReps: '40 sec', defaultWeight: 0, note: 'Rustig doorademen, core aangespannen' }
];

const DEFAULT_WORKOUT_TEMPLATES = {
  A: [
    { id: 'w-a1', name: 'Goblet Squat (Bowflex Dumbbell)', sets: [{ weight: 11, reps: 10, done: false }, { weight: 11, reps: 10, done: false }, { weight: 11, reps: 8, done: false }] },
    { id: 'w-a2', name: 'Dumbbell Bench Press (op bankje)', sets: [{ weight: 7, reps: 10, done: false }, { weight: 7, reps: 9, done: false }, { weight: 7, reps: 8, done: false }] },
    { id: 'w-a3', name: 'One-Arm Dumbbell Row (op bankje)', sets: [{ weight: 9, reps: 10, done: false }, { weight: 9, reps: 10, done: false }, { weight: 9, reps: 10, done: false }] },
    { id: 'w-a4', name: 'Seated Dumbbell Shoulder Press', sets: [{ weight: 6, reps: 10, done: false }, { weight: 6, reps: 10, done: false }, { weight: 6, reps: 9, done: false }] },
    { id: 'w-a5', name: 'Incline / Floor Plank', sets: [{ weight: 0, reps: 40, done: false }, { weight: 0, reps: 40, done: false }, { weight: 0, reps: 40, done: false }] }
  ],
  B: [
    { id: 'w-b1', name: 'Romanian Deadlift (2x Bowflex)', sets: [{ weight: 9, reps: 10, done: false }, { weight: 9, reps: 10, done: false }, { weight: 9, reps: 10, done: false }] },
    { id: 'w-b2', name: 'Dumbbell Hip Thrust (op bankje)', sets: [{ weight: 16, reps: 12, done: false }, { weight: 16, reps: 12, done: false }, { weight: 16, reps: 10, done: false }] },
    { id: 'w-b3', name: 'Assisted Pull-ups (Zweeds rek + band)', sets: [{ weight: 0, reps: 8, done: false }, { weight: 0, reps: 7, done: false }, { weight: 0, reps: 6, done: false }] },
    { id: 'w-b4', name: 'Bulgarian Split Squat / Lunges', sets: [{ weight: 6, reps: 10, done: false }, { weight: 6, reps: 10, done: false }, { weight: 6, reps: 8, done: false }] }
  ]
};

// ============================================================================
// HULPFUNCTIES
// ============================================================================
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function getDateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDutchDay(dateStr) {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return dateStr;
  }
}

function getDefaultShiftForDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  if (day === 0 || day === 6) return 'vrij';
  return day % 2 === 1 ? 'dag' : 'avond';
}

const CATEGORY_ORDER = ['Ontbijt', 'Lunch To-Go', 'Lunch Thuis', 'Avondeten', 'Tussendoortje'];

function normalizeRecipeRecord(r, idx = 0) {
  if (!r || typeof r !== 'object') return null;
  const title = r.title || r.name || `Gerecht ${idx + 1}`;
  const cat = CATEGORY_ORDER.includes(r.category) ? r.category : 'Avondeten';
  return {
    id: r.id || `rec-${idx}-${title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`,
    title,
    name: title,
    category: cat,
    prepTime: r.prepTime || '15 min',
    shiftTag: r.shiftTag || (cat === 'Lunch To-Go' ? 'UMC Dagdienst To-Go' : 'Dagelijks'),
    kcal: Math.round(Number(r.kcal) || 0),
    protein: Math.round((Number(r.protein) || 0) * 10) / 10,
    carbs: Math.round((Number(r.carbs) || 0) * 10) / 10,
    fat: Math.round((Number(r.fat) || 0) * 10) / 10,
    ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
    steps: Array.isArray(r.steps) ? r.steps : ['Bereid de ingrediënten en serveer direct.'],
    pregnancyTip: r.pregnancyTip || '100% zwanger-proof: volledig verhit en gepasteuriseerd.',
    isCustom: Boolean(r.isCustom)
  };
}

function sortRecipesUniformly(list) {
  return [...list].sort((a, b) => {
    if (a.isCustom && !b.isCustom) return -1;
    if (!a.isCustom && b.isCustom) return 1;
    const catA = CATEGORY_ORDER.indexOf(a.category);
    const catB = CATEGORY_ORDER.indexOf(b.category);
    if (catA !== catB) return (catA === -1 ? 99 : catA) - (catB === -1 ? 99 : catB);
    return (a.title || '').localeCompare(b.title || '', 'nl');
  });
}

function calcMacrosForAmount(per100, grams) {
  const factor = (Number(grams) || 0) / 100;
  return {
    kcal: Math.round((Number(per100?.kcal) || 0) * factor),
    protein: Math.round((Number(per100?.protein) || 0) * factor * 10) / 10,
    carbs: Math.round((Number(per100?.carbs) || 0) * factor * 10) / 10,
    fat: Math.round((Number(per100?.fat) || 0) * factor * 10) / 10
  };
}

// ============================================================================
// ERROR BOUNDARY
// ============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Onbekende fout' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
          <div className="bg-white border border-rose-200 rounded-2xl p-6 max-w-md w-full text-center shadow-sm">
            <h2 className="text-lg font-bold text-rose-700 mb-2">Oeps, er ging iets mis</h2>
            <p className="text-xs text-stone-500 mb-4">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-emerald-700 text-white rounded-xl text-sm font-semibold"
            >
              Pagina herladen
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// HOOFDCOMPONENT
// ============================================================================
export default function App() {
  return (
    <ErrorBoundary>
      <SabineAppContent />
    </ErrorBoundary>
  );
}

function SabineAppContent() {
  const [activeTab, setActiveTab] = useState('vandaag');
  const todayKey = getDateKey(0);

  // --- State ---
  const [dailyLogs, setDailyLogs] = useState(() => loadFromStorage(STORAGE_KEYS.dailyLogs, {}));
  const [goals, setGoals] = useState(() => loadFromStorage(STORAGE_KEYS.goals, DEFAULT_GOALS));
  const [weightLogs, setWeightLogs] = useState(() =>
    loadFromStorage(STORAGE_KEYS.weightLogs, [{ date: getDateKey(-7), weight: 50.4 }])
  );
  const [workouts, setWorkouts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.workouts, {
      nextType: 'A',
      templates: DEFAULT_WORKOUT_TEMPLATES,
      history: []
    })
  );
  const [customRecipes, setCustomRecipes] = useState(() => loadFromStorage(STORAGE_KEYS.customRecipes, []));
  const [deletedRecipeIds, setDeletedRecipeIds] = useState(() => loadFromStorage(STORAGE_KEYS.deletedRecipeIds, []));
  const [staticRecipes, setStaticRecipes] = useState(() =>
    INITIAL_RECIPES.map((r, i) => normalizeRecipeRecord(r, i)).filter(Boolean)
  );
  const [customProducts, setCustomProducts] = useState(() => loadFromStorage(STORAGE_KEYS.customProducts, []));
  const [staticProducts, setStaticProducts] = useState(DEFAULT_PRODUCTS);
  const [shiftOverrides, setShiftOverrides] = useState(() => loadFromStorage(STORAGE_KEYS.shiftOverrides, {}));
  const [mealOverrides, setMealOverrides] = useState(() => loadFromStorage(STORAGE_KEYS.mealOverrides, {}));
  const [checkedGroceries, setCheckedGroceries] = useState(() => loadFromStorage(STORAGE_KEYS.checkedGroceries, {}));
  const [syncCode, setSyncCode] = useState(() => loadFromStorage(STORAGE_KEYS.syncCode, 'sabine-umc-2026'));
  const [syncStatus, setSyncStatus] = useState('idle');

  // --- UI State ---
  const [randomSeed, setRandomSeed] = useState(0);
  const [showAllMenuRecipes, setShowAllMenuRecipes] = useState(false);
  const [menuCategoryFilter, setMenuCategoryFilter] = useState('Alles');
  const [portionByRecipe, setPortionByRecipe] = useState({});
  const [showBoostersPanel, setShowBoostersPanel] = useState(false);

  // --- Modals ---
  const [showProductCatalog, setShowProductCatalog] = useState(false);
  const [catalogStartInMealBuilder, setCatalogStartInMealBuilder] = useState(false);
  const [selectedLoggedItem, setSelectedLoggedItem] = useState(null);
  const [selectedRecipeModal, setSelectedRecipeModal] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  }

  // --- Laad statische JSON-bestanden (/recepten.json en /producten.json) ---
  useEffect(() => {
    let active = true;
    async function loadPublicJson() {
      for (const path of ['/recepten.json', '/sabine_400_recepten.json']) {
        try {
          const res = await fetch(path);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0 && active) {
              const normalized = data.map((r, i) => normalizeRecipeRecord(r, i)).filter(Boolean);
              setStaticRecipes(normalized);
              break;
            }
          }
        } catch {
          // Negeer als bestand nog niet in public/ staat
        }
      }

      try {
        const resProd = await fetch('/producten.json');
        if (resProd.ok) {
          const prodData = await resProd.json();
          if (Array.isArray(prodData) && prodData.length > 0 && active) {
            setStaticProducts(prodData);
          }
        }
      } catch {
        // Gebruik ingebouwde DEFAULT_PRODUCTS fallback
      }
    }
    loadPublicJson();
    return () => {
      active = false;
    };
  }, []);

  // --- Bewaar lokaal in localStorage ---
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dailyLogs, JSON.stringify(dailyLogs));
      localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
      localStorage.setItem(STORAGE_KEYS.weightLogs, JSON.stringify(weightLogs));
      localStorage.setItem(STORAGE_KEYS.workouts, JSON.stringify(workouts));
      localStorage.setItem(STORAGE_KEYS.customRecipes, JSON.stringify(customRecipes));
      localStorage.setItem(STORAGE_KEYS.deletedRecipeIds, JSON.stringify(deletedRecipeIds));
      localStorage.setItem(STORAGE_KEYS.customProducts, JSON.stringify(customProducts));
      localStorage.setItem(STORAGE_KEYS.shiftOverrides, JSON.stringify(shiftOverrides));
      localStorage.setItem(STORAGE_KEYS.mealOverrides, JSON.stringify(mealOverrides));
      localStorage.setItem(STORAGE_KEYS.checkedGroceries, JSON.stringify(checkedGroceries));
      localStorage.setItem(STORAGE_KEYS.syncCode, JSON.stringify(syncCode));
    } catch {
      // Negeer quota errors
    }
  }, [
    dailyLogs,
    goals,
    weightLogs,
    workouts,
    customRecipes,
    deletedRecipeIds,
    customProducts,
    shiftOverrides,
    mealOverrides,
    checkedGroceries,
    syncCode
  ]);

  // --- Cloud Sync via REST (Realtime Database) ---
  const isPullingRef = useRef(false);

  async function pullFromCloud(codeToUse = syncCode) {
    const cleanCode = String(codeToUse || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (!cleanCode) return;
    setSyncStatus('syncing');
    isPullingRef.current = true;
    try {
      const res = await fetch(`${RTDB_BASE_URL}/sabine_sync/${cleanCode}.json`);
      if (res.ok) {
        const cloud = await res.json();
        if (cloud && typeof cloud === 'object') {
          if (cloud.dailyLogs && typeof cloud.dailyLogs === 'object') setDailyLogs(cloud.dailyLogs);
          if (cloud.goals && typeof cloud.goals === 'object') setGoals((prev) => ({ ...prev, ...cloud.goals }));
          if (Array.isArray(cloud.weightLogs)) setWeightLogs(cloud.weightLogs);
          if (cloud.workouts && typeof cloud.workouts === 'object') setWorkouts(cloud.workouts);
          if (Array.isArray(cloud.customRecipes)) setCustomRecipes(cloud.customRecipes);
          if (Array.isArray(cloud.deletedRecipeIds)) setDeletedRecipeIds(cloud.deletedRecipeIds);
          if (Array.isArray(cloud.customProducts)) setCustomProducts(cloud.customProducts);
          if (cloud.shiftOverrides && typeof cloud.shiftOverrides === 'object') setShiftOverrides(cloud.shiftOverrides);
          if (cloud.mealOverrides && typeof cloud.mealOverrides === 'object') setMealOverrides(cloud.mealOverrides);
        }
        setSyncStatus('ok');
      } else {
        setSyncStatus('error');
      }
    } catch {
      setSyncStatus('error');
    } finally {
      setTimeout(() => {
        isPullingRef.current = false;
      }, 300);
    }
  }

  async function pushToCloud() {
    const cleanCode = String(syncCode || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (!cleanCode || isPullingRef.current) return;
    try {
      setSyncStatus('syncing');
      const payload = {
        updatedAt: Date.now(),
        dailyLogs,
        goals,
        weightLogs,
        workouts,
        customRecipes,
        deletedRecipeIds,
        customProducts,
        shiftOverrides,
        mealOverrides
      };
      const res = await fetch(`${RTDB_BASE_URL}/sabine_sync/${cleanCode}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setSyncStatus(res.ok ? 'ok' : 'error');
    } catch {
      setSyncStatus('error');
    }
  }

  useEffect(() => {
    pullFromCloud();
  }, []);

  useEffect(() => {
    if (isPullingRef.current) return;
    const timer = setTimeout(() => {
      pushToCloud();
    }, 1200);
    return () => clearTimeout(timer);
  }, [dailyLogs, goals, weightLogs, workouts, customRecipes, deletedRecipeIds, customProducts, shiftOverrides, mealOverrides]);

  // --- Gecombineerde Recepten & Producten ---
  const allRecipes = useMemo(() => {
    const deletedSet = new Set(Array.isArray(deletedRecipeIds) ? deletedRecipeIds : []);
    const map = new Map();
    staticRecipes.forEach((r) => {
      if (r && !deletedSet.has(r.id)) map.set(r.id, r);
    });
    (Array.isArray(customRecipes) ? customRecipes : []).forEach((r, idx) => {
      const norm = normalizeRecipeRecord({ ...r, isCustom: true }, idx);
      if (norm && !deletedSet.has(norm.id)) map.set(norm.id, norm);
    });
    return sortRecipesUniformly(Array.from(map.values()));
  }, [staticRecipes, customRecipes, deletedRecipeIds]);

  const allProducts = useMemo(() => {
    const map = new Map();
    staticProducts.forEach((p) => {
      if (p?.id) map.set(p.id, p);
    });
    (Array.isArray(customProducts) ? customProducts : []).forEach((p) => {
      if (p?.id) map.set(p.id, p);
    });
    return Array.from(map.values());
  }, [staticProducts, customProducts]);

  // --- 7-daagse Weekplanning met Variatie-Randomizer ---
  const plannedWeekDays = useMemo(() => {
    const safePool = allRecipes.length > 0 ? allRecipes : INITIAL_RECIPES.map((r, i) => normalizeRecipeRecord(r, i));
    const byCat = {
      Ontbijt: safePool.filter((r) => r.category === 'Ontbijt'),
      'Lunch To-Go': safePool.filter((r) => r.category === 'Lunch To-Go'),
      'Lunch Thuis': safePool.filter((r) => r.category === 'Lunch Thuis'),
      Avondeten: safePool.filter((r) => r.category === 'Avondeten'),
      Tussendoortje: safePool.filter((r) => r.category === 'Tussendoortje')
    };

    const usedLunch = new Set();
    const usedDinner = new Set();
    const usedSnack = new Set();

    function pickVaried(list, usedSet, seedOffset, preferOats = false) {
      if (!list || list.length === 0) return safePool[0];
      if (preferOats) {
        const oats = list.filter((r) => (r.title || '').toLowerCase().includes('haver') || (r.title || '').toLowerCase().includes('overnight'));
        if (oats.length > 0 && seedOffset % 2 === 0) {
          return oats[seedOffset % oats.length];
        }
      }
      const unused = usedSet ? list.filter((r) => !usedSet.has(r.id)) : list;
      const pool = unused.length > 0 ? unused : list;
      const chosen = pool[seedOffset % pool.length];
      if (usedSet && chosen?.id) usedSet.add(chosen.id);
      return chosen;
    }

    return Array.from({ length: 7 }, (_, i) => {
      const dateStr = getDateKey(i);
      const shift = (shiftOverrides && shiftOverrides[dateStr]) || getDefaultShiftForDate(dateStr);
      const daySeed = randomSeed + i * 7;

      const defaultBreakfast = pickVaried(byCat.Ontbijt, null, daySeed, true);
      const lunchPool = shift === 'dag' ? byCat['Lunch To-Go'] : byCat['Lunch Thuis'];
      const defaultLunch = pickVaried(lunchPool, usedLunch, daySeed + 3);
      const defaultDinner = pickVaried(byCat.Avondeten, usedDinner, daySeed + 5);
      const defaultSnack = pickVaried(byCat.Tussendoortje, usedSnack, daySeed + 11);

      const ov = (mealOverrides && mealOverrides[dateStr]) || {};
      const breakfast = safePool.find((r) => r.id === ov.ontbijt) || defaultBreakfast;
      const lunch = safePool.find((r) => r.id === ov.lunch) || defaultLunch;
      const dinner = safePool.find((r) => r.id === ov.avond) || defaultDinner;
      const snack = safePool.find((r) => r.id === ov.snack) || defaultSnack;

      return {
        date: dateStr,
        label: i === 0 ? `Vandaag (${formatDutchDay(dateStr)})` : formatDutchDay(dateStr),
        shift,
        meals: { ontbijt: breakfast, lunch, avond: dinner, snack }
      };
    });
  }, [allRecipes, shiftOverrides, mealOverrides, randomSeed]);

  // --- Vandaag gelogde items & totalen ---
  const safeDailyLogs = dailyLogs && typeof dailyLogs === 'object' ? dailyLogs : {};
  const todayItems = Array.isArray(safeDailyLogs[todayKey]) ? safeDailyLogs[todayKey] : [];
  const todayTotals = useMemo(() => {
    return todayItems.reduce(
      (acc, item) => ({
        kcal: acc.kcal + Math.round(Number(item?.kcal) || 0),
        protein: Math.round((acc.protein + (Number(item?.protein) || 0)) * 10) / 10,
        carbs: Math.round((acc.carbs + (Number(item?.carbs) || 0)) * 10) / 10,
        fat: Math.round((acc.fat + (Number(item?.fat) || 0)) * 10) / 10
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [todayItems]);

  const safeGoals = {
    kcal: Number(goals?.kcal) || 2200,
    protein: Number(goals?.protein) || 95,
    carbs: Number(goals?.carbs) || 285,
    fat: Number(goals?.fat) || 70
  };
  const remainingKcal = Math.max(0, safeGoals.kcal - todayTotals.kcal);

  // --- Compact 1-klik menu: alleen geplande maaltijden voor vandaag + laatst gelogde ---
  const quickMenuRecipes = useMemo(() => {
    if (showAllMenuRecipes) {
      return menuCategoryFilter === 'Alles'
        ? allRecipes.slice(0, 40)
        : allRecipes.filter((r) => r.category === menuCategoryFilter).slice(0, 40);
    }
    const todayPlanned = plannedWeekDays[0]?.meals ? Object.values(plannedWeekDays[0].meals).filter(Boolean) : [];
    const recentRecipeIds = [];
    Object.values(safeDailyLogs).forEach((entries) => {
      if (Array.isArray(entries)) {
        entries.forEach((e) => {
          if (e?.recipeId && !recentRecipeIds.includes(e.recipeId)) {
            recentRecipeIds.unshift(e.recipeId);
          }
        });
      }
    });
    const recentRecipes = recentRecipeIds
      .map((id) => allRecipes.find((r) => r.id === id))
      .filter(Boolean);

    const combinedMap = new Map();
    todayPlanned.forEach((r) => combinedMap.set(r.id, { ...r, _tag: 'Gepland vandaag' }));
    recentRecipes.forEach((r) => {
      if (!combinedMap.has(r.id)) combinedMap.set(r.id, { ...r, _tag: 'Laatst gebruikt' });
    });

    const list = Array.from(combinedMap.values());
    if (menuCategoryFilter === 'Alles') return list.slice(0, 6);
    return list.filter((r) => r.category === menuCategoryFilter).slice(0, 6);
  }, [showAllMenuRecipes, menuCategoryFilter, allRecipes, plannedWeekDays, safeDailyLogs]);

  // --- Log Acties ---
  function logRecipeMeal(recipe, portion = 1) {
    if (!recipe) return;
    const p = Number(portion) || 1;
    const entry = {
      logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'recipe',
      recipeId: recipe.id,
      title: recipe.title,
      portion: p,
      baseKcal: recipe.kcal,
      baseProtein: recipe.protein,
      baseCarbs: recipe.carbs,
      baseFat: recipe.fat,
      kcal: Math.round(recipe.kcal * p),
      protein: Math.round(recipe.protein * p * 10) / 10,
      carbs: Math.round(recipe.carbs * p * 10) / 10,
      fat: Math.round(recipe.fat * p * 10) / 10,
      time: new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })
    };
    setDailyLogs((prev) => ({
      ...(prev || {}),
      [todayKey]: [entry, ...(Array.isArray(prev?.[todayKey]) ? prev[todayKey] : [])]
    }));
    showToast(`+${entry.kcal} kcal gelogd (${recipe.title})`);
  }

  function logProductItem(product, grams) {
    if (!product) return;
    const g = Math.max(1, Number(grams) || 100);
    const macros = calcMacrosForAmount(product.per100, g);
    const unit = product.defaultUnit || 'g';
    const entry = {
      logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'product',
      productId: product.id,
      title: `${product.name} (${g}${unit})`,
      productName: product.name,
      grams: g,
      unit,
      per100: product.per100,
      ...macros,
      time: new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })
    };
    setDailyLogs((prev) => ({
      ...(prev || {}),
      [todayKey]: [entry, ...(Array.isArray(prev?.[todayKey]) ? prev[todayKey] : [])]
    }));
    showToast(`+${entry.kcal} kcal gelogd (${product.name})`);
  }

  function logCustomMealItems(mealName, itemsList, saveToCookbook = false) {
    const totals = itemsList.reduce(
      (acc, it) => ({
        kcal: acc.kcal + it.kcal,
        protein: Math.round((acc.protein + it.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + it.carbs) * 10) / 10,
        fat: Math.round((acc.fat + it.fat) * 10) / 10
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );
    const title = mealName.trim() || itemsList.map((i) => i.name).join(' + ');
    const recipeId = `custom-${Date.now()}`;

    if (saveToCookbook) {
      const newRecipe = normalizeRecipeRecord({
        id: recipeId,
        title,
        category: 'Avondeten',
        prepTime: '10 min',
        shiftTag: 'Zelf samengesteld',
        ...totals,
        ingredients: itemsList.map((i) => ({ name: i.name, amount: i.grams, unit: i.unit || 'g' })),
        steps: ['Samengesteld uit losse producten in de productcatalogus.'],
        isCustom: true
      });
      setCustomRecipes((prev) => [newRecipe, ...(Array.isArray(prev) ? prev : [])]);
    }

    const entry = {
      logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: saveToCookbook ? 'recipe' : 'composed',
      recipeId: saveToCookbook ? recipeId : undefined,
      title,
      portion: 1,
      baseKcal: totals.kcal,
      baseProtein: totals.protein,
      baseCarbs: totals.carbs,
      baseFat: totals.fat,
      ...totals,
      time: new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })
    };
    setDailyLogs((prev) => ({
      ...(prev || {}),
      [todayKey]: [entry, ...(Array.isArray(prev?.[todayKey]) ? prev[todayKey] : [])]
    }));
    showToast(`+${entry.kcal} kcal gelogd (${title})`);
  }

  function updateLoggedItem(updatedEntry) {
    setDailyLogs((prev) => {
      const list = Array.isArray(prev?.[todayKey]) ? prev[todayKey] : [];
      return {
        ...(prev || {}),
        [todayKey]: list.map((it) => (it.logId === updatedEntry.logId ? updatedEntry : it))
      };
    });
    setSelectedLoggedItem(null);
    showToast('Gelogd item bijgewerkt');
  }

  function removeLoggedItem(logId) {
    setDailyLogs((prev) => {
      const list = Array.isArray(prev?.[todayKey]) ? prev[todayKey] : [];
      return {
        ...(prev || {}),
        [todayKey]: list.filter((it) => it.logId !== logId)
      };
    });
    setSelectedLoggedItem(null);
    showToast('Item verwijderd');
  }

  function handleSaveEditedRecipe(updatedRecipe, asNewCopy = false) {
    const clean = normalizeRecipeRecord({
      ...updatedRecipe,
      id: asNewCopy ? `custom-${Date.now()}` : updatedRecipe.id,
      isCustom: true
    });
    setCustomRecipes((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      const exists = arr.some((r) => r.id === clean.id);
      if (exists && !asNewCopy) {
        return arr.map((r) => (r.id === clean.id ? clean : r));
      }
      return [clean, ...arr];
    });
    setEditingRecipe(null);
    showToast(asNewCopy ? 'Opgeslagen als nieuw recept!' : 'Recept opgeslagen!');
  }

  function handleDeleteRecipe(recipeId) {
    setDeletedRecipeIds((prev) => [...new Set([...(Array.isArray(prev) ? prev : []), recipeId])]);
    setCustomRecipes((prev) => (Array.isArray(prev) ? prev.filter((r) => r.id !== recipeId) : []));
    setSelectedRecipeModal(null);
    showToast('Recept verwijderd');
  }

  // --- Boodschappenlijst voor weekplanning ---
  const aggregatedGroceries = useMemo(() => {
    const totals = new Map();
    plannedWeekDays.forEach((day) => {
      Object.values(day.meals || {}).forEach((meal) => {
        if (!meal || !Array.isArray(meal.ingredients)) return;
        meal.ingredients.forEach((ing) => {
          const key = `${ing.name.toLowerCase()}|${ing.unit || 'g'}`;
          const prev = totals.get(key) || { name: ing.name, amount: 0, unit: ing.unit || 'g' };
          prev.amount += Number(ing.amount) || 0;
          totals.set(key, prev);
        });
      });
    });
    return Array.from(totals.values()).sort((a, b) => a.name.localeCompare(b.name, 'nl'));
  }, [plannedWeekDays]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 pb-36 font-sans">
      {/* Bovenbalk */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-base font-extrabold text-stone-900 tracking-tight">Sabine's Voeding & Training</h1>
            <p className="text-[11px] text-stone-500">Doel: 50,4 → 53,0 kg • 100% Zwanger-proof</p>
          </div>
          <button
            onClick={() => pullFromCloud()}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-[11px] font-medium text-stone-700 transition"
            title="Synchroniseer met cloud"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                syncStatus === 'ok'
                  ? 'bg-emerald-500'
                  : syncStatus === 'syncing'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-stone-400'
              }`}
            />
            <Cloud className="w-3.5 h-3.5 text-stone-600" />
            <span>Sync</span>
          </button>
        </div>
      </header>

      {/* Toast melding */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-white text-xs font-medium px-4 py-2 rounded-full shadow-lg">
          {toastMsg}
        </div>
      )}

      <main className="max-w-2xl mx-auto px-4 pt-4 space-y-5">
        {/* ================================================================ */}
        {/* TAB 1: VANDAAG (DASHBOARD)                                       */}
        {/* ================================================================ */}
        {activeTab === 'vandaag' && (
          <>
            {/* Voortgangskaart */}
            <section className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-stone-500">Vandaag gegeten</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-stone-900">{todayTotals.kcal}</span>
                    <span className="text-xs text-stone-500">/ {safeGoals.kcal} kcal</span>
                  </div>
                </div>

                {/* Compacte Calorie-Booster Knop */}
                {remainingKcal > 0 ? (
                  <button
                    onClick={() => setShowBoostersPanel((v) => !v)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition border ${
                      showBoostersPanel
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    Booster (+{remainingKcal} nodig)
                    {showBoostersPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Dagdoel behaald!
                  </span>
                )}
              </div>

              {/* Hoofdbalk kcal */}
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.round((todayTotals.kcal / Math.max(1, safeGoals.kcal)) * 100))}%` }}
                />
              </div>

              {/* Macro pills */}
              <div className="grid grid-cols-3 gap-2 pt-0.5">
                <MacroBar label="Eiwit" current={todayTotals.protein} target={safeGoals.protein} color="bg-emerald-600" />
                <MacroBar label="Koolh." current={todayTotals.carbs} target={safeGoals.carbs} color="bg-amber-500" />
                <MacroBar label="Vet" current={todayTotals.fat} target={safeGoals.fat} color="bg-rose-500" />
              </div>

              {/* Uitklapbare Calorie-Boosters */}
              {showBoostersPanel && remainingKcal > 0 && (
                <div className="pt-2 border-t border-stone-100 space-y-2">
                  <p className="text-[11px] font-semibold text-amber-800">Snelle calorie-boosters (1 tik om te loggen):</p>
                  <div className="grid gap-1.5">
                    {QUICK_BOOSTERS.map((b) => (
                      <button
                        key={b.id}
                        onClick={() =>
                          logRecipeMeal({
                            id: b.id,
                            title: b.title,
                            kcal: b.kcal,
                            protein: b.protein,
                            carbs: b.carbs,
                            fat: b.fat
                          })
                        }
                        className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-100 border border-amber-200/70 text-left transition"
                      >
                        <div>
                          <div className="text-xs font-semibold text-stone-800">{b.title}</div>
                          <div className="text-[11px] text-stone-500">
                            +{b.kcal} kcal • {b.protein}g E • {b.carbs}g K • {b.fat}g V
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-xs font-bold">+ Log</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Snelle Actieknoppen: Product Catalogus / Barcode / Maaltijd Samenstellen */}
            <section className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  setCatalogStartInMealBuilder(false);
                  setShowProductCatalog(true);
                }}
                className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-sm transition"
              >
                <Search className="w-4 h-4" />
                <span>Product / Barcode</span>
              </button>
              <button
                onClick={() => {
                  setCatalogStartInMealBuilder(true);
                  setShowProductCatalog(true);
                }}
                className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 font-semibold text-xs shadow-sm transition"
              >
                <Layers className="w-4 h-4 text-emerald-700" />
                <span>Maaltijd Samenstellen</span>
              </button>
            </section>

            {/* Rustig 1-Klik Menu: Gepland vandaag & Laatst gebruikt */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-stone-900">Sabine's 1-Klik Menu</h2>
                  <p className="text-[11px] text-stone-500">
                    {showAllMenuRecipes ? 'Alle recepten gefilterd' : 'Alleen gepland vandaag & laatst gebruikt'}
                  </p>
                </div>
                <button
                  onClick={() => setShowAllMenuRecipes((v) => !v)}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  {showAllMenuRecipes ? 'Toon compact' : `Alles (${allRecipes.length})`}
                </button>
              </div>

              {/* Compacte categorie-filter */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {['Alles', ...CATEGORY_ORDER].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setMenuCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      menuCategoryFilter === cat
                        ? 'bg-stone-900 text-white'
                        : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {quickMenuRecipes.map((recipe) => {
                  const portion = portionByRecipe[recipe.id] || 1;
                  return (
                    <div
                      key={recipe.id}
                      className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-sm flex flex-col justify-between gap-2.5"
                    >
                      <div
                        onClick={() => setSelectedRecipeModal(recipe)}
                        className="cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800">
                            {recipe._tag || recipe.category}
                          </span>
                          <span className="text-xs font-bold text-stone-900">
                            {Math.round(recipe.kcal * portion)} kcal
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-stone-900 leading-snug">{recipe.title}</h3>
                        <p className="text-[11px] text-stone-500">
                          {Math.round(recipe.protein * portion)}g E • {Math.round(recipe.carbs * portion)}g K •{' '}
                          {Math.round(recipe.fat * portion)}g V
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
                        <div className="flex gap-1">
                          {[0.5, 1, 1.5].map((p) => (
                            <button
                              key={p}
                              onClick={() => setPortionByRecipe((prev) => ({ ...prev, [recipe.id]: p }))}
                              className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
                                portion === p
                                  ? 'bg-stone-800 text-white'
                                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                              }`}
                            >
                              {p}x
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => logRecipeMeal(recipe, portion)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1 transition"
                        >
                          <Plus className="w-3.5 h-3.5" /> Log
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Interactieve Vandaag Gelogd Lijst */}
            <section className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">Vandaag gelogd ({todayItems.length})</h2>
                <span className="text-[11px] text-stone-400">Tik op een item om aan te passen</span>
              </div>

              {todayItems.length === 0 ? (
                <p className="text-xs text-stone-500 py-3 text-center">
                  Nog niets gelogd vandaag. Kies een maaltijd hierboven of zoek een los product!
                </p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {todayItems.map((item) => (
                    <div
                      key={item.logId}
                      onClick={() => setSelectedLoggedItem(item)}
                      className="py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-stone-50 px-2 -mx-2 rounded-xl transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-stone-900 truncate">{item.title}</span>
                          {item.portion && item.portion !== 1 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-700">
                              {item.portion}x
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {item.time} • {item.protein}g E • {item.carbs}g K • {item.fat}g V
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-bold text-emerald-800">{item.kcal} kcal</span>
                        <Edit3 className="w-3.5 h-3.5 text-stone-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* ================================================================ */}
        {/* TAB 2: WEEKROOSTER & BOODSCHAPPEN                                */}
        {/* ================================================================ */}
        {activeTab === 'rooster' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-stone-900">7-Daags UMC Dienstrooster</h2>
                <p className="text-xs text-stone-500">Wissel diensttype voor automatische To-Go of Thuis lunches</p>
              </div>
              <button
                onClick={() => setRandomSeed((s) => s + 1)}
                className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5 hover:bg-stone-100"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Nieuwe variatie
              </button>
            </div>

            <div className="space-y-2.5">
              {plannedWeekDays.map((day) => (
                <div key={day.date} className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-stone-900">{day.label}</span>
                    <div className="flex gap-1">
                      {[
                        { key: 'dag', label: 'Dagdienst' },
                        { key: 'avond', label: 'Avonddienst' },
                        { key: 'vrij', label: 'Vrij' }
                      ].map((s) => (
                        <button
                          key={s.key}
                          onClick={() => setShiftOverrides((prev) => ({ ...(prev || {}), [day.date]: s.key }))}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition ${
                            day.shift === s.key
                              ? 'bg-emerald-700 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(day.meals).map(([slot, meal]) =>
                      meal ? (
                        <div
                          key={slot}
                          onClick={() => setSelectedRecipeModal(meal)}
                          className="p-2 rounded-xl bg-stone-50 hover:bg-stone-100 cursor-pointer border border-stone-100"
                        >
                          <div className="text-[10px] uppercase font-bold text-stone-400">{slot}</div>
                          <div className="font-semibold text-stone-800 truncate">{meal.title}</div>
                          <div className="text-[11px] text-emerald-700 font-medium">{meal.kcal} kcal</div>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Automatische Boodschappenlijst */}
            <section className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-emerald-700" />
                  <h3 className="text-sm font-bold text-stone-900">Week Boodschappenlijst</h3>
                </div>
                <button
                  onClick={() => setCheckedGroceries({})}
                  className="text-[11px] text-stone-500 hover:underline"
                >
                  Reset vinkjes
                </button>
              </div>
              <div className="divide-y divide-stone-100">
                {aggregatedGroceries.map((g) => {
                  const key = `${g.name}|${g.unit}`;
                  const checked = Boolean(checkedGroceries[key]);
                  return (
                    <button
                      key={key}
                      onClick={() => setCheckedGroceries((prev) => ({ ...(prev || {}), [key]: !checked }))}
                      className="w-full py-2 flex items-center justify-between text-left text-xs"
                    >
                      <span className={checked ? 'line-through text-stone-400' : 'text-stone-800 font-medium'}>
                        {g.name}
                      </span>
                      <span className="font-semibold text-stone-600">
                        {Math.round(g.amount)} {g.unit}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: KOOKBOEK & RECEPTEN                                       */}
        {/* ================================================================ */}
        {activeTab === 'kookboek' && (
          <CookbookTab
            recipes={allRecipes}
            onSelectRecipe={setSelectedRecipeModal}
            onEditRecipe={setEditingRecipe}
            onDeleteRecipe={handleDeleteRecipe}
            onLogRecipe={logRecipeMeal}
            onOpenMealBuilder={() => {
              setCatalogStartInMealBuilder(true);
              setShowProductCatalog(true);
            }}
          />
        )}

        {/* ================================================================ */}
        {/* TAB 4: TRAINING (BOWFLEX + ZWEEDS REK + BANKJE)                  */}
        {/* ================================================================ */}
        {activeTab === 'training' && (
          <TrainingTab workouts={workouts} setWorkouts={setWorkouts} showToast={showToast} />
        )}

        {/* ================================================================ */}
        {/* TAB 5: VOORTGANG & CLOUD SYNC                                    */}
        {/* ================================================================ */}
        {activeTab === 'voortgang' && (
          <ProgressTab
            weightLogs={Array.isArray(weightLogs) ? weightLogs : []}
            setWeightLogs={setWeightLogs}
            goals={safeGoals}
            setGoals={setGoals}
            syncCode={syncCode}
            setSyncCode={setSyncCode}
            syncStatus={syncStatus}
            onPull={() => pullFromCloud()}
            onPush={() => pushToCloud()}
            showToast={showToast}
          />
        )}
      </main>

      {/* ================================================================== */}
      {/* ONDERSTE NAVIGATIEBALK (Met extra ruimte boven Netlify badge)      */}
      {/* ================================================================== */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-stone-200 pt-2 pb-12 px-2">
        <div className="max-w-2xl mx-auto grid grid-cols-5 gap-1">
          {[
            { id: 'vandaag', label: 'Vandaag', icon: Utensils },
            { id: 'rooster', label: 'Rooster', icon: Calendar },
            { id: 'kookboek', label: 'Kookboek', icon: BookOpen },
            { id: 'training', label: 'Training', icon: Dumbbell },
            { id: 'voortgang', label: 'Voortgang', icon: TrendingUp }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  active ? 'text-emerald-700 bg-emerald-50' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ================================================================== */}
      {/* MODALS                                                             */}
      {/* ================================================================== */}
      {showProductCatalog && (
        <ProductCatalogModal
          products={allProducts}
          startInMealBuilder={catalogStartInMealBuilder}
          onClose={() => setShowProductCatalog(false)}
          onLogProduct={(prod, grams) => {
            logProductItem(prod, grams);
            setShowProductCatalog(false);
          }}
          onLogComposedMeal={(name, items, saveToCookbook) => {
            logCustomMealItems(name, items, saveToCookbook);
            setShowProductCatalog(false);
          }}
          onSaveNewProduct={(newProd) => {
            setCustomProducts((prev) => {
              const arr = Array.isArray(prev) ? prev : [];
              if (arr.some((p) => p.id === newProd.id)) return arr;
              return [newProd, ...arr];
            });
          }}
        />
      )}

      {selectedLoggedItem && (
        <LoggedItemEditModal
          item={selectedLoggedItem}
          onClose={() => setSelectedLoggedItem(null)}
          onSave={updateLoggedItem}
          onDelete={removeLoggedItem}
          onOpenRecipe={(recipeId) => {
            const found = allRecipes.find((r) => r.id === recipeId);
            setSelectedLoggedItem(null);
            if (found) setSelectedRecipeModal(found);
          }}
        />
      )}

      {selectedRecipeModal && (
        <RecipeDetailModal
          recipe={selectedRecipeModal}
          onClose={() => setSelectedRecipeModal(null)}
          onLog={(portion) => {
            logRecipeMeal(selectedRecipeModal, portion);
            setSelectedRecipeModal(null);
          }}
          onEdit={() => {
            setEditingRecipe(selectedRecipeModal);
            setSelectedRecipeModal(null);
          }}
          onDelete={() => handleDeleteRecipe(selectedRecipeModal.id)}
        />
      )}

      {editingRecipe && (
        <RecipeEditorModal
          recipe={editingRecipe}
          onClose={() => setEditingRecipe(null)}
          onSave={handleSaveEditedRecipe}
        />
      )}
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTEN
// ============================================================================
function MacroBar({ label, current, target, color }) {
  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
  return (
    <div className="bg-stone-50 rounded-xl p-2 border border-stone-100">
      <div className="flex justify-between text-[11px] font-semibold mb-1">
        <span className="text-stone-600">{label}</span>
        <span className="text-stone-900">
          {Math.round(current)}/{target}g
        </span>
      </div>
      <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ============================================================================
// PRODUCTCATALOGUS, OPEN FOOD FACTS, BARCODESCANNER & MAALTIJD-SAMENSTELLER
// ============================================================================
function ProductCatalogModal({
  products,
  startInMealBuilder = false,
  onClose,
  onLogProduct,
  onLogComposedMeal,
  onSaveNewProduct
}) {
  const [mode, setMode] = useState(startInMealBuilder ? 'builder' : 'single');
  const [query, setQuery] = useState('');
  const [onlineResults, setOnlineResults] = useState([]);
  const [loadingOnline, setLoadingOnline] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [scanError, setScanError] = useState('');

  // Geselecteerd product voor gram-invoer
  const [activeProduct, setActiveProduct] = useState(null);
  const [grams, setGrams] = useState(100);

  // Maaltijd-samensteller lijst
  const [mealName, setMealName] = useState('');
  const [builderItems, setBuilderItems] = useState([]);
  const [saveToCookbook, setSaveToCookbook] = useState(true);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 20);
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q))
      .slice(0, 25);
  }, [products, query]);

  async function searchOpenFoodFacts(term) {
    const q = term.trim();
    if (q.length < 2) return;
    setLoadingOnline(true);
    try {
      const url = `https://nl.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        q
      )}&search_simple=1&action=process&json=1&page_size=12`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const mapped = (data.products || [])
          .filter((p) => p.product_name && p.nutriments && (p.nutriments['energy-kcal_100g'] || p.nutriments['energy-kcal']))
          .map((p) => ({
            id: `off-${p.code || Math.random().toString(36).slice(2, 8)}`,
            name: p.brands ? `${p.product_name} (${p.brands.split(',')[0]})` : p.product_name,
            category: 'Supermarkt (Open Food Facts)',
            defaultUnit: 'g',
            per100: {
              kcal: Math.round(Number(p.nutriments['energy-kcal_100g'] || p.nutriments['energy-kcal'] || 0)),
              protein: Math.round(Number(p.nutriments.proteins_100g || 0) * 10) / 10,
              carbs: Math.round(Number(p.nutriments.carbohydrates_100g || 0) * 10) / 10,
              fat: Math.round(Number(p.nutriments.fat_100g || 0) * 10) / 10
            },
            servings: [{ label: '100g', grams: 100 }]
          }));
        setOnlineResults(mapped);
      }
    } catch {
      // Negeer netwerkfouten
    } finally {
      setLoadingOnline(false);
    }
  }

  // Automatische fallback naar Open Food Facts als lokaal < 3 resultaten zijn
  useEffect(() => {
    const q = query.trim();
    if (q.length >= 3 && localMatches.length < 3) {
      const t = setTimeout(() => searchOpenFoodFacts(q), 550);
      return () => clearTimeout(t);
    }
    if (q.length < 2) setOnlineResults([]);
  }, [query, localMatches.length]);

  async function lookupBarcode(code) {
    const clean = String(code || '').trim().replace(/[^0-9]/g, '');
    if (!clean) return;
    setScanError('');
    setLoadingOnline(true);
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${clean}.json`);
      const data = await res.json();
      if (data?.status === 1 && data.product) {
        const p = data.product;
        const n = p.nutriments || {};
        const prod = {
          id: `off-${clean}`,
          name: p.brands ? `${p.product_name || 'Gescand product'} (${p.brands.split(',')[0]})` : p.product_name || `Product ${clean}`,
          category: 'Gescand product',
          defaultUnit: 'g',
          per100: {
            kcal: Math.round(Number(n['energy-kcal_100g'] || n['energy-kcal'] || 0)),
            protein: Math.round(Number(n.proteins_100g || 0) * 10) / 10,
            carbs: Math.round(Number(n.carbohydrates_100g || 0) * 10) / 10,
            fat: Math.round(Number(n.fat_100g || 0) * 10) / 10
          },
          servings: [{ label: '100g', grams: 100 }]
        };
        onSaveNewProduct(prod);
        selectProduct(prod);
        setShowScanner(false);
      } else {
        setScanError(`Geen product gevonden voor barcode ${clean}.`);
      }
    } catch {
      setScanError('Kon barcode niet opzoeken. Controleer je internetverbinding.');
    } finally {
      setLoadingOnline(false);
    }
  }

  function selectProduct(prod) {
    setActiveProduct(prod);
    const defaultG = prod.servings?.[0]?.grams || 100;
    setGrams(defaultG);
    if (prod.id.startsWith('off-')) {
      onSaveNewProduct(prod);
    }
  }

  function handleConfirmProduct() {
    if (!activeProduct) return;
    if (mode === 'single') {
      onLogProduct(activeProduct, grams);
    } else {
      const macros = calcMacrosForAmount(activeProduct.per100, grams);
      setBuilderItems((prev) => [
        ...prev,
        {
          id: `${activeProduct.id}-${Date.now()}`,
          name: activeProduct.name,
          grams: Number(grams) || 100,
          unit: activeProduct.defaultUnit || 'g',
          ...macros
        }
      ]);
      setActiveProduct(null);
      setQuery('');
    }
  }

  const builderTotals = builderItems.reduce(
    (acc, it) => ({
      kcal: acc.kcal + it.kcal,
      protein: Math.round((acc.protein + it.protein) * 10) / 10,
      carbs: Math.round((acc.carbs + it.carbs) * 10) / 10,
      fat: Math.round((acc.fat + it.fat) * 10) / 10
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex gap-1.5 bg-stone-100 p-1 rounded-xl">
            <button
              onClick={() => setMode('single')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                mode === 'single' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              Los Product
            </button>
            <button
              onClick={() => setMode('builder')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                mode === 'builder' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              Maaltijd Maken ({builderItems.length})
            </button>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-stone-100">
            <X className="w-5 h-5 text-stone-500" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {/* Zoekbalk + Barcode knop */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveProduct(null);
                }}
                placeholder="Zoek product (bijv. kwark, banaan, ah...)"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>
            <button
              onClick={() => setShowScanner((v) => !v)}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                showScanner
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-stone-100 text-stone-800 border-stone-200 hover:bg-stone-200'
              }`}
            >
              <ScanBarcode className="w-4 h-4" />
              <span>Scan</span>
            </button>
          </div>

          {/* Barcodescanner paneel */}
          {showScanner && (
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2.5">
              <BarcodeCameraBox onDetected={(code) => lookupBarcode(code)} />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  placeholder="Of typ EAN-streepjescode..."
                  className="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                />
                <button
                  onClick={() => lookupBarcode(manualBarcode)}
                  className="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
                >
                  Zoek
                </button>
              </div>
              {scanError && <p className="text-xs text-rose-600">{scanError}</p>}
            </div>
          )}

          {/* Hoeveelheid kiezen voor geselecteerd product */}
          {activeProduct && (
            <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-stone-900">{activeProduct.name}</h4>
                  <p className="text-[11px] text-stone-500">
                    Per 100{activeProduct.defaultUnit || 'g'}: {activeProduct.per100.kcal} kcal •{' '}
                    {activeProduct.per100.protein}g E • {activeProduct.per100.carbs}g K • {activeProduct.per100.fat}g V
                  </p>
                </div>
                <button onClick={() => setActiveProduct(null)} className="text-xs text-stone-500 hover:underline">
                  Terug
                </button>
              </div>

              {/* Handige standaardporties */}
              {Array.isArray(activeProduct.servings) && activeProduct.servings.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeProduct.servings.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setGrams(s.grams)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                        grams === s.grams
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={grams}
                    onChange={(e) => setGrams(Number(e.target.value))}
                    className="w-24 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm font-bold text-stone-900"
                  />
                  <span className="text-xs font-semibold text-stone-600">{activeProduct.defaultUnit || 'g'}</span>
                </div>
                <div className="flex-1 text-right">
                  {(() => {
                    const m = calcMacrosForAmount(activeProduct.per100, grams);
                    return (
                      <div className="text-xs font-bold text-emerald-900">
                        {m.kcal} kcal <span className="font-normal text-stone-600">({m.protein}E / {m.carbs}K / {m.fat}V)</span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <button
                onClick={handleConfirmProduct}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
              >
                {mode === 'single' ? 'Direct toevoegen aan vandaag' : 'Toevoegen aan maaltijd'}
              </button>
            </div>
          )}

          {/* Productresultaten (Lokaal + Open Food Facts) */}
          {!activeProduct && (
            <div className="space-y-2">
              {localMatches.map((prod) => (
                <button
                  key={prod.id}
                  onClick={() => selectProduct(prod)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50/40 flex items-center justify-between text-left transition"
                >
                  <div>
                    <div className="text-xs font-bold text-stone-900">{prod.name}</div>
                    <div className="text-[11px] text-stone-500">
                      {prod.category} • {prod.per100.protein}g E • {prod.per100.carbs}g K • {prod.per100.fat}g V
                    </div>
                  </div>
                  <span className="text-xs font-bold text-stone-700 shrink-0">
                    {prod.per100.kcal} kcal/100{prod.defaultUnit || 'g'}
                  </span>
                </button>
              ))}

              {query.trim().length >= 2 && (
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-stone-500 uppercase">
                      Open Food Facts (Supermarkt)
                    </span>
                    <button
                      onClick={() => searchOpenFoodFacts(query)}
                      className="text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      {loadingOnline ? 'Zoeken...' : 'Zoek online'}
                    </button>
                  </div>
                  {onlineResults.map((prod) => (
                    <button
                      key={prod.id}
                      onClick={() => selectProduct(prod)}
                      className="w-full p-2.5 mb-1.5 rounded-xl border border-amber-200 bg-amber-50/40 hover:bg-amber-50 flex items-center justify-between text-left transition"
                    >
                      <div className="pr-2">
                        <div className="text-xs font-bold text-stone-900">{prod.name}</div>
                        <div className="text-[11px] text-stone-500">
                          {prod.per100.protein}g E • {prod.per100.carbs}g K • {prod.per100.fat}g V
                        </div>
                      </div>
                      <span className="text-xs font-bold text-amber-900 shrink-0">{prod.per100.kcal} kcal/100g</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Overzicht van samengestelde maaltijd */}
          {mode === 'builder' && builderItems.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2.5 mt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">Samengestelde maaltijd</span>
                <span className="text-xs font-extrabold text-emerald-800">{builderTotals.kcal} kcal</span>
              </div>
              <input
                type="text"
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                placeholder="Naam maaltijd (bijv. Soba noodles met 1 ei)"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              />
              <div className="space-y-1">
                {builderItems.map((it) => (
                  <div key={it.id} className="flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded-lg border border-stone-100">
                    <span>
                      {it.name} ({it.grams}
                      {it.unit})
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{it.kcal} kcal</span>
                      <button
                        onClick={() => setBuilderItems((prev) => prev.filter((x) => x.id !== it.id))}
                        className="text-rose-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToCookbook}
                  onChange={(e) => setSaveToCookbook(e.target.checked)}
                  className="rounded text-emerald-700"
                />
                <span>Ook opslaan in Kookboek (gesynchroniseerd)</span>
              </label>
              <button
                onClick={() => onLogComposedMeal(mealName, builderItems, saveToCookbook)}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
              >
                Maaltijd Loggen ({builderTotals.kcal} kcal • {builderTotals.protein}g E)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CAMERA BARCODESCANNER (html5-qrcode met veilige fallback)
// ============================================================================
function BarcodeCameraBox({ onDetected }) {
  const containerId = 'sabine-qr-reader';
  const [camStatus, setCamStatus] = useState('Camera starten...');

  useEffect(() => {
    let scanner = null;
    let cancelled = false;

    async function startScanner() {
      try {
        const mod = await import('html5-qrcode');
        if (cancelled) return;
        const Html5Qrcode = mod.Html5Qrcode;
        scanner = new Html5Qrcode(containerId);
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 120 } },
          (decodedText) => {
            if (!cancelled) {
              onDetected(decodedText);
            }
          },
          () => {}
        );
        if (!cancelled) setCamStatus('');
      } catch {
        if (!cancelled) {
          setCamStatus('Camera niet beschikbaar in deze browser; typ hieronder de streepjescode in.');
        }
      }
    }

    startScanner();
    return () => {
      cancelled = true;
      if (scanner && scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="space-y-1.5">
      <div id={containerId} className="w-full rounded-xl overflow-hidden bg-black min-h-[140px]" />
      {camStatus && <p className="text-[11px] text-stone-500 text-center">{camStatus}</p>}
    </div>
  );
}

// ============================================================================
// INTERACTIEVE GELOGDE MAALTIJD / PRODUCT BEWERKEN
// ============================================================================
function LoggedItemEditModal({ item, onClose, onSave, onDelete, onOpenRecipe }) {
  const [grams, setGrams] = useState(item.grams || 100);
  const [portion, setPortion] = useState(item.portion || 1);

  const isProduct = item.type === 'product' && item.per100;

  const previewMacros = useMemo(() => {
    if (isProduct) {
      return calcMacrosForAmount(item.per100, grams);
    }
    const baseKcal = Number(item.baseKcal || item.kcal || 0);
    const baseP = Number(item.baseProtein || item.protein || 0);
    const baseC = Number(item.baseCarbs || item.carbs || 0);
    const baseF = Number(item.baseFat || item.fat || 0);
    return {
      kcal: Math.round(baseKcal * portion),
      protein: Math.round(baseP * portion * 10) / 10,
      carbs: Math.round(baseC * portion * 10) / 10,
      fat: Math.round(baseF * portion * 10) / 10
    };
  }, [item, isProduct, grams, portion]);

  function handleSave() {
    if (isProduct) {
      const g = Math.max(1, Number(grams) || 100);
      onSave({
        ...item,
        grams: g,
        title: `${item.productName || 'Product'} (${g}${item.unit || 'g'})`,
        ...previewMacros
      });
    } else {
      onSave({
        ...item,
        portion,
        ...previewMacros
      });
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase text-emerald-700">Gelogd item aanpassen</span>
            <h3 className="text-base font-extrabold text-stone-900">{item.title}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-stone-100">
            <X className="w-5 h-5 text-stone-500" />
          </button>
        </div>

        {isProduct ? (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-stone-700">Hoeveelheid ({item.unit || 'g'})</label>
            <input
              type="number"
              value={grams}
              onChange={(e) => setGrams(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-bold"
            />
          </div>
        ) : (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-stone-700">Portiegrootte</label>
            <div className="grid grid-cols-4 gap-2">
              {[0.5, 0.75, 1, 1.5].map((p) => (
                <button
                  key={p}
                  onClick={() => setPortion(p)}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    portion === p
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  {p}x
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs">
          <span className="text-stone-600">Nieuwe waarden:</span>
          <span className="font-bold text-stone-900">
            {previewMacros.kcal} kcal • {previewMacros.protein}g E • {previewMacros.carbs}g K • {previewMacros.fat}g V
          </span>
        </div>

        {item.recipeId && (
          <button
            onClick={() => onOpenRecipe(item.recipeId)}
            className="w-full py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
          >
            Bekijk volledig recept & ingrediënten
          </button>
        )}

        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onDelete(item.logId)}
            className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> Verwijder
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            Wijziging opslaan
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// KOOKBOEK TAB
// ============================================================================
function CookbookTab({ recipes, onSelectRecipe, onEditRecipe, onDeleteRecipe, onLogRecipe, onOpenMealBuilder }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Alles');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (catFilter !== 'Alles' && r.category !== catFilter) return false;
      if (!q) return true;
      const inTitle = (r.title || '').toLowerCase().includes(q);
      const inIng = (r.ingredients || []).some((i) => (i.name || '').toLowerCase().includes(q));
      return inTitle || inIng;
    });
  }, [recipes, search, catFilter]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-stone-900">Kookboek ({recipes.length})</h2>
          <p className="text-xs text-stone-500">Alle gerechten zijn zwanger-proof & calorierijk</p>
        </div>
        <button
          onClick={onOpenMealBuilder}
          className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Samenstellen
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Zoek op gerecht of ingrediënt..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-stone-200 text-xs"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {['Alles', ...CATEGORY_ORDER].map((c) => (
          <button
            key={c}
            onClick={() => setCatFilter(c)}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
              catFilter === c ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.slice(0, 60).map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-sm flex items-center justify-between gap-3"
          >
            <div onClick={() => onSelectRecipe(r)} className="min-w-0 flex-1 cursor-pointer">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                  {r.category}
                </span>
                {r.isCustom && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Eigen
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-stone-900 truncate">{r.title}</h3>
              <p className="text-[11px] text-stone-500">
                {r.kcal} kcal • {r.protein}g E • {r.carbs}g K • {r.fat}g V
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => onEditRecipe(r)}
                className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
                title="Bewerk recept"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDeleteRecipe(r.id)}
                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                title="Verwijder recept"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onLogRecipe(r, 1)}
                className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
              >
                + Log
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// RECEPT DETAIL & EDITOR MODALS
// ============================================================================
function RecipeDetailModal({ recipe, onClose, onLog, onEdit, onDelete }) {
  const [portion, setPortion] = useState(1);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="p-4 border-b border-stone-200 flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">
              {recipe.category} • {recipe.prepTime}
            </span>
            <h3 className="text-base font-extrabold text-stone-900 mt-1">{recipe.title}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-stone-100">
            <X className="w-5 h-5 text-stone-500" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="grid grid-cols-4 gap-2 text-center bg-stone-50 p-2.5 rounded-2xl border border-stone-100">
            <div>
              <div className="font-extrabold text-stone-900 text-sm">{Math.round(recipe.kcal * portion)}</div>
              <div className="text-[10px] text-stone-500">kcal</div>
            </div>
            <div>
              <div className="font-extrabold text-emerald-700 text-sm">{Math.round(recipe.protein * portion)}g</div>
              <div className="text-[10px] text-stone-500">Eiwit</div>
            </div>
            <div>
              <div className="font-extrabold text-amber-600 text-sm">{Math.round(recipe.carbs * portion)}g</div>
              <div className="text-[10px] text-stone-500">Koolh.</div>
            </div>
            <div>
              <div className="font-extrabold text-rose-600 text-sm">{Math.round(recipe.fat * portion)}g</div>
              <div className="text-[10px] text-stone-500">Vet</div>
            </div>
          </div>

          {recipe.pregnancyTip && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex gap-2">
              <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              <span>{recipe.pregnancyTip}</span>
            </div>
          )}

          <div>
            <h4 className="font-bold text-stone-900 mb-1.5">Ingrediënten</h4>
            <ul className="space-y-1">
              {(recipe.ingredients || []).map((ing, i) => (
                <li key={i} className="flex justify-between py-1 border-b border-stone-100">
                  <span>{ing.name}</span>
                  <span className="font-semibold">
                    {Math.round((Number(ing.amount) || 0) * portion * 10) / 10} {ing.unit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-stone-900 mb-1.5">Bereiding</h4>
            <ol className="list-decimal list-inside space-y-1.5 text-stone-700">
              {(recipe.steps || []).map((st, i) => (
                <li key={i}>{st}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="p-4 border-t border-stone-200 flex items-center justify-between gap-2">
          <div className="flex gap-1">
            <button onClick={onEdit} className="p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700">
              <Edit3 className="w-4 h-4" />
            </button>
            <button onClick={onDelete} className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-1">
            {[0.5, 1, 1.5].map((p) => (
              <button
                key={p}
                onClick={() => setPortion(p)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold ${
                  portion === p ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                {p}x
              </button>
            ))}
          </div>
          <button
            onClick={() => onLog(portion)}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            + Log maaltijd
          </button>
        </div>
      </div>
    </div>
  );
}

function RecipeEditorModal({ recipe, onClose, onSave }) {
  const [title, setTitle] = useState(recipe.title || '');
  const [category, setCategory] = useState(recipe.category || 'Avondeten');
  const [kcal, setKcal] = useState(recipe.kcal || 500);
  const [protein, setProtein] = useState(recipe.protein || 25);
  const [carbs, setCarbs] = useState(recipe.carbs || 50);
  const [fat, setFat] = useState(recipe.fat || 20);
  const [ingredients, setIngredients] = useState(recipe.ingredients || []);

  function updateMacro(p, c, f) {
    setProtein(p);
    setCarbs(c);
    setFat(f);
    setKcal(Math.round(p * 4 + c * 4 + f * 9));
  }

  function swapIngredient(idx, newName) {
    setIngredients((prev) => prev.map((ing, i) => (i === idx ? { ...ing, name: newName } : ing)));
    if (title.toLowerCase().includes('walnoten') && newName.toLowerCase().includes('pecan')) {
      setTitle(title.replace(/walnoten/i, 'Pecannoten'));
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-stone-900">Recept Bewerken</h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-stone-100">
            <X className="w-5 h-5 text-stone-500" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs">
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Titel</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>

          <div>
            <label className="font-semibold text-stone-700 block mb-1">Categorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
            >
              {CATEGORY_ORDER.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="text-[10px] font-bold text-stone-500">Kcal</label>
              <input
                type="number"
                value={kcal}
                onChange={(e) => setKcal(Number(e.target.value))}
                className="w-full px-2 py-1.5 rounded-lg border border-stone-200 font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500">Eiwit (g)</label>
              <input
                type="number"
                value={protein}
                onChange={(e) => updateMacro(Number(e.target.value), carbs, fat)}
                className="w-full px-2 py-1.5 rounded-lg border border-stone-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500">Koolh (g)</label>
              <input
                type="number"
                value={carbs}
                onChange={(e) => updateMacro(protein, Number(e.target.value), fat)}
                className="w-full px-2 py-1.5 rounded-lg border border-stone-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500">Vet (g)</label>
              <input
                type="number"
                value={fat}
                onChange={(e) => updateMacro(protein, carbs, Number(e.target.value))}
                className="w-full px-2 py-1.5 rounded-lg border border-stone-200"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-semibold text-stone-700 block">Ingrediënten (1-klik vervangers)</label>
            {ingredients.map((ing, idx) => (
              <div key={idx} className="space-y-1 p-2 rounded-xl bg-stone-50 border border-stone-100">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={ing.name}
                    onChange={(e) => swapIngredient(idx, e.target.value)}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white"
                  />
                  <input
                    type="number"
                    value={ing.amount}
                    onChange={(e) =>
                      setIngredients((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, amount: Number(e.target.value) } : item))
                      )
                    }
                    className="w-16 px-2 py-1.5 rounded-lg border border-stone-200 bg-white"
                  />
                </div>
                {ing.name.toLowerCase().includes('walnoten') && (
                  <button
                    type="button"
                    onClick={() => swapIngredient(idx, 'Pecannoten')}
                    className="text-[11px] font-semibold text-emerald-700 hover:underline"
                  >
                    → Vervang door Pecannoten
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-stone-200 flex gap-2">
          <button
            onClick={() => onSave({ ...recipe, title, category, kcal, protein, carbs, fat, ingredients }, true)}
            className="px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold"
          >
            Opslaan als kopie
          </button>
          <button
            onClick={() => onSave({ ...recipe, title, category, kcal, protein, carbs, fat, ingredients }, false)}
            className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            Wijzigingen opslaan
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TRAINING TAB
// ============================================================================
function TrainingTab({ workouts, setWorkouts, showToast }) {
  const safeWorkouts = workouts && typeof workouts === 'object' ? workouts : { nextType: 'A', templates: DEFAULT_WORKOUT_TEMPLATES, history: [] };
  const activeType = safeWorkouts.nextType === 'B' ? 'B' : 'A';
  const templates = safeWorkouts.templates || DEFAULT_WORKOUT_TEMPLATES;
  const exercises = Array.isArray(templates[activeType]) ? templates[activeType] : DEFAULT_WORKOUT_TEMPLATES[activeType];
  const history = Array.isArray(safeWorkouts.history) ? safeWorkouts.history : [];

  const [swapIndex, setSwapIndex] = useState(null);

  const weekStartKey = getDateKey(-6);
  const completedThisWeek = history.filter((h) => h.date >= weekStartKey).length;

  function updateSet(exIdx, setIdx, field, value) {
    const updatedExercises = exercises.map((ex, i) => {
      if (i !== exIdx) return ex;
      const newSets = ex.sets.map((s, si) => (si === setIdx ? { ...s, [field]: value } : s));
      return { ...ex, sets: newSets };
    });
    setWorkouts({
      ...safeWorkouts,
      templates: { ...templates, [activeType]: updatedExercises }
    });
  }

  function swapExercise(exIdx, libItem) {
    const updatedExercises = exercises.map((ex, i) => {
      if (i !== exIdx) return ex;
      return {
        id: `ex-${Date.now()}`,
        name: libItem.name,
        sets: Array.from({ length: libItem.targetSets || 3 }, () => ({
          weight: libItem.defaultWeight || 0,
          reps: 10,
          done: false
        }))
      };
    });
    setWorkouts({
      ...safeWorkouts,
      templates: { ...templates, [activeType]: updatedExercises }
    });
    setSwapIndex(null);
    showToast(`Oefening gewisseld naar ${libItem.name}`);
  }

  function finishWorkout() {
    const entry = {
      id: `wo-${Date.now()}`,
      date: getDateKey(0),
      type: activeType,
      exercises
    };
    const resetExercises = exercises.map((ex) => ({
      ...ex,
      sets: ex.sets.map((s) => ({ ...s, done: false }))
    }));
    const nextType = activeType === 'A' ? 'B' : 'A';
    setWorkouts({
      nextType,
      templates: { ...templates, [activeType]: resetExercises },
      history: [entry, ...history]
    });
    showToast(`Training ${activeType} voltooid! Volgende keer staat Training ${nextType} klaar.`);
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-stone-500">Flexibel 2x/week schema</span>
          <h2 className="text-base font-extrabold text-stone-900">
            Deze week: {Math.min(2, completedThisWeek)}/2 voltooid
          </h2>
        </div>
        <div className="flex gap-1.5">
          {['A', 'B'].map((t) => (
            <button
              key={t}
              onClick={() => setWorkouts({ ...safeWorkouts, nextType: t })}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                activeType === t ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-700'
              }`}
            >
              Training {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {exercises.map((ex, exIdx) => (
          <div key={ex.id || exIdx} className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-stone-900">{ex.name}</h3>
              <button
                onClick={() => setSwapIndex(swapIndex === exIdx ? null : exIdx)}
                className="text-[11px] font-semibold text-emerald-700 hover:underline shrink-0"
              >
                Wissel oefening
              </button>
            </div>

            {swapIndex === exIdx && (
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                <p className="text-[11px] font-bold text-stone-600 mb-1">Kies uit jouw uitrusting (Bowflex / Bankje / Rek):</p>
                {EXERCISE_LIBRARY.map((lib) => (
                  <button
                    key={lib.id}
                    onClick={() => swapExercise(exIdx, lib)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 text-xs flex justify-between"
                  >
                    <span className="font-semibold text-stone-800">{lib.name}</span>
                    <span className="text-stone-500">{lib.targetReps}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-1.5">
              {ex.sets.map((s, setIdx) => (
                <div key={setIdx} className="flex items-center justify-between gap-2 bg-stone-50 p-2 rounded-xl text-xs">
                  <span className="font-bold text-stone-500 w-10">Set {setIdx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={s.weight}
                      onChange={(e) => updateSet(exIdx, setIdx, 'weight', Number(e.target.value))}
                      className="px-2 py-1 rounded-lg border border-stone-200 bg-white font-semibold"
                    >
                      {BOWFLEX_WEIGHTS.map((w) => (
                        <option key={w} value={w}>
                          {w === 0 ? 'Band / Lichaam' : `${w} kg`}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={s.reps}
                      onChange={(e) => updateSet(exIdx, setIdx, 'reps', Number(e.target.value))}
                      className="w-14 px-2 py-1 rounded-lg border border-stone-200 bg-white text-center font-semibold"
                    />
                    <span className="text-[11px] text-stone-500">reps</span>
                  </div>
                  <button
                    onClick={() => updateSet(exIdx, setIdx, 'done', !s.done)}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${
                      s.done ? 'bg-emerald-600 text-white' : 'bg-white border border-stone-300 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={finishWorkout}
        className="w-full py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm"
      >
        Training {activeType} Voltooien & Opslaan
      </button>
    </div>
  );
}

// ============================================================================
// VOORTGANG & CLOUD SYNC TAB
// ============================================================================
function ProgressTab({
  weightLogs,
  setWeightLogs,
  goals,
  setGoals,
  syncCode,
  setSyncCode,
  syncStatus,
  onPull,
  onPush,
  showToast
}) {
  const [newWeight, setNewWeight] = useState('');
  const [kcalInput, setKcalInput] = useState(goals.kcal);
  const [proteinInput, setProteinInput] = useState(goals.protein);
  const [carbsInput, setCarbsInput] = useState(goals.carbs);
  const [fatInput, setFatInput] = useState(goals.fat);

  const sortedWeights = useMemo(() => {
    return [...weightLogs].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [weightLogs]);

  const latestWeight = sortedWeights.length > 0 ? sortedWeights[sortedWeights.length - 1].weight : 50.4;

  function addWeight(e) {
    e.preventDefault();
    const val = parseFloat(String(newWeight).replace(',', '.'));
    if (!val || val < 35 || val > 120) return;
    const today = getDateKey(0);
    setWeightLogs((prev) => {
      const filtered = prev.filter((w) => w.date !== today);
      return [...filtered, { date: today, weight: Math.round(val * 10) / 10 }];
    });
    setNewWeight('');
    showToast(`Gewicht opgeslagen: ${val.toFixed(1)} kg`);
  }

  function handleKcalChange(newKcal) {
    const k = Math.max(1200, Number(newKcal) || 2200);
    setKcalInput(k);
    setProteinInput(Math.round((k * 0.175) / 4));
    setCarbsInput(Math.round((k * 0.52) / 4));
    setFatInput(Math.round((k * 0.305) / 9));
  }

  function handleMacroChange(p, c, f) {
    setProteinInput(p);
    setCarbsInput(c);
    setFatInput(f);
    setKcalInput(Math.round(p * 4 + c * 4 + f * 9));
  }

  function saveGoals(e) {
    e.preventDefault();
    setGoals({
      kcal: Number(kcalInput) || 2200,
      protein: Number(proteinInput) || 95,
      carbs: Number(carbsInput) || 285,
      fat: Number(fatInput) || 70
    });
    showToast('Dagdoelen bijgewerkt!');
  }

  return (
    <div className="space-y-4">
      {/* Gewichtskaart */}
      <section className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-stone-500">Huidig gewicht</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-stone-900">{latestWeight.toFixed(1)} kg</span>
              <span className="text-xs font-semibold text-emerald-700">Doel: 53,0 kg</span>
            </div>
          </div>
          <Scale className="w-6 h-6 text-emerald-700" />
        </div>

        <WeightSvgChart data={sortedWeights} />

        <form onSubmit={addWeight} className="flex gap-2">
          <input
            type="text"
            inputMode="decimal"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            placeholder="Nieuw gewicht (bijv. 51,2)"
            className="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold">
            Opslaan
          </button>
        </form>
      </section>

      {/* Dagdoelen (2-weg berekening) */}
      <section className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-stone-900">Dagdoelen (2-weg macro berekening)</h3>
        <form onSubmit={saveGoals} className="space-y-2.5 text-xs">
          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="text-[10px] font-bold text-stone-500">Kcal</label>
              <input
                type="number"
                value={kcalInput}
                onChange={(e) => handleKcalChange(e.target.value)}
                className="w-full px-2 py-2 rounded-xl border border-stone-200 font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500">Eiwit (g)</label>
              <input
                type="number"
                value={proteinInput}
                onChange={(e) => handleMacroChange(Number(e.target.value), carbsInput, fatInput)}
                className="w-full px-2 py-2 rounded-xl border border-stone-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500">Koolh (g)</label>
              <input
                type="number"
                value={carbsInput}
                onChange={(e) => handleMacroChange(proteinInput, Number(e.target.value), fatInput)}
                className="w-full px-2 py-2 rounded-xl border border-stone-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-stone-500">Vet (g)</label>
              <input
                type="number"
                value={fatInput}
                onChange={(e) => handleMacroChange(proteinInput, carbsInput, Number(e.target.value))}
                className="w-full px-2 py-2 rounded-xl border border-stone-200"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2 rounded-xl bg-stone-900 text-white font-bold">
            Dagdoel opslaan
          </button>
        </form>
      </section>

      {/* Cloud Synchronisatie */}
      <section className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-stone-900">Synchronisatie Telefoon & Laptop</h3>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              syncStatus === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-600'
            }`}
          >
            {syncStatus === 'ok' ? 'Verbonden' : 'Klaar'}
          </span>
        </div>
        <p className="text-stone-500">
          Gebruik dezelfde koppelcode op Sabine's telefoon en jouw laptop om logs, gewicht, trainingen en recepten live te delen.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={syncCode}
            onChange={(e) => setSyncCode(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-stone-200 font-mono text-xs"
          />
          <button onClick={onPull} className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 font-semibold">
            Ophalen
          </button>
          <button onClick={onPush} className="px-3 py-2 rounded-xl bg-emerald-700 text-white font-semibold">
            Sync nu
          </button>
        </div>
      </section>
    </div>
  );
}

function WeightSvgChart({ data }) {
  if (!Array.isArray(data) || data.length === 0) {
    return <div className="h-28 flex items-center justify-center text-xs text-stone-400">Nog geen wegingen</div>;
  }

  const weights = data.map((d) => Number(d.weight) || 50.4);
  const minW = Math.min(...weights, 50.0) - 0.3;
  const maxW = Math.max(...weights, 53.0) + 0.3;
  const width = 320;
  const height = 110;
  const padX = 16;
  const padY = 14;

  const getX = (idx) => {
    if (data.length === 1) return width / 2;
    return padX + (idx / (data.length - 1)) * (width - padX * 2);
  };
  const getY = (w) => {
    const ratio = (w - minW) / Math.max(0.1, maxW - minW);
    return height - padY - ratio * (height - padY * 2);
  };

  const goalY = getY(53.0);
  const points = data.map((d, idx) => `${getX(idx)},${getY(Number(d.weight) || 50.4)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28 bg-stone-50 rounded-xl border border-stone-100">
      {/* Streeflijn 53.0 kg */}
      <line x1={padX} y1={goalY} x2={width - padX} y2={goalY} stroke="#10b981" strokeDasharray="4 4" strokeWidth="1" />
      <text x={width - padX} y={goalY - 3} textAnchor="end" fontSize="8" fill="#047857">
        Doel 53,0 kg
      </text>

      {data.length > 1 && <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={points} />}

      {data.map((d, idx) => (
        <g key={`${d.date}-${idx}`}>
          <circle cx={getX(idx)} cy={getY(Number(d.weight) || 50.4)} r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}