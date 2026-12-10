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
  Info,
  Send,
  BookmarkPlus,
  Link as LinkIcon,
  FileJson,
  ExternalLink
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
    shiftTag: 'Magnetron / Mealprep geschikt',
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
    pregnancyTip: 'Ideaal om mee te nemen en op te warmen in de magnetron op het werk.'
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
const WEIGHT_AND_BAND_OPTIONS = [
  { value: '0', label: 'Lichaamsgewicht' },
  { value: 'band-zwart', label: 'Band: Zwart (licht)' },
  { value: 'band-paars', label: 'Band: Paars (middel)' },
  { value: 'band-groen', label: 'Band: Groen (zwaar)' },
  { value: 'band-zwart-groen', label: 'Band: Zwart + Groen' },
  { value: 'band-zwart-paars', label: 'Band: Zwart + Paars' },
  { value: 'band-paars-groen', label: 'Band: Paars + Groen' },
  { value: 'band-alle', label: 'Band: Zwart + Paars + Groen' },
  ...[2, 4, 6, 7, 9, 11, 13, 16, 18, 20, 23, 25, 27, 29, 32, 34, 36, 38, 41].map((kg) => ({
    value: String(kg),
    label: `${kg} kg`
  }))
];

const EXERCISE_LIBRARY = [
  { id: 'ex-goblet', name: 'Goblet Squat (Bowflex Dumbbell)', targetSets: 3, targetReps: 10, unit: 'reps', defaultWeight: '11', formTip: 'Houd de Bowflex dumbbell verticaal tegen je borst, zak diep tussen je knieën en duw vanuit je hakken omhoog.', visualType: 'squat' },
  { id: 'ex-rdl', name: 'Romanian Deadlift (2x Bowflex)', targetSets: 3, targetReps: 10, unit: 'reps', defaultWeight: '9', formTip: 'Houd je rug recht en knieën licht gebogen. Duw je heupen naar achteren tot je rek voelt op je hamstrings.', visualType: 'hinge' },
  { id: 'ex-hipthrust', name: 'Dumbbell Hip Thrust (op bankje)', targetSets: 3, targetReps: 12, unit: 'reps', defaultWeight: '16', formTip: 'Schouderbladen op het verstelbare bankje, dumbbell op je heupen. Span bovenaan 1 seconde je bilspieren krachtig aan.', visualType: 'thrust' },
  { id: 'ex-lunge', name: 'Bulgarian Split Squat / Lunges', targetSets: 3, targetReps: 10, unit: 'per been', defaultWeight: '6', formTip: 'Achterste voet op het bankje, zak recht naar beneden met je achterste knie en houd je bovenlichaam licht voorover.', visualType: 'squat' },
  { id: 'ex-bench', name: 'Dumbbell Bench Press (op bankje)', targetSets: 3, targetReps: 10, unit: 'reps', defaultWeight: '7', formTip: 'Trek je schouderbladen in het bankje, laat de dumbbells gecontroleerd zakken tot borsthoogte en duw uit.', visualType: 'press' },
  { id: 'ex-row', name: 'One-Arm Dumbbell Row (op bankje)', targetSets: 3, targetReps: 10, unit: 'per arm', defaultWeight: '9', formTip: 'Steun met één hand en knie op het bankje en trek de dumbbell langs je zij richting je heup.', visualType: 'row' },
  { id: 'ex-shoulder', name: 'Seated Dumbbell Shoulder Press', targetSets: 3, targetReps: 10, unit: 'reps', defaultWeight: '6', formTip: 'Zet de rugleuning op 75–80 graden, span je buikspieren licht aan en duw de dumbbells recht omhoog.', visualType: 'press' },
  { id: 'ex-pullup', name: 'Assisted Pull-ups (Zweeds rek + band)', targetSets: 3, targetReps: 8, unit: 'reps', defaultWeight: 'band-groen', formTip: 'Lus de weerstandsband om de stang van het Zweedse rek, zet je voet of knie erin en trek je kin boven de stang.', visualType: 'pull' },
  { id: 'ex-plank', name: 'Incline / Floor Plank', targetSets: 3, targetReps: 40, unit: 'sec', defaultWeight: '0', formTip: 'Ellebogen recht onder je schouders (eventueel verhoogd op het bankje), bilspieren aangespannen en rustig doorademen.', visualType: 'plank' }
];

const DEFAULT_WORKOUT_TEMPLATES = {
  A: [
    { id: 'w-a1', name: 'Goblet Squat (Bowflex Dumbbell)', visualType: 'squat', formTip: 'Houd de dumbbell tegen je borst, zak diep en houd je borst trots.', sets: [{ weight: '11', reps: 10, unit: 'reps', done: false }, { weight: '11', reps: 10, unit: 'reps', done: false }, { weight: '11', reps: 8, unit: 'reps', done: false }] },
    { id: 'w-a2', name: 'Dumbbell Bench Press (op bankje)', visualType: 'press', formTip: 'Schouderbladen in het bankje drukken, gecontroleerd zakken.', sets: [{ weight: '7', reps: 10, unit: 'reps', done: false }, { weight: '7', reps: 9, unit: 'reps', done: false }, { weight: '7', reps: 8, unit: 'reps', done: false }] },
    { id: 'w-a3', name: 'One-Arm Dumbbell Row (op bankje)', visualType: 'row', formTip: 'Trek de elleboog langs je lichaam richting je heup.', sets: [{ weight: '9', reps: 10, unit: 'per arm', done: false }, { weight: '9', reps: 10, unit: 'per arm', done: false }, { weight: '9', reps: 10, unit: 'per arm', done: false }] },
    { id: 'w-a4', name: 'Seated Dumbbell Shoulder Press', visualType: 'press', formTip: 'Rugleuning op 75-80 graden, niet hol trekken in onderrug.', sets: [{ weight: '6', reps: 10, unit: 'reps', done: false }, { weight: '6', reps: 10, unit: 'reps', done: false }, { weight: '6', reps: 9, unit: 'reps', done: false }] },
    { id: 'w-a5', name: 'Incline / Floor Plank', visualType: 'plank', formTip: 'Rustig doorademen en core aanspannen.', sets: [{ weight: '0', reps: 40, unit: 'sec', done: false }, { weight: '0', reps: 40, unit: 'sec', done: false }, { weight: '0', reps: 40, unit: 'sec', done: false }] }
  ],
  B: [
    { id: 'w-b1', name: 'Romanian Deadlift (2x Bowflex)', visualType: 'hinge', formTip: 'Duw heupen naar achteren met rechte rug tot rek op hamstrings.', sets: [{ weight: '9', reps: 10, unit: 'reps', done: false }, { weight: '9', reps: 10, unit: 'reps', done: false }, { weight: '9', reps: 10, unit: 'reps', done: false }] },
    { id: 'w-b2', name: 'Dumbbell Hip Thrust (op bankje)', visualType: 'thrust', formTip: '1 seconde bilspieren bovenaan vasthouden.', sets: [{ weight: '16', reps: 12, unit: 'reps', done: false }, { weight: '16', reps: 12, unit: 'reps', done: false }, { weight: '16', reps: 10, unit: 'reps', done: false }] },
    { id: 'w-b3', name: 'Assisted Pull-ups (Zweeds rek + band)', visualType: 'pull', formTip: 'Gebruik de weerstandsband aan het Zweedse rek en trek schouders laag.', sets: [{ weight: 'band-groen', reps: 8, unit: 'reps', done: false }, { weight: 'band-groen', reps: 7, unit: 'reps', done: false }, { weight: 'band-zwart-groen', reps: 6, unit: 'reps', done: false }] },
    { id: 'w-b4', name: 'Bulgarian Split Squat / Lunges', visualType: 'squat', formTip: 'Achterste voet op het bankje, zak gecontroleerd omlaag.', sets: [{ weight: '6', reps: 10, unit: 'per been', done: false }, { weight: '6', reps: 10, unit: 'per been', done: false }, { weight: '6', reps: 8, unit: 'per been', done: false }] }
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

const MEAL_MOMENTS = [
  { key: 'ontbijt', label: 'Ontbijt', rangeLabel: '05:00 – 10:30' },
  { key: 'lunch', label: 'Lunch', rangeLabel: '11:30 – 14:30' },
  { key: 'tussendoortjes', label: 'Tussendoortjes', rangeLabel: '10:30 – 11:30 & 14:30 – 17:00' },
  { key: 'avondeten', label: 'Avondeten', rangeLabel: '17:00 – 20:30' },
  { key: 'avondsnack', label: 'Avondsnack', rangeLabel: '20:30 – 05:00' }
];

function getMealMomentFromTime(timeStr) {
  const match = String(timeStr || '').match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return 'tussendoortjes';
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  if (minutes >= 5 * 60 && minutes < 10 * 60 + 30) return 'ontbijt';
  if (minutes >= 11 * 60 + 30 && minutes < 14 * 60 + 30) return 'lunch';
  if (minutes >= 17 * 60 && minutes < 20 * 60 + 30) return 'avondeten';
  if (minutes >= 20 * 60 + 30 || minutes < 5 * 60) return 'avondsnack';
  return 'tussendoortjes';
}

function normalizeRecipeRecord(r, idx = 0) {
  if (!r || typeof r !== 'object') return null;
  const title = r.title || r.name || `Gerecht ${idx + 1}`;
  const cat = CATEGORY_ORDER.includes(r.category) ? r.category : 'Avondeten';
  const externalUrl = typeof r.externalUrl === 'string' ? r.externalUrl.trim() : '';
  return {
    id: r.id || `rec-${idx}-${title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`,
    title,
    name: title,
    category: cat,
    prepTime: r.prepTime || (externalUrl ? 'Extern' : '15 min'),
    shiftTag: r.shiftTag || (externalUrl ? 'Externe website' : cat === 'Lunch To-Go' ? 'UMC Dagdienst To-Go' : 'Dagelijks'),
    kcal: Math.round(Number(r.kcal) || 0),
    protein: Math.round((Number(r.protein) || 0) * 10) / 10,
    carbs: Math.round((Number(r.carbs) || 0) * 10) / 10,
    fat: Math.round((Number(r.fat) || 0) * 10) / 10,
    ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
    steps: Array.isArray(r.steps) ? r.steps : ['Bereid de ingrediënten en serveer direct.'],
    pregnancyTip: r.pregnancyTip || '100% zwanger-proof: volledig verhit en gepasteuriseerd.',
    isCustom: Boolean(r.isCustom),
    externalUrl
  };
}

function getHostnameLabel(url) {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return 'externe website';
  }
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

function isMicrowaveOrPortableDinner(recipe) {
  const text = `${recipe?.title || ''} ${recipe?.shiftTag || ''} ${recipe?.category || ''}`.toLowerCase();
  return (
    text.includes('magnetron') ||
    text.includes('mealprep') ||
    text.includes('bowl') ||
    text.includes('pasta') ||
    text.includes('rijst') ||
    text.includes('curry') ||
    text.includes('soep') ||
    text.includes('stamppot') ||
    text.includes('ovenschotel') ||
    text.includes('to-go') ||
    text.includes('mee')
  );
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
  const [rosterSwapTarget, setRosterSwapTarget] = useState(null);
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

  // --- 7-daagse Weekplanning met Variatie-Randomizer & Avonddienst-scheiding ---
  const plannedWeekDays = useMemo(() => {
    const safePool = allRecipes.length > 0 ? allRecipes : INITIAL_RECIPES.map((r, i) => normalizeRecipeRecord(r, i));
    const microwaveDinners = safePool.filter(
      (r) => (r.category === 'Avondeten' || r.category === 'Lunch To-Go') && isMicrowaveOrPortableDinner(r)
    );
    const byCat = {
      Ontbijt: safePool.filter((r) => r.category === 'Ontbijt'),
      'Lunch To-Go': safePool.filter((r) => r.category === 'Lunch To-Go'),
      'Lunch Thuis': safePool.filter((r) => r.category === 'Lunch Thuis'),
      Avondeten: safePool.filter((r) => r.category === 'Avondeten'),
      'Avondeten Magnetron': microwaveDinners.length > 0 ? microwaveDinners : safePool.filter((r) => r.category === 'Avondeten'),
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
      const lunchPool =
        shift === 'dag'
          ? byCat['Lunch To-Go']
          : shift === 'avond'
          ? [...byCat.Avondeten, ...byCat['Lunch Thuis']]
          : byCat['Lunch Thuis'];
      const dinnerPool = shift === 'avond' ? byCat['Avondeten Magnetron'] : byCat.Avondeten;

      const defaultLunch = pickVaried(lunchPool, usedLunch, daySeed + 3);
      const defaultDinner = pickVaried(dinnerPool, usedDinner, daySeed + 5);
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
        manualSlots: {
          ontbijt: Boolean(ov.ontbijt),
          lunch: Boolean(ov.lunch),
          avond: Boolean(ov.avond),
          snack: Boolean(ov.snack)
        },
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
    const filterMatches = (r) => {
      if (menuCategoryFilter === 'Alles') return true;
      if (menuCategoryFilter === 'Avondeten Magnetron') {
        return (r.category === 'Avondeten' || r.category === 'Lunch To-Go') && isMicrowaveOrPortableDinner(r);
      }
      return r.category === menuCategoryFilter;
    };

    if (showAllMenuRecipes) {
      return allRecipes.filter(filterMatches).slice(0, 40);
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
    return list.filter(filterMatches).slice(0, 6);
  }, [showAllMenuRecipes, menuCategoryFilter, allRecipes, plannedWeekDays, safeDailyLogs]);

  // --- Groepeer "Vandaag gelogd" per eetmoment op basis van tijd ---
  const groupedTodayMoments = useMemo(() => {
    const groups = {
      ontbijt: [],
      lunch: [],
      tussendoortjes: [],
      avondeten: [],
      avondsnack: []
    };
    todayItems.forEach((item) => {
      const momentKey =
        item?.mealMoment && groups[item.mealMoment]
          ? item.mealMoment
          : getMealMomentFromTime(item?.time);
      groups[momentKey].push(item);
    });
    return MEAL_MOMENTS.map((m) => {
      const items = groups[m.key] || [];
      const kcal = items.reduce((sum, it) => sum + Math.round(Number(it?.kcal) || 0), 0);
      const protein = Math.round(items.reduce((sum, it) => sum + (Number(it?.protein) || 0), 0) * 10) / 10;
      return { ...m, items, kcal, protein };
    });
  }, [todayItems]);

  // --- Log Acties ---
  function logRecipeMeal(recipe, portion = 1) {
    if (!recipe) return;
    const p = Math.max(0.05, Number(portion) || 1);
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

  function logProductItem(product, grams, chosenUnit) {
    if (!product) return;
    const g = Math.max(1, Number(grams) || 100);
    const macros = calcMacrosForAmount(product.per100, g);
    const unit = chosenUnit || product.defaultUnit || 'g';
    const entry = {
      logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'product',
      productId: product.id,
      title: `${product.name} (${g} ${unit})`,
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

  function handleSaveAiRecipe(aiRecipe) {
    const clean = normalizeRecipeRecord({
      ...aiRecipe,
      id: aiRecipe.id || `ai-${Date.now()}`,
      isCustom: true
    });
    setCustomRecipes((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      if (arr.some((r) => r.id === clean.id)) return arr;
      return [clean, ...arr];
    });
    showToast(`"${clean.title}" opgeslagen in Kookboek!`);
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

  function handleRosterMealSwap(dateStr, slot, recipeId) {
    setMealOverrides((prev) => ({
      ...(prev || {}),
      [dateStr]: {
        ...((prev && prev[dateStr]) || {}),
        [slot]: recipeId
      }
    }));
    setRosterSwapTarget(null);
    showToast('Maaltijd in rooster handmatig gewijzigd');
  }

  function handleClearRosterMealOverride(dateStr, slot) {
    setMealOverrides((prev) => {
      const dayOv = { ...((prev && prev[dateStr]) || {}) };
      delete dayOv[slot];
      return { ...(prev || {}), [dateStr]: dayOv };
    });
    showToast('Teruggezet naar automatisch voorstel');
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
            <p className="text-[11px] text-stone-500">Doel: 50,4 → 53,0 kg</p>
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
                {['Alles', ...CATEGORY_ORDER, 'Avondeten Magnetron'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setMenuCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      menuCategoryFilter === cat
                        ? 'bg-stone-900 text-white'
                        : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {cat === 'Avondeten Magnetron' ? 'Avondeten (Magnetron/Mee)' : cat}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {quickMenuRecipes.map((recipe) => {
                  const portion = portionByRecipe[recipe.id] !== undefined ? portionByRecipe[recipe.id] : 1;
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
                          {recipe.externalUrl && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800">
                              <ExternalLink className="w-2.5 h-2.5" /> Extern
                            </span>
                          )}
                          <span className="text-xs font-bold text-stone-900 ml-auto">
                            {Math.round(recipe.kcal * portion)} kcal
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-stone-900 leading-snug">{recipe.title}</h3>
                        <p className="text-[11px] text-stone-500">
                          {Math.round(recipe.protein * portion)}g E • {Math.round(recipe.carbs * portion)}g K •{' '}
                          {Math.round(recipe.fat * portion)}g V
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-stone-100">
                        <div className="flex items-center gap-1 flex-wrap">
                          {[0.25, 0.5, 1, 1.5].map((p) => (
                            <button
                              key={p}
                              onClick={() => setPortionByRecipe((prev) => ({ ...prev, [recipe.id]: p }))}
                              className={`px-1.5 py-1 rounded-lg text-[10px] font-semibold transition ${
                                portion === p
                                  ? 'bg-stone-800 text-white'
                                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                              }`}
                            >
                              {p}x
                            </button>
                          ))}
                          <input
                            type="number"
                            step="0.05"
                            min="0.05"
                            value={portion}
                            onChange={(e) =>
                              setPortionByRecipe((prev) => ({
                                ...prev,
                                [recipe.id]: parseFloat(e.target.value) || 0.25
                              }))
                            }
                            className="w-12 px-1 py-1 rounded-lg border border-stone-200 text-[10px] font-bold text-center"
                            title="Eigen portie (bijv. 0,25 of 0,3)"
                          />
                        </div>
                        <button
                          onClick={() => logRecipeMeal(recipe, portion)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1 shrink-0 transition"
                        >
                          <Plus className="w-3.5 h-3.5" /> Log
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Interactieve Vandaag Gelogd Lijst (Verdeeld over eetmomenten o.b.v. tijd) */}
            <section className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">Vandaag gelogd ({todayItems.length})</h2>
                <span className="text-[11px] text-stone-400">Automatisch op tijd ingedeeld</span>
              </div>

              {todayItems.length === 0 ? (
                <p className="text-xs text-stone-500 py-3 text-center">
                  Nog niets gelogd vandaag. Kies een maaltijd hierboven of zoek een los product!
                </p>
              ) : (
                <div className="space-y-3">
                  {groupedTodayMoments.map((moment) => (
                    <div
                      key={moment.key}
                      className="rounded-xl border border-stone-200/90 bg-stone-50/50 overflow-hidden"
                    >
                      <div className="px-3 py-2 bg-stone-100/80 border-b border-stone-200/70 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-stone-900">{moment.label}</span>
                          <span className="text-[10px] text-stone-500 hidden sm:inline">({moment.rangeLabel})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {moment.protein > 0 && (
                            <span className="text-[11px] font-medium text-stone-500">{moment.protein}g E</span>
                          )}
                          <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                            {moment.kcal} kcal
                          </span>
                        </div>
                      </div>

                      {moment.items.length === 0 ? (
                        <div className="px-3 py-2 text-[11px] text-stone-400">
                          Nog niets gelogd voor {moment.label.toLowerCase()}
                        </div>
                      ) : (
                        <div className="divide-y divide-stone-100 bg-white">
                          {moment.items.map((item) => (
                            <div
                              key={item.logId}
                              className="py-2 px-3 flex items-center justify-between gap-2 hover:bg-stone-50 transition"
                            >
                              <div
                                onClick={() => setSelectedLoggedItem(item)}
                                className="min-w-0 flex-1 cursor-pointer"
                              >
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
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  onClick={() => setSelectedLoggedItem(item)}
                                  className="text-xs font-bold text-emerald-800 cursor-pointer mr-1"
                                >
                                  {item.kcal} kcal
                                </span>
                                <button
                                  onClick={() => setSelectedLoggedItem(item)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                                  title="Aanpassen"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => removeLoggedItem(item.logId)}
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                                  title="Direct verwijderen"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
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
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-stone-900">7-Daags UMC Dienstrooster</h2>
                <p className="text-xs text-stone-500">
                  Avonddienst = warme lunch thuis & magnetron/meeneem diner
                </p>
              </div>
              <button
                onClick={() => setRandomSeed((s) => s + 1)}
                className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5 hover:bg-stone-100 shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Nieuwe variatie
              </button>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-stone-500 bg-white px-3 py-2 rounded-xl border border-stone-200">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-600" /> Handmatig gewisseld (blijft staan)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-stone-300" /> Automatisch voorstel
              </span>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: 'ontbijt', label: 'Ontbijt' },
                      { key: 'lunch', label: day.shift === 'avond' ? 'Lunch (Warm thuis)' : day.shift === 'dag' ? 'Lunch (To-Go)' : 'Lunch' },
                      { key: 'avond', label: day.shift === 'avond' ? 'Avondeten (Magnetron/Mee)' : 'Avondeten' },
                      { key: 'snack', label: 'Tussendoortje' }
                    ].map(({ key: slot, label: slotLabel }) => {
                      const meal = day.meals?.[slot];
                      const isManual = Boolean(day.manualSlots?.[slot]);
                      if (!meal) return null;
                      return (
                        <div
                          key={slot}
                          className={`p-2.5 rounded-xl border transition flex flex-col justify-between gap-1.5 ${
                            isManual
                              ? 'bg-emerald-50/60 border-emerald-300'
                              : 'bg-stone-50/70 border-stone-200/80 border-dashed'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] uppercase font-bold text-stone-500">{slotLabel}</span>
                            {isManual ? (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-700 text-white">
                                Handmatig
                              </span>
                            ) : (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-stone-200/80 text-stone-600">
                                Voorstel
                              </span>
                            )}
                          </div>

                          <div
                            onClick={() => setSelectedRecipeModal(meal)}
                            className="cursor-pointer"
                          >
                            <div className="font-semibold text-stone-900 leading-snug hover:text-emerald-700">
                              {meal.title}
                            </div>
                            <div className="text-[11px] text-emerald-800 font-medium mt-0.5">
                              {meal.kcal} kcal • {meal.protein}g E
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-stone-200/60">
                            <button
                              onClick={() =>
                                setRosterSwapTarget({
                                  dateStr: day.date,
                                  dayLabel: day.label,
                                  slot,
                                  slotLabel,
                                  shift: day.shift,
                                  currentMealId: meal.id
                                })
                              }
                              className="text-[11px] font-bold text-emerald-700 hover:underline flex items-center gap-1"
                            >
                              <RefreshCw className="w-3 h-3" /> Wissel
                            </button>
                            {isManual && (
                              <button
                                onClick={() => handleClearRosterMealOverride(day.date, slot)}
                                className="text-[10px] text-stone-500 hover:text-stone-800 hover:underline"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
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
            onSaveAiRecipe={handleSaveAiRecipe}
            onOpenMealBuilder={() => {
              setCatalogStartInMealBuilder(true);
              setShowProductCatalog(true);
            }}
          />
        )}

        {/* ================================================================ */}
        {/* TAB 4: CHEF AI RECEPTEN-ASSISTENT                                */}
        {/* ================================================================ */}
        {activeTab === 'chat' && (
          <RecipeChatbot
            recipes={allRecipes}
            products={allProducts}
            onSaveRecipe={handleSaveAiRecipe}
            onLogMeal={(recipe) => logRecipeMeal(recipe, 1)}
            onSelectRecipe={setSelectedRecipeModal}
          />
        )}

        {/* ================================================================ */}
        {/* TAB 5: TRAINING (BOWFLEX + ZWEEDS REK + BANKJE)                  */}
        {/* ================================================================ */}
        {activeTab === 'training' && (
          <TrainingTab workouts={workouts} setWorkouts={setWorkouts} showToast={showToast} />
        )}

        {/* ================================================================ */}
        {/* TAB 6: VOORTGANG & CLOUD SYNC                                    */}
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
        <div className="max-w-2xl mx-auto grid grid-cols-6 gap-1">
          {[
            { id: 'vandaag', label: 'Vandaag', icon: Utensils },
            { id: 'rooster', label: 'Rooster', icon: Calendar },
            { id: 'kookboek', label: 'Kookboek', icon: BookOpen },
            { id: 'chat', label: 'Chef AI', icon: ChefHat },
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
          onLogProduct={(prod, grams, unit) => {
            logProductItem(prod, grams, unit);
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

      {rosterSwapTarget && (
        <RosterMealSwapModal
          target={rosterSwapTarget}
          recipes={allRecipes}
          onClose={() => setRosterSwapTarget(null)}
          onSelect={(recipeId) =>
            handleRosterMealSwap(rosterSwapTarget.dateStr, rosterSwapTarget.slot, recipeId)
          }
        />
      )}
    </div>
  );
}

// ============================================================================
// SUBCOMPONENTEN (MACROBAR, PRODUCTCATALOGUS, BARCODESCANNER & GELOGD ITEM)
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

  const [activeProduct, setActiveProduct] = useState(null);
  const [grams, setGrams] = useState(100);
  const [selectedUnit, setSelectedUnit] = useState('g');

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
    setSelectedUnit(prod.defaultUnit === 'ml' ? 'ml' : 'g');
    if (prod.id.startsWith('off-')) {
      onSaveNewProduct(prod);
    }
  }

  function handleConfirmProduct() {
    if (!activeProduct) return;
    if (mode === 'single') {
      onLogProduct(activeProduct, grams, selectedUnit);
    } else {
      const macros = calcMacrosForAmount(activeProduct.per100, grams);
      setBuilderItems((prev) => [
        ...prev,
        {
          id: `${activeProduct.id}-${Date.now()}`,
          name: activeProduct.name,
          grams: Number(grams) || 100,
          unit: selectedUnit,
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

          {activeProduct && (
            <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-stone-900">{activeProduct.name}</h4>
                  <p className="text-[11px] text-stone-500">
                    Per 100 {selectedUnit}: {activeProduct.per100.kcal} kcal •{' '}
                    {activeProduct.per100.protein}g E • {activeProduct.per100.carbs}g K • {activeProduct.per100.fat}g V
                  </p>
                </div>
                <button onClick={() => setActiveProduct(null)} className="text-xs text-stone-500 hover:underline">
                  Terug
                </button>
              </div>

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
                  <div className="flex rounded-xl border border-stone-300 bg-white p-0.5">
                    {['g', 'ml'].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setSelectedUnit(u)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          selectedUnit === u
                            ? 'bg-emerald-700 text-white'
                            : 'text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        {u === 'g' ? 'gr' : 'ml'}
                      </button>
                    ))}
                  </div>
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
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-[11px] font-bold text-stone-500 uppercase">OpenFF</span>
                    <button
                      onClick={() => searchOpenFoodFacts(query)}
                      className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 transition"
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

function LoggedItemEditModal({ item, onClose, onSave, onDelete, onOpenRecipe }) {
  const [grams, setGrams] = useState(item.grams || 100);
  const [unit, setUnit] = useState(item.unit === 'ml' ? 'ml' : 'g');
  const [portion, setPortion] = useState(item.portion || 1);
  const [time, setTime] = useState(item.time || '12:00');
  const [mealMoment, setMealMoment] = useState(
    item.mealMoment || getMealMomentFromTime(item.time)
  );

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
        unit,
        time,
        mealMoment,
        title: `${item.productName || 'Product'} (${g} ${unit})`,
        ...previewMacros
      });
    } else {
      onSave({
        ...item,
        portion,
        time,
        mealMoment,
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

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">Tijdstip</label>
            <input
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                setMealMoment(getMealMomentFromTime(e.target.value));
              }}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-700 block mb-1">Maaltijdmoment</label>
            <select
              value={mealMoment}
              onChange={(e) => setMealMoment(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold"
            >
              {MEAL_MOMENTS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isProduct ? (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-stone-700">Hoeveelheid & eenheid</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={grams}
                onChange={(e) => setGrams(Number(e.target.value))}
                className="flex-1 px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-bold"
              />
              <div className="flex rounded-xl border border-stone-300 bg-stone-50 p-1">
                {['g', 'ml'].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      unit === u
                        ? 'bg-emerald-700 text-white'
                        : 'text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {u === 'g' ? 'gr' : 'ml'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-stone-700">Portiegrootte</label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[0.25, 0.3, 0.5, 1, 1.5].map((p) => (
                <button
                  key={p}
                  onClick={() => setPortion(p)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border ${
                    portion === p
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  {p}x
                </button>
              ))}
              <input
                type="number"
                step="0.05"
                min="0.05"
                value={portion}
                onChange={(e) => setPortion(parseFloat(e.target.value) || 0.25)}
                className="w-16 px-2 py-2 rounded-xl border border-stone-300 text-xs font-bold text-center"
              />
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
// KOOKBOEK TAB (INCL. EXTERNE WEBSITE-RECEPTEN)
// ============================================================================
function parsePastedRecipeIngredients(rawText, servingsCount = 4) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  const unitConversions = [
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:kg|kilo)\b/i, mult: 1000 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:g|gr|gram)\b/i, mult: 1 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:ml|milliliter)\b/i, mult: 1 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:l|liter)\b/i, mult: 1000 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:el|eetlepel|eetlepels)\b/i, mult: 15 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:tl|theelepel|theelepels)\b/i, mult: 5 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:scheutje|scheut|scheuten)\b/i, mult: 10 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:handje|handjes)\b/i, mult: 25 },
    { regex: /(\d+(?:[.,]\d+)?)\s*(?:snuf|snufje|snufjes|mespunt)\b/i, mult: 1 }
  ];

  const pieceWeights = [
    { keys: ['ei', 'eieren'], grams: 55 },
    { keys: ['banaan', 'bananen'], grams: 120 },
    { keys: ['appel', 'appels', 'appelen'], grams: 135 },
    { keys: ['avocado'], grams: 140 },
    { keys: ['wrap', 'wraps', 'tortilla'], grams: 62 },
    { keys: ['snee', 'sneetjes', 'boterham'], grams: 35 },
    { keys: ['ui', 'uien'], grams: 100 },
    { keys: ['teen', 'tenen', 'knoflook'], grams: 5 },
    { keys: ['paprika'], grams: 150 },
    { keys: ['courgette'], grams: 250 },
    { keys: ['tomaat', 'tomaten'], grams: 80 },
    { keys: ['blik', 'blikje'], grams: 240 },
    { keys: ['bol', 'mozzarella'], grams: 125 }
  ];

  const ingredientDb = [
    { keys: ['peper', 'zout', 'kruiden', 'specerijen', 'oregano', 'basilicum', 'knoflookpoeder', 'paprikapoeder'], per100: { kcal: 0, protein: 0.0, carbs: 0.0, fat: 0.0 } },
    { keys: ['bouillon'], per100: { kcal: 5, protein: 0.3, carbs: 0.5, fat: 0.1 } },
    { keys: ['rucola', 'veldsla', 'ijsbergsla', 'sla'], per100: { kcal: 25, protein: 2.5, carbs: 2.0, fat: 0.5 } },
    { keys: ['cherrytomaat', 'tomaat', 'tomaten'], per100: { kcal: 18, protein: 0.9, carbs: 3.0, fat: 0.2 } },
    { keys: ['ui', 'uien', 'sjalot', 'prei'], per100: { kcal: 40, protein: 1.1, carbs: 8.0, fat: 0.1 } },
    { keys: ['spinazie', 'broccoli', 'paprika', 'courgette', 'champignon', 'paksoi', 'groente'], per100: { kcal: 26, protein: 1.6, carbs: 3.8, fat: 0.3 } },
    { keys: ['passata', 'tomatenblokjes', 'gepelde tomaten', 'tomatenpuree'], per100: { kcal: 32, protein: 1.5, carbs: 5.0, fat: 0.3 } },
    { keys: ['risotto', 'arborio', 'rijst'], per100: { kcal: 352, protein: 7.5, carbs: 77.5, fat: 0.8 } },
    { keys: ['pasta', 'spaghetti', 'penne', 'fusilli', 'orzo', 'macaroni'], per100: { kcal: 350, protein: 12.0, carbs: 70.0, fat: 1.5 } },
    { keys: ['noodles', 'noedels', 'soba', 'udon'], per100: { kcal: 345, protein: 13.0, carbs: 69.0, fat: 1.2 } },
    { keys: ['couscous'], per100: { kcal: 352, protein: 12.2, carbs: 69.0, fat: 2.0 } },
    { keys: ['quinoa'], per100: { kcal: 368, protein: 14.1, carbs: 64.2, fat: 6.1 } },
    { keys: ['gnocchi'], per100: { kcal: 162, protein: 3.8, carbs: 34.5, fat: 0.5 } },
    { keys: ['aardappel', 'zoete aardappel'], per100: { kcal: 84, protein: 1.8, carbs: 19.0, fat: 0.1 } },
    { keys: ['brood', 'ciabatta', 'stokbrood', 'bagel'], per100: { kcal: 250, protein: 9.5, carbs: 46.0, fat: 2.5 } },
    { keys: ['wrap', 'tortilla'], per100: { kcal: 300, protein: 8.5, carbs: 50.0, fat: 7.0 } },
    { keys: ['havermout'], per100: { kcal: 372, protein: 13.2, carbs: 60.5, fat: 6.9 } },
    { keys: ['bladerdeeg'], per100: { kcal: 385, protein: 5.5, carbs: 38.0, fat: 23.5 } },
    { keys: ['kipfilet', 'kip'], per100: { kcal: 110, protein: 23.0, carbs: 0.0, fat: 1.8 } },
    { keys: ['kipdij'], per100: { kcal: 158, protein: 19.8, carbs: 0.0, fat: 8.6 } },
    { keys: ['gehakt'], per100: { kcal: 210, protein: 20.5, carbs: 0.0, fat: 14.0 } },
    { keys: ['biefstuk', 'rund'], per100: { kcal: 142, protein: 24.5, carbs: 0.0, fat: 4.8 } },
    { keys: ['spek'], per100: { kcal: 345, protein: 18.0, carbs: 0.5, fat: 30.0 } },
    { keys: ['zalm'], per100: { kcal: 208, protein: 20.4, carbs: 0.0, fat: 13.6 } },
    { keys: ['tonijn'], per100: { kcal: 115, protein: 24.5, carbs: 0.0, fat: 1.5 } },
    { keys: ['garnaal', 'garnalen'], per100: { kcal: 92, protein: 20.0, carbs: 0.5, fat: 1.0 } },
    { keys: ['tofu'], per100: { kcal: 126, protein: 12.8, carbs: 1.9, fat: 7.5 } },
    { keys: ['kikkererwt', 'bonen', 'linzen'], per100: { kcal: 116, protein: 7.4, carbs: 16.5, fat: 1.0 } },
    { keys: ['ei', 'eieren'], per100: { kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.9 } },
    { keys: ['mozzarella'], per100: { kcal: 250, protein: 18.0, carbs: 1.0, fat: 19.0 } },
    { keys: ['feta'], per100: { kcal: 264, protein: 14.2, carbs: 1.5, fat: 21.5 } },
    { keys: ['parmezaan', 'jonge kaas', 'kaas', 'cheddar'], per100: { kcal: 370, protein: 25.0, carbs: 0.5, fat: 30.0 } },
    { keys: ['roomkaas', 'zuivelspread', 'mascarpone'], per100: { kcal: 260, protein: 5.0, carbs: 3.5, fat: 25.0 } },
    { keys: ['kookroom', 'slagroom', 'creme fraiche', 'crème fraîche', 'zure room'], per100: { kcal: 205, protein: 2.4, carbs: 4.0, fat: 20.0 } },
    { keys: ['kwark', 'yoghurt', 'skyr'], per100: { kcal: 85, protein: 8.5, carbs: 4.0, fat: 3.5 } },
    { keys: ['melk'], per100: { kcal: 55, protein: 3.4, carbs: 4.8, fat: 2.5 } },
    { keys: ['kokosmelk'], per100: { kcal: 185, protein: 1.6, carbs: 2.8, fat: 18.5 } },
    { keys: ['olijfolie', 'zonnebloemolie', 'olie'], per100: { kcal: 884, protein: 0.0, carbs: 0.0, fat: 100.0 } },
    { keys: ['boter', 'roomboter'], per100: { kcal: 717, protein: 0.8, carbs: 0.5, fat: 81.0 } },
    { keys: ['pesto'], per100: { kcal: 455, protein: 5.0, carbs: 5.0, fat: 45.0 } },
    { keys: ['pindakaas'], per100: { kcal: 625, protein: 26.5, carbs: 12.0, fat: 51.0 } },
    { keys: ['avocado'], per100: { kcal: 160, protein: 2.0, carbs: 1.8, fat: 14.7 } },
    { keys: ['pijnboompit'], per100: { kcal: 675, protein: 14.0, carbs: 13.0, fat: 68.0 } },
    { keys: ['cashew', 'walnoot', 'amandel', 'pecan', 'noten'], per100: { kcal: 620, protein: 17.0, carbs: 12.0, fat: 55.0 } },
    { keys: ['banaan', 'appel', 'mango', 'bessen', 'chutney'], per100: { kcal: 75, protein: 0.7, carbs: 17.0, fat: 0.3 } }
  ];

  let totalKcal = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  for (const line of lines) {
    const lower = line.toLowerCase();
    let grams = 0;

    for (const conv of unitConversions) {
      const m = lower.match(conv.regex);
      if (m) {
        grams = parseFloat(m[1].replace(',', '.')) * conv.mult;
        break;
      }
    }

    if (!grams) {
      const countMatch = lower.match(/^(\d+(?:[.,]\d+)?|½|¼)\s+/);
      const count = countMatch
        ? countMatch[1] === '½'
          ? 0.5
          : countMatch[1] === '¼'
          ? 0.25
          : parseFloat(countMatch[1].replace(',', '.'))
        : 1;
      const piece = pieceWeights.find((pw) => pw.keys.some((k) => lower.includes(k)));
      grams = piece ? count * piece.grams : count * 50;
    }

    const dbMatch = ingredientDb.find((item) => item.keys.some((k) => lower.includes(k)));
    const per100 = dbMatch ? dbMatch.per100 : { kcal: 60, protein: 2.0, carbs: 8.0, fat: 2.0 };
    const m = calcMacrosForAmount(per100, grams);

    totalKcal += m.kcal;
    totalProtein += m.protein;
    totalCarbs += m.carbs;
    totalFat += m.fat;
  }

  const divisor = Math.max(1, Number(servingsCount) || 1);
  return {
    kcal: Math.round(totalKcal / divisor),
    protein: Math.round((totalProtein / divisor) * 10) / 10,
    carbs: Math.round((totalCarbs / divisor) * 10) / 10,
    fat: Math.round((totalFat / divisor) * 10) / 10,
    lineCount: lines.length
  };
}

function CookbookTab({
  recipes,
  onSelectRecipe,
  onEditRecipe,
  onDeleteRecipe,
  onLogRecipe,
  onSaveAiRecipe,
  onOpenMealBuilder
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Alles');
  const [showExternalForm, setShowExternalForm] = useState(false);
  const [extTitle, setExtTitle] = useState('');
  const [extUrl, setExtUrl] = useState('');
  const [extCategory, setExtCategory] = useState('Avondeten');
  const [extServings, setExtServings] = useState(4);
  const [extIngredientsText, setExtIngredientsText] = useState('');
  const [extKcal, setExtKcal] = useState(650);
  const [extProtein, setExtProtein] = useState(32);
  const [extCarbs, setExtCarbs] = useState(65);
  const [extFat, setExtFat] = useState(26);

  function handleExternalIngredientsChange(newText, nextServings = extServings) {
    setExtIngredientsText(newText);
    const calc = parsePastedRecipeIngredients(newText, nextServings);
    if (calc) {
      setExtKcal(calc.kcal);
      setExtProtein(calc.protein);
      setExtCarbs(calc.carbs);
      setExtFat(calc.fat);
    }
  }

  function handleExternalServingsChange(val) {
    const num = Math.max(1, Number(val) || 1);
    setExtServings(num);
    if (extIngredientsText.trim()) {
      handleExternalIngredientsChange(extIngredientsText, num);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (catFilter === 'Extern') {
        if (!r.externalUrl) return false;
      } else if (catFilter === 'Avondeten Magnetron') {
        if (!((r.category === 'Avondeten' || r.category === 'Lunch To-Go') && isMicrowaveOrPortableDinner(r))) {
          return false;
        }
      } else if (catFilter !== 'Alles' && r.category !== catFilter) {
        return false;
      }
      if (!q) return true;
      const inTitle = (r.title || '').toLowerCase().includes(q);
      const inIng = (r.ingredients || []).some((i) => (i.name || '').toLowerCase().includes(q));
      const inUrl = (r.externalUrl || '').toLowerCase().includes(q);
      return inTitle || inIng || inUrl;
    });
  }, [recipes, search, catFilter]);

  function handleSaveExternalRecipe(e) {
    e.preventDefault();
    let cleanUrl = extUrl.trim();
    if (!cleanUrl) return;
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    let finalTitle = extTitle.trim();
    if (!finalTitle) {
      try {
        const u = new URL(cleanUrl);
        const slug = u.pathname
          .split('/')
          .filter((seg) => seg && !/^r-r\d+$/i.test(seg) && seg !== 'recept' && seg !== 'allerhande')
          .pop();
        finalTitle = slug
          ? slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim()
          : `Extern recept (${getHostnameLabel(cleanUrl)})`;
      } catch {
        finalTitle = 'Extern website-recept';
      }
    }

    const host = getHostnameLabel(cleanUrl);
    const parsedIngredientLines = extIngredientsText
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean)
      .map((line) => ({ name: line, amount: 1, unit: `portie (1/${extServings})` }));

    const externalRecipe = normalizeRecipeRecord({
      id: `ext-${Date.now()}`,
      title: finalTitle,
      category: extCategory,
      prepTime: host,
      shiftTag: `Extern (${host})`,
      kcal: Number(extKcal) || 600,
      protein: Number(extProtein) || 25,
      carbs: Number(extCarbs) || 60,
      fat: Number(extFat) || 22,
      ingredients: parsedIngredientLines,
      steps: [`Dit is een extern recept (macro's berekend per 1 portie op basis van ${extServings} personen). Bekijk de bereiding op ${host}.`],
      pregnancyTip:
        'Let bij externe recepten op Sabine’s regels: vlees/vis/ei volledig verhitten en alleen jonge kaas, feta of mozzarella gebruiken.',
      isCustom: true,
      externalUrl: cleanUrl
    });

    onSaveAiRecipe(externalRecipe);
    setExtTitle('');
    setExtUrl('');
    setExtIngredientsText('');
    setExtServings(4);
    setShowExternalForm(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-stone-900">Kookboek ({recipes.length})</h2>
          <p className="text-xs text-stone-500">Eigen recepten & externe website-verwijzingen</p>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setShowExternalForm((v) => !v)}
            className="px-2.5 py-2 rounded-xl bg-sky-50 border border-sky-200 hover:bg-sky-100 text-sky-900 text-xs font-semibold flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5 text-sky-700" /> + Extern
          </button>
          <button
            onClick={onOpenMealBuilder}
            className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Samenstellen
          </button>
        </div>
      </div>

      {/* Formulier voor nieuw extern website-recept */}
      {showExternalForm && (
        <form
          onSubmit={handleSaveExternalRecipe}
          className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 shadow-sm space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-sky-950 flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5 text-sky-700" /> Extern website-recept toevoegen
            </span>
            <button type="button" onClick={() => setShowExternalForm(false)}>
              <X className="w-4 h-4 text-stone-400" />
            </button>
          </div>
          <input
            type="text"
            value={extTitle}
            onChange={(e) => setExtTitle(e.target.value)}
            placeholder="Naam van het recept (bijv. Risotto Arrabbiata)"
            className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={extUrl}
              onChange={(e) => setExtUrl(e.target.value)}
              placeholder="Website link (https://...)"
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs"
              required
            />
            <select
              value={extCategory}
              onChange={(e) => setExtCategory(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-stone-200 bg-white text-xs font-medium"
            >
              {CATEGORY_ORDER.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Ingrediënten plakken & aantal personen kiezen voor automatische macroberekening per 1 portie */}
          <div className="p-2.5 rounded-xl bg-white border border-sky-200/80 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-bold text-sky-950">
                Plak ingrediënten (berekent direct per 1 portie)
              </label>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-stone-600 font-medium">Recept voor:</span>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={extServings}
                  onChange={(e) => handleExternalServingsChange(e.target.value)}
                  className="w-12 px-1.5 py-0.5 rounded-lg border border-stone-300 text-center font-bold text-stone-900"
                />
                <span className="text-stone-600 font-medium">pers.</span>
              </div>
            </div>
            <textarea
              rows={4}
              value={extIngredientsText}
              onChange={(e) => handleExternalIngredientsChange(e.target.value)}
              placeholder={"Plak hier de ingrediëntenlijst van de website, bijv.:\n300 g risottorijst\n400 g tomatenblokjes\n125 g mozzarella\n2 el olijfolie"}
              className="w-full px-2.5 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-bold text-sky-950">
              Berekende waarden per 1 portie (aanpasbaar):
            </div>
            <div className="grid grid-cols-4 gap-2 text-[11px]">
              <div>
                <label className="text-stone-600 font-semibold">Kcal / portie</label>
                <input
                  type="number"
                  value={extKcal}
                  onChange={(e) => setExtKcal(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-stone-200 bg-white font-bold"
                />
              </div>
              <div>
                <label className="text-stone-600 font-semibold">Eiwit (g)</label>
                <input
                  type="number"
                  value={extProtein}
                  onChange={(e) => setExtProtein(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-stone-200 bg-white"
                />
              </div>
              <div>
                <label className="text-stone-600 font-semibold">Koolh (g)</label>
                <input
                  type="number"
                  value={extCarbs}
                  onChange={(e) => setExtCarbs(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-stone-200 bg-white"
                />
              </div>
              <div>
                <label className="text-stone-600 font-semibold">Vet (g)</label>
                <input
                  type="number"
                  value={extFat}
                  onChange={(e) => setExtFat(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-stone-200 bg-white"
                />
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold"
          >
            Extern recept opslaan in Kookboek (per 1 portie)
          </button>
        </form>
      )}

      <div className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Zoek op gerecht, website of ingrediënt..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-stone-200 text-xs"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {['Alles', 'Extern', ...CATEGORY_ORDER, 'Avondeten Magnetron'].map((c) => (
          <button
            key={c}
            onClick={() => setCatFilter(c)}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
              catFilter === c
                ? c === 'Extern'
                  ? 'bg-sky-700 text-white'
                  : 'bg-stone-900 text-white'
                : c === 'Extern'
                ? 'bg-sky-50 border border-sky-200 text-sky-800'
                : 'bg-white border border-stone-200 text-stone-600'
            }`}
          >
            {c === 'Avondeten Magnetron' ? 'Avondeten (Magnetron/Mee)' : c === 'Extern' ? 'Externe recepten' : c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.slice(0, 60).map((r) => {
          const isExternal = Boolean(r.externalUrl);
          return (
            <div
              key={r.id}
              className={`rounded-2xl p-3.5 border shadow-sm flex items-center justify-between gap-3 ${
                isExternal
                  ? 'bg-sky-50/40 border-sky-200'
                  : 'bg-white border-stone-200'
              }`}
            >
              <div onClick={() => onSelectRecipe(r)} className="min-w-0 flex-1 cursor-pointer">
                <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                    {r.category}
                  </span>
                  {isExternal ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                      <ExternalLink className="w-2.5 h-2.5" /> Extern • {getHostnameLabel(r.externalUrl)}
                    </span>
                  ) : (
                    r.isCustom && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Eigen
                      </span>
                    )
                  )}
                </div>
                <h3 className="text-sm font-bold text-stone-900 truncate flex items-center gap-1.5">
                  <span>{r.title}</span>
                </h3>
                <p className="text-[11px] text-stone-500">
                  {r.kcal} kcal • {r.protein}g E • {r.carbs}g K • {r.fat}g V
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isExternal && (
                  <a
                    href={r.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-800"
                    title={`Open op ${getHostnameLabel(r.externalUrl)}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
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
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// ROOSTER MAALTIJD WISSEL MODAL
// ============================================================================
function RosterMealSwapModal({ target, recipes, onClose, onSelect }) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('matching');

  const candidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes
      .filter((r) => {
        if (filterMode === 'matching') {
          if (target.slot === 'ontbijt' && r.category !== 'Ontbijt') return false;
          if (target.slot === 'snack' && r.category !== 'Tussendoortje') return false;
          if (target.slot === 'lunch') {
            if (target.shift === 'dag' && r.category !== 'Lunch To-Go') return false;
            if (target.shift === 'vrij' && r.category !== 'Lunch Thuis') return false;
            if (target.shift === 'avond' && r.category !== 'Avondeten' && r.category !== 'Lunch Thuis') return false;
          }
          if (target.slot === 'avond') {
            if (target.shift === 'avond') {
              return (r.category === 'Avondeten' || r.category === 'Lunch To-Go') && isMicrowaveOrPortableDinner(r);
            }
            return r.category === 'Avondeten';
          }
        }
        if (!q) return true;
        return (r.title || '').toLowerCase().includes(q);
      })
      .slice(0, 45);
  }, [recipes, target, search, filterMode]);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-emerald-700">{target.dayLabel}</span>
            <h3 className="text-sm font-extrabold text-stone-900">Kies maaltijd voor {target.slotLabel}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-stone-100">
            <X className="w-5 h-5 text-stone-500" />
          </button>
        </div>

        <div className="p-3 border-b border-stone-100 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Zoek ander recept..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-xs"
            />
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setFilterMode('matching')}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                filterMode === 'matching' ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-600'
              }`}
            >
              Passend bij dienst
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                filterMode === 'all' ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-600'
              }`}
            >
              Alle recepten ({recipes.length})
            </button>
          </div>
        </div>

        <div className="p-3 overflow-y-auto space-y-1.5 flex-1">
          {candidates.map((r) => (
            <button
              key={r.id}
              onClick={() => onSelect(r.id)}
              className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                r.id === target.currentMealId
                  ? 'border-emerald-600 bg-emerald-50'
                  : 'border-stone-200 hover:bg-stone-50'
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-900 truncate">{r.title}</div>
                <div className="text-[11px] text-stone-500">
                  {r.category} • {r.protein}g E • {r.carbs}g K • {r.fat}g V
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-800 shrink-0">{r.kcal} kcal</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// RECEPT DETAIL & EDITOR MODALS
// ============================================================================
function RecipeDetailModal({ recipe, onClose, onLog, onEdit, onDelete }) {
  const [portion, setPortion] = useState(1);
  const isExternal = Boolean(recipe.externalUrl);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="p-4 border-b border-stone-200 flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">
                {recipe.category} {!isExternal && `• ${recipe.prepTime}`}
              </span>
              {isExternal && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                  <ExternalLink className="w-3 h-3" /> Extern recept ({getHostnameLabel(recipe.externalUrl)})
                </span>
              )}
            </div>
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

          {isExternal ? (
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
              <div className="space-y-1">
                <h4 className="font-extrabold text-sky-950 text-sm flex items-center gap-1.5">
                  <ExternalLink className="w-4 h-4 text-sky-700" /> Recept op externe website
                </h4>
                <p className="text-sky-900 leading-relaxed">
                  Dit gerecht staat niet in de lokale receptendatabase, maar verwijst direct door naar de originele website.
                </p>
              </div>
              <a
                href={recipe.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition"
              >
                <span>Open recept op {getHostnameLabel(recipe.externalUrl)}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <>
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
            </>
          )}

          {recipe.pregnancyTip && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex gap-2">
              <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              <span>{recipe.pregnancyTip}</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-stone-200 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1">
            <button onClick={onEdit} className="p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700">
              <Edit3 className="w-4 h-4" />
            </button>
            <button onClick={onDelete} className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-1">
            {[0.25, 0.5, 1, 1.5].map((p) => (
              <button
                key={p}
                onClick={() => setPortion(p)}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold ${
                  portion === p ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                {p}x
              </button>
            ))}
            <input
              type="number"
              step="0.05"
              min="0.05"
              value={portion}
              onChange={(e) => setPortion(parseFloat(e.target.value) || 0.25)}
              className="w-14 px-2 py-1.5 rounded-xl border border-stone-200 text-xs font-bold text-center"
            />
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
// TRAINING TAB (MET EENHEDEN, BAND-COMBINATIES, NIEUWE OEFENING & VISUALISATIE)
// ============================================================================
function ExerciseFormVisual({ type = 'squat' }) {
  return (
    <svg viewBox="0 0 180 74" className="w-36 h-16 bg-white rounded-xl border border-stone-200 shrink-0">
      <line x1="12" y1="64" x2="168" y2="64" stroke="#d6d3d1" strokeWidth="2" />
      {type === 'plank' && (
        <g stroke="#047857" strokeWidth="3" fill="none" strokeLinecap="round">
          <circle cx="42" cy="38" r="5" fill="#10b981" />
          <line x1="47" y1="42" x2="105" y2="48" />
          <line x1="105" y1="48" x2="152" y2="62" />
          <polyline points="56,43 52,62 66,62" />
        </g>
      )}
      {type === 'thrust' && (
        <g stroke="#047857" strokeWidth="3" fill="none" strokeLinecap="round">
          <rect x="20" y="42" width="38" height="22" rx="3" fill="#e7e5e4" stroke="none" />
          <circle cx="52" cy="30" r="5" fill="#10b981" />
          <line x1="57" y1="36" x2="105" y2="36" />
          <polyline points="105,36 132,36 136,62" />
          <circle cx="102" cy="29" r="4" fill="#44403c" stroke="none" />
        </g>
      )}
      {type === 'pull' && (
        <g stroke="#047857" strokeWidth="3" fill="none" strokeLinecap="round">
          <line x1="50" y1="10" x2="130" y2="10" stroke="#78716c" strokeWidth="4" />
          <circle cx="90" cy="24" r="5" fill="#10b981" />
          <polyline points="72,10 78,24 90,30 102,24 108,10" />
          <line x1="90" y1="30" x2="90" y2="56" />
        </g>
      )}
      {type === 'press' && (
        <g stroke="#047857" strokeWidth="3" fill="none" strokeLinecap="round">
          <rect x="45" y="48" width="90" height="10" rx="3" fill="#e7e5e4" stroke="none" />
          <circle cx="62" cy="40" r="5" fill="#10b981" />
          <line x1="68" y1="43" x2="115" y2="43" />
          <line x1="85" y1="43" x2="85" y2="18" />
          <rect x="77" y="14" width="16" height="5" rx="2" fill="#44403c" stroke="none" />
        </g>
      )}
      {(type === 'squat' || type === 'hinge' || type === 'row') && (
        <g stroke="#047857" strokeWidth="3" fill="none" strokeLinecap="round">
          <circle cx="76" cy="18" r="5" fill="#10b981" />
          <line x1="76" y1="24" x2="64" y2="44" />
          <polyline points="64,44 92,46 88,63" />
          <line x1="74" y1="30" x2="92" y2="34" />
          <rect x="88" y="30" width="10" height="8" rx="2" fill="#44403c" stroke="none" />
        </g>
      )}
    </svg>
  );
}

function TrainingTab({ workouts, setWorkouts, showToast }) {
  const safeWorkouts = workouts && typeof workouts === 'object' ? workouts : { nextType: 'A', templates: DEFAULT_WORKOUT_TEMPLATES, history: [] };
  const activeType = safeWorkouts.nextType === 'B' ? 'B' : 'A';
  const templates = safeWorkouts.templates || DEFAULT_WORKOUT_TEMPLATES;
  const exercises = Array.isArray(templates[activeType]) ? templates[activeType] : DEFAULT_WORKOUT_TEMPLATES[activeType];
  const history = Array.isArray(safeWorkouts.history) ? safeWorkouts.history : [];

  const [swapIndex, setSwapIndex] = useState(null);
  const [customExName, setCustomExName] = useState('');
  const [customExUnit, setCustomExUnit] = useState('reps');
  const [openGuideIndex, setOpenGuideIndex] = useState(null);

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
        visualType: libItem.visualType || 'squat',
        formTip: libItem.formTip || 'Voer de beweging rustig en gecontroleerd uit.',
        sets: Array.from({ length: libItem.targetSets || 3 }, () => ({
          weight: String(libItem.defaultWeight ?? '0'),
          reps: Number(libItem.targetReps) || 10,
          unit: libItem.unit || 'reps',
          done: false
        }))
      };
    });
    setWorkouts({
      ...safeWorkouts,
      templates: { ...templates, [activeType]: updatedExercises }
    });
    setSwapIndex(null);
    setCustomExName('');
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
        {exercises.map((ex, exIdx) => {
          const matchedLib = EXERCISE_LIBRARY.find((l) => l.name === ex.name);
          const formTip = ex.formTip || matchedLib?.formTip || 'Houd je core aangespannen en voer de beweging gecontroleerd uit.';
          const visualType = ex.visualType || matchedLib?.visualType || 'squat';

          return (
            <div key={ex.id || exIdx} className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold text-stone-900">{ex.name}</h3>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setOpenGuideIndex(openGuideIndex === exIdx ? null : exIdx)}
                    className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 flex items-center gap-0.5"
                  >
                    <Info className="w-3.5 h-3.5 text-emerald-700" /> Uitleg
                  </button>
                  <button
                    onClick={() => setSwapIndex(swapIndex === exIdx ? null : exIdx)}
                    className="text-[11px] font-semibold text-emerald-700 hover:underline"
                  >
                    Wissel
                  </button>
                </div>
              </div>

              {/* Uitklapbare visualisatie & animatielink */}
              {openGuideIndex === exIdx && (
                <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex items-center gap-3">
                  <ExerciseFormVisual type={visualType} />
                  <div className="space-y-1.5 text-[11px]">
                    <p className="text-stone-700 leading-snug">{formTip}</p>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.name} correct form short`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald-800 hover:underline"
                    >
                      Bekijk korte animatie / video <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Wissel oefening + Nieuwe oefening toevoegen */}
              {swapIndex === exIdx && (
                <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="space-y-1.5 pb-2 border-b border-stone-200">
                    <p className="text-[11px] font-bold text-stone-700">Eigen nieuwe oefening toevoegen:</p>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={customExName}
                        onChange={(e) => setCustomExName(e.target.value)}
                        placeholder="Naam nieuwe oefening..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
                      />
                      <select
                        value={customExUnit}
                        onChange={(e) => setCustomExUnit(e.target.value)}
                        className="px-2 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold"
                      >
                        <option value="reps">reps</option>
                        <option value="sec">sec</option>
                        <option value="per been">per been</option>
                      </select>
                      <button
                        onClick={() => {
                          if (!customExName.trim()) return;
                          swapExercise(exIdx, {
                            name: customExName.trim(),
                            targetSets: 3,
                            targetReps: customExUnit === 'sec' ? 30 : 10,
                            unit: customExUnit,
                            defaultWeight: '0'
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold"
                      >
                        Voeg toe
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] font-bold text-stone-600">Of kies uit jouw uitrusting:</p>
                  {EXERCISE_LIBRARY.map((lib) => (
                    <button
                      key={lib.id}
                      onClick={() => swapExercise(exIdx, lib)}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 text-xs flex justify-between"
                    >
                      <span className="font-semibold text-stone-800">{lib.name}</span>
                      <span className="text-stone-500">
                        {lib.targetReps} {lib.unit}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                {ex.sets.map((s, setIdx) => (
                  <div key={setIdx} className="flex items-center justify-between gap-1.5 bg-stone-50 p-2 rounded-xl text-xs">
                    <span className="font-bold text-stone-500 w-9 shrink-0">Set {setIdx + 1}</span>
                    <div className="flex items-center gap-1 flex-wrap">
                      <select
                        value={String(s.weight)}
                        onChange={(e) => updateSet(exIdx, setIdx, 'weight', e.target.value)}
                        className="px-1.5 py-1 rounded-lg border border-stone-200 bg-white font-semibold text-[11px] max-w-[132px]"
                      >
                        {WEIGHT_AND_BAND_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={s.reps}
                        onChange={(e) => updateSet(exIdx, setIdx, 'reps', Number(e.target.value))}
                        className="w-12 px-1.5 py-1 rounded-lg border border-stone-200 bg-white text-center font-semibold"
                      />
                      <select
                        value={s.unit || 'reps'}
                        onChange={(e) => updateSet(exIdx, setIdx, 'unit', e.target.value)}
                        className="px-1.5 py-1 rounded-lg border border-stone-200 bg-white text-[11px] text-stone-700 font-medium"
                      >
                        <option value="reps">reps</option>
                        <option value="sec">sec</option>
                        <option value="per been">per been</option>
                        <option value="per arm">per arm</option>
                      </select>
                    </div>
                    <button
                      onClick={() => updateSet(exIdx, setIdx, 'done', !s.done)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition ${
                        s.done ? 'bg-emerald-600 text-white' : 'bg-white border border-stone-300 text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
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

// ============================================================================
// CHEF AI RECEPTEN-ASSISTENT (VOLLEDIGE CHATBOT)
// ============================================================================
const FORBIDDEN_SWAPS = [
  {
    trigger: ['brie', 'camembert', 'geitenkaas', 'blauwschimmel', 'roquefort', 'gorgonzola'],
    warning: 'Zachte/rauwmelkse kazen zoals brie of geitenkaas laten we weg.',
    replacement: 'gesmolten jonge kaas, gepasteuriseerde feta of mozzarella'
  },
  {
    trigger: ['gerookte zalm', 'rauwe vis', 'sushi', 'tonijnsteak', 'haring', 'makreel'],
    warning: 'Gerookte of rauwe vis vermijden we tijdens de zwangerschap.',
    replacement: 'goed doorbakken zalmfilet of tonijn uit blik'
  },
  {
    trigger: ['filet americain', 'carpaccio', 'serranoham', 'parmaham', 'salami', 'chorizo', 'ossenworst'],
    warning: 'Rauwe vleeswaren laten we weg.',
    replacement: 'goed doorbakken kipfilet, rundergehakt of goed verhitte achterham'
  },
  {
    trigger: ['tauge', 'taugé'],
    warning: 'Rauwe taugé kan schadelijke bacteriën bevatten.',
    replacement: 'roerbakgroenten of paksoi (goed verhit)'
  }
];

const QUICK_ITEM_ESTIMATES = [
  { keys: ['volkoren brood', 'volkorenbrood', 'snee brood', 'sneetje brood', 'brood'], name: 'Volkorenbrood', unit: 'sneetjes', gramsPerUnit: 35, per100: { kcal: 238, protein: 9.8, carbs: 42.5, fat: 2.1 } },
  { keys: ['orinoko', 'chocoladepasta', 'chocopasta', 'hazelnootpasta', 'pasta beleg'], name: 'Orinoko / Chocoladepasta', unit: 'porties (15g)', gramsPerUnit: 15, per100: { kcal: 540, protein: 6.0, carbs: 57.0, fat: 31.0 } },
  { keys: ['roomboter', 'halvarine', 'margarine', 'boter'], name: 'Roomboter / Boter', unit: 'porties (10g)', gramsPerUnit: 10, per100: { kcal: 717, protein: 0.8, carbs: 0.5, fat: 81.0 } },
  { keys: ['pindakaas'], name: 'Pindakaas (100%)', unit: 'porties (15g)', gramsPerUnit: 15, per100: { kcal: 625, protein: 26.5, carbs: 12.0, fat: 51.0 } },
  { keys: ['jonge kaas', 'kaas'], name: 'Jonge kaas 48+', unit: 'plakken (25g)', gramsPerUnit: 25, per100: { kcal: 365, protein: 24.5, carbs: 0.0, fat: 29.8 } },
  { keys: ['kipfilet', 'kip'], name: 'Kipfilet (goed doorbakken)', unit: 'porties (100g)', gramsPerUnit: 100, per100: { kcal: 152, protein: 30.5, carbs: 0.5, fat: 3.1 } },
  { keys: ['ei', 'eieren'], name: 'Kippenei (volledig gestold)', unit: 'stuks', gramsPerUnit: 55, per100: { kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.9 } },
  { keys: ['banaan', 'bananen'], name: 'Banaan', unit: 'stuks', gramsPerUnit: 120, per100: { kcal: 89, protein: 1.1, carbs: 20.5, fat: 0.3 } },
  { keys: ['rijstwafel', 'rijstwafels'], name: 'Meergranen rijstwafel', unit: 'stuks', gramsPerUnit: 8, per100: { kcal: 382, protein: 8.4, carbs: 78.0, fat: 3.2 } },
  { keys: ['kwark'], name: 'Volle kwark', unit: 'bakjes (200g)', gramsPerUnit: 200, per100: { kcal: 96, protein: 8.8, carbs: 3.6, fat: 4.8 } },
  { keys: ['melk'], name: 'Volle melk', unit: 'glazen (250ml)', gramsPerUnit: 250, per100: { kcal: 62, protein: 3.3, carbs: 4.7, fat: 3.5 } },
  { keys: ['avocado'], name: 'Avocado', unit: 'stuks', gramsPerUnit: 140, per100: { kcal: 160, protein: 2.0, carbs: 1.8, fat: 14.7 } },
  { keys: ['wrap', 'wraps'], name: 'Volkoren wrap', unit: 'stuks', gramsPerUnit: 62, per100: { kcal: 298, protein: 8.8, carbs: 48.5, fat: 6.8 } },
  { keys: ['rijst'], name: 'Rijst (ongekookt)', unit: 'porties (80g)', gramsPerUnit: 80, per100: { kcal: 352, protein: 7.5, carbs: 77.5, fat: 0.8 } },
  { keys: ['soba', 'noodles', 'pasta'], name: 'Pasta / Noodles (ongekookt)', unit: 'porties (80g)', gramsPerUnit: 80, per100: { kcal: 348, protein: 12.5, carbs: 66.0, fat: 2.5 } }
];

function parseExplicitMultipliedItems(userInput, products = []) {
  // Herkent patronen zoals "3x volkoren brood met 3x orinoko pasta en 3x boter"
  const parts = userInput
    .split(/\s*(?:,|\+|&|\ben\b|\bmet\b)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);

  const parsedItems = [];

  for (const part of parts) {
    const match = part.match(/^(\d+(?:[.,]\d+)?)\s*(?:x|×|stuks?|sneetjes?|sneden?|plakken?|porties?|glazen?|bakjes?|el|eetlepels?)?\s+(.+)$/i);
    const hasMultiplier = /(\d+(?:[.,]\d+)?)\s*(?:x|×)/i.test(userInput);
    if (!match && !hasMultiplier) continue;

    const count = match ? parseFloat(match[1].replace(',', '.')) : 1;
    const rawName = (match ? match[2] : part).trim();
    const lowerName = rawName.toLowerCase();
    if (!lowerName || lowerName.length < 2) continue;

    // 1. Zoek eerst in specifieke portie-tabel (brood, boter, orinoko/chocopasta, etc.)
    const knownEst = QUICK_ITEM_ESTIMATES.find((est) =>
      est.keys.some((k) => lowerName.includes(k) || k.includes(lowerName))
    );

    if (knownEst) {
      const totalGrams = count * knownEst.gramsPerUnit;
      const macros = calcMacrosForAmount(knownEst.per100, totalGrams);
      const displayName = lowerName.includes('orinoko')
        ? 'Orinoko chocoladepasta'
        : knownEst.name;
      parsedItems.push({
        name: `${displayName} (${Math.round(totalGrams)}g)`,
        amount: count,
        unit: knownEst.unit,
        ...macros
      });
      continue;
    }

    // 2. Zoek in de lokale productcatalogus
    const prodMatch = products.find(
      (p) =>
        p.name.toLowerCase().includes(lowerName) ||
        lowerName.includes(p.name.toLowerCase().split(' ')[0])
    );

    if (prodMatch) {
      const unitGrams = prodMatch.servings?.[0]?.grams || 100;
      const totalGrams = count * unitGrams;
      const macros = calcMacrosForAmount(prodMatch.per100, totalGrams);
      parsedItems.push({
        name: `${prodMatch.name} (${Math.round(totalGrams)}${prodMatch.defaultUnit || 'g'})`,
        amount: count,
        unit: 'porties',
        ...macros
      });
      continue;
    }

    // 3. Fallback voor onbekend product met aantal (bijv. 3x iets)
    const fallbackGrams = count * 20;
    parsedItems.push({
      name: `${rawName.charAt(0).toUpperCase() + rawName.slice(1)} (ca. ${Math.round(fallbackGrams)}g)`,
      amount: count,
      unit: 'stuks/porties',
      kcal: Math.round(count * 65),
      protein: Math.round(count * 2 * 10) / 10,
      carbs: Math.round(count * 8 * 10) / 10,
      fat: Math.round(count * 3 * 10) / 10
    });
  }

  return parsedItems.length >= 2 || (parsedItems.length === 1 && /(\d+(?:[.,]\d+)?)\s*(?:x|×)/i.test(userInput))
    ? parsedItems
    : [];
}

function generateLocalRecipeFromIngredients(userInput, existingRecipes, products = []) {
  const lower = userInput.toLowerCase();

  const safetyAlerts = FORBIDDEN_SWAPS.filter((item) =>
    item.trigger.some((word) => lower.includes(word))
  );

  // Check eerst of de gebruiker expliciete aantallen/producten opgeeft (zoals "3x volkoren brood met 3x orinoko pasta en 3x boter")
  const explicitItems = parseExplicitMultipliedItems(userInput, products);
  if (explicitItems.length > 0) {
    const totals = explicitItems.reduce(
      (acc, it) => ({
        kcal: acc.kcal + it.kcal,
        protein: Math.round((acc.protein + it.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + it.carbs) * 10) / 10,
        fat: Math.round((acc.fat + it.fat) * 10) / 10
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const shortTitle = explicitItems
      .map((it) => `${it.amount}x ${it.name.replace(/\s*\(.*?\)\s*/g, '')}`)
      .join(' + ');

    const isBreadMeal = lower.includes('brood') || lower.includes('boterham') || lower.includes('cracker');

    return {
      safetyAlerts,
      matchedRecipes: [],
      generatedRecipe: {
        id: `ai-custom-${Date.now()}`,
        title: shortTitle,
        category: isBreadMeal ? 'Lunch Thuis' : 'Tussendoortje',
        prepTime: '5 min',
        shiftTag: 'Snel klaar',
        kcal: totals.kcal,
        protein: totals.protein,
        carbs: totals.carbs,
        fat: totals.fat,
        ingredients: explicitItems.map((it) => ({
          name: it.name,
          amount: it.amount,
          unit: it.unit
        })),
        steps: [
          `Pak alle opgegeven ingrediënten erbij (${shortTitle}).`,
          isBreadMeal
            ? 'Besmeer het brood met boter en het beleg en serveer direct.'
            : 'Combineer de ingrediënten op een bord of in een schaaltje en geniet ervan.'
        ],
        pregnancyTip: '100% zwanger-proof en direct klaar om te loggen voor vandaag!'
      }
    };
  }

  const tokens = lower
    .replace(/[^a-zà-ÿ0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !['ik', 'heb', 'wat', 'kan', 'hiervan', 'maken', 'met', 'en', 'een', 'voor', 'nog', 'in', 'huis'].includes(w));

  const matchedRecipes = existingRecipes
    .map((recipe) => {
      const ingText = (recipe.ingredients || []).map((i) => (i.name || '').toLowerCase()).join(' ');
      const titleText = (recipe.title || '').toLowerCase();
      const hits = tokens.filter((t) => ingText.includes(t) || titleText.includes(t));
      return { recipe, hits: [...new Set(hits)] };
    })
    .filter((m) => m.hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length)
    .slice(0, 2);

  const proteins = [
    { key: 'kip', name: 'Kipfilet (goed doorbakken)', amount: 120, unit: 'g', kcal: 135, p: 28, c: 0, f: 2 },
    { key: 'ei', name: 'Eieren (volledig gestold/hardgekookt)', amount: 2, unit: 'stuks', kcal: 155, p: 13, c: 1, f: 11 },
    { key: 'gehakt', name: 'Rundergehakt (rul en gaar gebakken)', amount: 115, unit: 'g', kcal: 250, p: 22, c: 0, f: 18 },
    { key: 'tonijn', name: 'Tonijn uit blik (uitgelekt)', amount: 85, unit: 'g', kcal: 95, p: 21, c: 0, f: 1 },
    { key: 'zalm', name: 'Zalmfilet (goed doorbakken)', amount: 120, unit: 'g', kcal: 245, p: 24, c: 0, f: 16 },
    { key: 'kwark', name: 'Volle kwark', amount: 250, unit: 'g', kcal: 240, p: 22, c: 9, f: 12 },
    { key: 'feta', name: 'Gepasteuriseerde feta', amount: 50, unit: 'g', kcal: 135, p: 7, c: 1, f: 11 },
    { key: 'mozzarella', name: 'Mozzarella', amount: 60, unit: 'g', kcal: 150, p: 11, c: 1, f: 11 }
  ];

  const carbs = [
    { key: 'rijst', name: 'Rijst (ongekookt)', amount: 80, unit: 'g', kcal: 280, p: 6, c: 62, f: 1 },
    { key: 'pasta', name: 'Volkoren pasta (ongekookt)', amount: 80, unit: 'g', kcal: 280, p: 10, c: 54, f: 2 },
    { key: 'noodle', name: 'Soba of udon noodles', amount: 80, unit: 'g', kcal: 285, p: 10, c: 58, f: 1 },
    { key: 'soba', name: 'Soba noodles', amount: 80, unit: 'g', kcal: 285, p: 10, c: 58, f: 1 },
    { key: 'wrap', name: 'Grote volkoren wrap', amount: 1, unit: 'stuk', kcal: 210, p: 6, c: 34, f: 5 },
    { key: 'brood', name: 'Meergranenbrood', amount: 3, unit: 'sneetjes', kcal: 255, p: 10, c: 44, f: 3 },
    { key: 'haver', name: 'Havermout', amount: 60, unit: 'g', kcal: 225, p: 8, c: 38, f: 4 },
    { key: 'aardappel', name: 'Zoete aardappel', amount: 220, unit: 'g', kcal: 190, p: 4, c: 42, f: 0 },
    { key: 'couscous', name: 'Volkoren couscous', amount: 75, unit: 'g', kcal: 265, p: 9, c: 54, f: 1 }
  ];

  const boosters = [
    { key: 'avocado', name: 'Avocado', amount: 0.5, unit: 'stuk', kcal: 160, p: 2, c: 2, f: 15 },
    { key: 'pindakaas', name: 'Pindakaas (100%)', amount: 25, unit: 'g', kcal: 155, p: 6, c: 4, f: 13 },
    { key: 'pesto', name: 'Groene pesto', amount: 20, unit: 'g', kcal: 95, p: 1, c: 2, f: 9 },
    { key: 'kokos', name: 'Volle kokosmelk', amount: 80, unit: 'ml', kcal: 150, p: 1, c: 3, f: 15 },
    { key: 'noten', name: 'Ongezouten noten (walnoot/cashew)', amount: 20, unit: 'g', kcal: 130, p: 4, c: 3, f: 11 },
    { key: 'banaan', name: 'Banaan', amount: 1, unit: 'stuk', kcal: 105, p: 1, c: 24, f: 0 },
    { key: 'kaas', name: 'Geraspte jonge kaas (goed gesmolten)', amount: 30, unit: 'g', kcal: 110, p: 7, c: 0, f: 9 }
  ];

  const pickedProtein = proteins.find((p) => lower.includes(p.key)) || proteins[0];
  const pickedCarb = carbs.find((c) => lower.includes(c.key)) || (lower.includes('kwark') || lower.includes('banaan') ? carbs[6] : carbs[0]);
  const pickedBooster = boosters.find((b) => lower.includes(b.key)) || {
    key: 'olijfolie',
    name: 'Extra vierge olijfolie & groenten naar keuze',
    amount: 15,
    unit: 'ml',
    kcal: 135,
    p: 0,
    c: 2,
    f: 14
  };

  const totalKcal = pickedProtein.kcal + pickedCarb.kcal + pickedBooster.kcal;
  const totalProtein = pickedProtein.p + pickedCarb.p + pickedBooster.p;
  const totalCarbs = pickedProtein.c + pickedCarb.c + pickedBooster.c;
  const totalFat = pickedProtein.f + pickedCarb.f + pickedBooster.f;

  const isBreakfastOrSnack = lower.includes('kwark') || lower.includes('haver') || lower.includes('banaan');

  const generatedRecipe = {
    id: `ai-gen-${Date.now()}`,
    title: isBreakfastOrSnack
      ? `Weight-Gain Bowl met ${pickedProtein.name.split(' ')[0]} & ${pickedBooster.name.split(' ')[0]}`
      : `${pickedCarb.name.split(' ')[0]} Schotel met ${pickedProtein.name.split(' ')[0]} & ${pickedBooster.name.split(' ')[0]}`,
    category: isBreakfastOrSnack ? 'Ontbijt' : 'Avondeten',
    prepTime: '15 min',
    shiftTag: 'Snel klaar',
    kcal: totalKcal,
    protein: totalProtein,
    carbs: totalCarbs,
    fat: totalFat,
    ingredients: [
      { name: pickedCarb.name, amount: pickedCarb.amount, unit: pickedCarb.unit },
      { name: pickedProtein.name, amount: pickedProtein.amount, unit: pickedProtein.unit },
      { name: pickedBooster.name, amount: pickedBooster.amount, unit: pickedBooster.unit }
    ],
    steps: isBreakfastOrSnack
      ? [
          `Doe de ${pickedCarb.name.toLowerCase()} en ${pickedProtein.name.toLowerCase()} in een kom (verwarm eventueel kort met een scheutje volle melk).`,
          `Voeg ${pickedBooster.name.toLowerCase()} toe als calorierijke topping en roer goed door.`
        ]
      : [
          `Bereid de ${pickedCarb.name.toLowerCase()} volgens de verpakking.`,
          `Bak of verhit de ${pickedProtein.name.toLowerCase()} door en door gaar in een koekenpan.`,
          `Meng alles samen en voeg ${pickedBooster.name.toLowerCase()} toe voor extra energie en smaak.`
        ],
    pregnancyTip:
      '100% zwanger-proof: verhit vlees/vis/ei volledig en gebruik alleen gesmolten jonge kaas, feta of mozzarella.'
  };

  return { safetyAlerts, matchedRecipes, generatedRecipe };
}

function RecipeChatbot({ recipes, products = [], onSaveRecipe, onLogMeal, onSelectRecipe }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Hoi Sabine! Vertel wat je gaat eten (bijv. "3x volkoren brood met 3x orinoko pasta en 3x boter") of welke ingrediënten je in huis hebt. Ik bereken direct de macro’s en maak er een recept van dat je meteen kunt loggen!'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [savedIds, setSavedIds] = useState({});
  const [loggedIds, setLoggedIds] = useState({});
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const quickPrompts = [
    '3x volkoren brood met 3x orinoko pasta en 3x boter',
    'Ik heb kip, rijst en kokosmelk',
    'Snelle lunch voor 30 min pauze',
    'Iets met eieren, brood en avocado'
  ];

  async function handleSend(customPrompt) {
    const query = (customPrompt ?? input).trim();
    if (!query || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setLoading(true);

    const hasExplicitCounts = /(\d+(?:[.,]\d+)?)\s*(?:x|×)/i.test(query);

    let apiKey = '';
    try {
      apiKey = import.meta?.env?.VITE_GEMINI_API_KEY || '';
    } catch {
      apiKey = '';
    }

    if (apiKey && !hasExplicitCounts) {
      try {
        const systemInstruction = `Je bent de persoonlijke voedingscoach van Sabine (doel: gezond aankomen naar 53 kg, ~2200 kcal/dag, ~95g eiwit).
STRIKTE REGELS:
- 100% ZWANGER-PROOF: geen rauwe vis/gerookte zalm, geen rauw vlees, geen rauwe/zachte eieren (alleen hardgekookt of goed gestold), geen rauwe taugé.
- KAASREGEL: uitsluitend gesmolten jonge kaas, gepasteuriseerde feta en mozzarella zijn toegestaan. Geen brie, geitenkaas of blauwe kaas.
- Houd het simpel, praktisch en binnen 15-20 minuten te bereiden.
Antwoord UITSLUITEND met geldig JSON in dit formaat:
{
  "reply": "Korte vriendelijke uitleg in het Nederlands",
  "recipe": {
    "title": "Naam gerecht",
    "category": "Ontbijt | Lunch To-Go | Lunch Thuis | Avondeten | Tussendoortje",
    "prepTime": "15 min",
    "shiftTag": "Koud mee | Magnetron | Snel klaar | Thuis",
    "kcal": 620,
    "protein": 35,
    "carbs": 60,
    "fat": 24,
    "ingredients": [{"name": "Ingrediënt", "amount": 100, "unit": "g"}],
    "steps": ["Stap 1", "Stap 2"],
    "pregnancyTip": "Korte zwanger-proof tip"
  }
}`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: 'user', parts: [{ text: query }] }],
              generationConfig: { responseMimeType: 'application/json' }
            })
          }
        );

        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        const parsed = JSON.parse(rawText);

        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text: parsed.reply,
            generatedRecipe: { ...parsed.recipe, id: `ai-${Date.now()}` }
          }
        ]);
        setLoading(false);
        return;
      } catch {
        // Valt bij fout netjes terug op de lokale receptgenerator
      }
    }

    const { safetyAlerts, matchedRecipes, generatedRecipe } = generateLocalRecipeFromIngredients(
      query,
      recipes,
      products
    );

    let replyText = '';
    if (matchedRecipes.length > 0) {
      replyText = `Ik heb ${matchedRecipes.length} passende recept(en) in je kookboek gevonden én hieronder direct een nieuw zwanger-proof recept samengeld op basis van je ingrediënten:`;
    } else {
      replyText = `Ik heb jouw combinatie direct omgerekend naar een nieuw recept met macro’s — je kunt hem meteen loggen of opslaan in je kookboek:`;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        role: 'bot',
        text: replyText,
        safetyAlerts,
        matchedRecipes,
        generatedRecipe
      }
    ]);
    setLoading(false);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-195px)] max-h-[680px] bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-emerald-800 text-white flex items-center gap-2.5">
        <ChefHat className="w-5 h-5 text-emerald-200" />
        <div>
          <h2 className="font-semibold text-sm">Sabine&apos;s Recepten-Assistent</h2>
          <p className="text-xs text-emerald-200">
            100% zwanger-proof • Alleen jonge kaas, feta &amp; mozzarella
          </p>
        </div>
      </div>

      {/* Chatberichten */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-emerald-700 text-white rounded-br-sm'
                  : 'bg-white border border-stone-200 text-stone-800 rounded-bl-sm shadow-xs'
              }`}
            >
              {msg.text}
            </div>

            {msg.safetyAlerts?.length > 0 && (
              <div className="mt-2 max-w-[92%] bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-1">
                {msg.safetyAlerts.map((alert, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Zwanger-proof aanpassing:</strong> {alert.warning} Ik heb gekozen voor{' '}
                      <strong>{alert.replacement}</strong>.
                    </span>
                  </div>
                ))}
              </div>
            )}

            {msg.matchedRecipes?.length > 0 && (
              <div className="mt-2 w-full max-w-[92%] space-y-2">
                <p className="text-xs font-medium text-stone-500 px-1">Al in jouw kookboek:</p>
                {msg.matchedRecipes.map(({ recipe, hits }) => (
                  <div
                    key={recipe.id}
                    className="bg-white border border-stone-200 rounded-xl p-3 flex items-center justify-between gap-2"
                  >
                    <div
                      onClick={() => onSelectRecipe && onSelectRecipe(recipe)}
                      className="cursor-pointer min-w-0 flex-1"
                    >
                      <p className="font-semibold text-sm text-stone-800 hover:text-emerald-700 transition">{recipe.title}</p>
                      <p className="text-xs text-stone-500">
                        {recipe.kcal} kcal • {recipe.protein}g E • Match: {hits.join(', ')}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        onLogMeal(recipe);
                        setLoggedIds((prev) => ({ ...prev, [recipe.id]: true }));
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-medium flex items-center gap-1 shrink-0"
                    >
                      {loggedIds[recipe.id] ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {loggedIds[recipe.id] ? 'Gelogd' : 'Log'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {msg.generatedRecipe && (
              <div className="mt-2 w-full max-w-[92%] bg-white border-2 border-emerald-200 rounded-xl p-3.5 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div
                    onClick={() => onSelectRecipe && onSelectRecipe(msg.generatedRecipe)}
                    className="cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 mb-1">
                      <Sparkles className="w-3 h-3" /> Nieuw Receptvoorstel
                    </span>
                    <h3 className="font-bold text-stone-900 text-sm hover:text-emerald-700">{msg.generatedRecipe.title}</h3>
                  </div>
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-1 rounded-lg">
                    {msg.generatedRecipe.kcal} kcal
                  </span>
                </div>

                <div className="flex gap-3 text-xs text-stone-600 bg-stone-50 px-2.5 py-1.5 rounded-lg">
                  <span><strong>{msg.generatedRecipe.protein}g</strong> eiwit</span>
                  <span><strong>{msg.generatedRecipe.carbs}g</strong> koolh.</span>
                  <span><strong>{msg.generatedRecipe.fat}g</strong> vet</span>
                  <span className="ml-auto text-stone-400">{msg.generatedRecipe.prepTime}</span>
                </div>

                <div className="text-xs text-stone-700">
                  <p className="font-semibold mb-1">Ingrediënten:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-stone-600">
                    {msg.generatedRecipe.ingredients.map((ing, i) => (
                      <li key={i}>
                        {ing.amount} {ing.unit} {ing.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-xs text-stone-700">
                  <p className="font-semibold mb-1">Bereiding:</p>
                  <ol className="list-decimal list-inside space-y-0.5 text-stone-600">
                    {msg.generatedRecipe.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => {
                      onSaveRecipe(msg.generatedRecipe);
                      setSavedIds((prev) => ({ ...prev, [msg.generatedRecipe.id]: true }));
                    }}
                    disabled={savedIds[msg.generatedRecipe.id]}
                    className="flex-1 py-2 px-3 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 disabled:bg-emerald-900/60 text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    {savedIds[msg.generatedRecipe.id] ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Opgeslagen in Kookboek
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5" /> Opslaan in Kookboek
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      onLogMeal(msg.generatedRecipe);
                      setLoggedIds((prev) => ({ ...prev, [msg.generatedRecipe.id]: true }));
                    }}
                    className="py-2 px-3 rounded-lg border border-emerald-700 text-emerald-800 hover:bg-emerald-50 text-xs font-medium flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {loggedIds[msg.generatedRecipe.id] ? 'Gelogd!' : 'Log vandaag'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="text-xs text-stone-500 animate-pulse">Recept samenstellen...</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Snelle voorbeeldvragen */}
      <div className="px-3 py-2 bg-white border-t border-stone-100 flex gap-1.5 overflow-x-auto">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            onClick={() => handleSend(qp)}
            className="text-xs px-2.5 py-1 rounded-full bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 text-stone-700 whitespace-nowrap transition"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Invoerbalk */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-2.5 bg-white border-t border-stone-200 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Bijv: Ik heb kip, pasta en pesto..."
          className="flex-1 text-sm px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600"
        />
        <button
          type="submit"
          className="p-2.5 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 transition"
          aria-label="Verstuur"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}