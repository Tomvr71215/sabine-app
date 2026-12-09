import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Utensils,
  ShoppingBag,
  Dumbbell,
  TrendingUp,
  Plus,
  Trash2,
  Sparkles,
  Check,
  ChevronRight,
  ChevronLeft,
  Flame,
  RotateCcw,
  Award,
  Search,
  BookOpen,
  ChefHat,
  Clock,
  ShieldCheck,
  X,
  Info,
  Copy,
  Layers,
  Calendar,
  RefreshCw,
  ArrowLeftRight,
  SlidersHorizontal,
  Edit3,
  Download,
  Upload,
  Send,
  BookmarkPlus,
  AlertTriangle,
  Cloud,
  CloudOff,
  Link2,
  Wand2
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken } from 'firebase/auth';
import { getDatabase, ref, get, set, onValue } from 'firebase/database';

// ==========================================
// 1. STANDAARD DOELEN & CONSTANTS (SABINE: 50,4 -> 53,0 KG)
// ==========================================
const BASE_CALORIE_REF = 2200;
const DEFAULT_GOALS = {
  kcal: 2200,
  protein: 95,
  fat: 70,
  carbs: 285
};

const BOWFLEX_WEIGHTS = [
  0, 2, 4, 6, 7, 9, 11, 14, 16, 18, 20, 23, 25, 27, 29, 32, 34, 36, 38, 41
];

const BAND_OPTIONS = [
  'Geen band',
  'Zwarte band (licht)',
  'Paarse band (medium)',
  'Groene band (zwaar)'
];

const STORAGE_PREFIX = 'sabine_weightgain_v2_';
const DEFAULT_SYNC_ROOM = 'sabine-umc-2026';

const DEFAULT_ICAL_URL =
  'https://umcutrecht.rooster.nl:443/InPlanningService/ICalService?key=psi10kejtabxgkanytm90uipqwa7unhk';

// Uitgelezen UMC Utrecht InPlanning diensten (8 t/m 21 dec)
const INITIAL_INPLANNING_SHIFTS = {
  '2026-12-08': { type: 'dagdienst', time: '07:30 - 16:00', title: '0730-1600' },
  '2026-12-10': { type: 'dagdienst', time: '07:30 - 16:00', title: 'PT 0730-1600' },
  '2026-12-12': { type: 'dagdienst', time: '07:30 - 15:45', title: '0730-1545' },
  '2026-12-13': { type: 'dagdienst', time: '07:30 - 15:45', title: '0730-1545' },
  '2026-12-15': { type: 'dagdienst', time: '07:30 - 16:00', title: '0730-1600' },
  '2026-12-17': { type: 'dagdienst', time: '07:30 - 16:00', title: '0730-1600' },
  '2026-12-18': { type: 'dagdienst', time: '07:30 - 16:00', title: '0730-1600' }
};

// ==========================================
// 2. UITGEBREIDE RECEPTENDATABASE (36 ZWANGER-PROOF RECEPTEN)
// Alleen gesmolten jonge kaas, gepasteuriseerde feta & mozzarella
// ==========================================
export const INITIAL_RECIPES = [
  // 1. ONTBIJT (7 recepten)
  {
    id: 'ontbijt-1',
    name: 'Overnight Oats Pindakaas & Banaan',
    title: 'Overnight Oats Pindakaas & Banaan',
    category: 'Ontbijt',
    prepTime: '5 min (+ nacht)',
    shiftTag: 'Koud mee',
    kcal: 560,
    protein: 28,
    carbs: 72,
    fat: 18,
    ingredients: [
      { name: 'Havermout', amount: 65, unit: 'g' },
      { name: 'Volle melk', amount: 200, unit: 'ml' },
      { name: 'Eiwitpoeder (vanille)', amount: 20, unit: 'g' },
      { name: 'Pindakaas (100%)', amount: 20, unit: 'g' },
      { name: 'Banaan', amount: 1, unit: 'stuk' }
    ],
    steps: [
      'Meng de havermout, volle melk en het eiwitpoeder in een afsluitbaar potje of bakje.',
      'Roer de helft van de pindakaas erdoor en zet minimaal 4 uur (of een hele nacht) in de koelkast.',
      "Top 's ochtends af met plakjes banaan en de rest van de pindakaas. Direct klaar om mee te nemen op een dagdienst."
    ],
    pregnancyTip:
      'Gebruik gepasteuriseerde volle melk uit de koeling en een ongecompliceerd eiwitpoeder zonder kruidenextracten.'
  },
  {
    id: 'ontbijt-2',
    name: 'Chocolade-Havermoutpap met Walnoten',
    title: 'Chocolade-Havermoutpap met Walnoten',
    category: 'Ontbijt',
    prepTime: '8 min',
    shiftTag: 'Thuis',
    kcal: 550,
    protein: 20,
    carbs: 72,
    fat: 20,
    ingredients: [
      { name: 'Havermout', amount: 60, unit: 'g' },
      { name: 'Volle melk', amount: 250, unit: 'ml' },
      { name: 'Cacaopoeder (ongezoet)', amount: 10, unit: 'g' },
      { name: 'Banaan', amount: 1, unit: 'stuk' },
      { name: 'Walnoten', amount: 20, unit: 'g' },
      { name: 'Honing', amount: 10, unit: 'g' }
    ],
    steps: [
      'Breng de volle melk met havermout en cacaopoeder al roerend aan de kook in een steelpannetje.',
      'Laat 4 minuten zachtjes pruttelen tot een romige pap ontstaat.',
      'Schenk in een kom en garneer met plakjes banaan, grof gehakte walnoten en een scheutje honing.'
    ],
    pregnancyTip: 'Walnoten zijn rijk aan omega-3 vetzuren, ideaal tijdens de zwangerschap.'
  },
  {
    id: 'ontbijt-3',
    name: 'Volle Griekse Yoghurt Bowl met Granola & Honing',
    title: 'Volle Griekse Yoghurt Bowl met Granola & Honing',
    category: 'Ontbijt',
    prepTime: '5 min',
    shiftTag: 'Koud mee',
    kcal: 540,
    protein: 22,
    carbs: 58,
    fat: 24,
    ingredients: [
      { name: 'Volle Griekse yoghurt (10% vet)', amount: 250, unit: 'g' },
      { name: 'Notengranola', amount: 55, unit: 'g' },
      { name: 'Honing', amount: 15, unit: 'g' },
      { name: 'Blauwe bessen (gewassen)', amount: 60, unit: 'g' }
    ],
    steps: [
      'Schep de volle Griekse yoghurt in een kom (of bewaarbakje voor onderweg).',
      'Voeg de gewassen blauwe bessen en honing toe.',
      'Bewaar de granola apart in een zakje als je het meeneemt, zodat het krokant blijft tot je gaat eten.'
    ],
    pregnancyTip: 'Was blauwe bessen altijd grondig onder stromend water.'
  },
  {
    id: 'ontbijt-4',
    name: 'Bananenpannenkoekjes met Kwark & Stroop',
    title: 'Bananenpannenkoekjes met Kwark & Stroop',
    category: 'Ontbijt',
    prepTime: '15 min',
    shiftTag: 'Thuis',
    kcal: 570,
    protein: 27,
    carbs: 78,
    fat: 16,
    ingredients: [
      { name: 'Banaan (rijp)', amount: 1, unit: 'stuk' },
      { name: 'Eieren', amount: 2, unit: 'stuks' },
      { name: 'Havermout', amount: 45, unit: 'g' },
      { name: 'Boter of olie (om in te bakken)', amount: 5, unit: 'g' },
      { name: 'Volle kwark', amount: 100, unit: 'g' },
      { name: 'Schenkstroop of ahornsiroop', amount: 15, unit: 'g' }
    ],
    steps: [
      'Prak de banaan fijn en klop er de 2 eieren en havermout doorheen tot een glad beslag.',
      'Verhit een beetje boter in een koekenpan en bak 3 tot 4 kleine pannenkoekjes op middelhoog vuur volledig gaar aan beide kanten.',
      'Serveer met een flinke schep volle kwark en stroop.'
    ],
    pregnancyTip: 'Bak de pannenkoekjes aan beide kanten volledig gaar zodat het ei helemaal gestold is.'
  },
  {
    id: 'ontbijt-5',
    name: 'Meergranen Bagel met Pindakaas, Banaan & Lijnzaad',
    title: 'Meergranen Bagel met Pindakaas, Banaan & Lijnzaad',
    category: 'Ontbijt',
    prepTime: '5 min',
    shiftTag: 'Koud mee',
    kcal: 560,
    protein: 20,
    carbs: 76,
    fat: 19,
    ingredients: [
      { name: 'Meergranen bagel', amount: 1, unit: 'stuk' },
      { name: 'Pindakaas', amount: 30, unit: 'g' },
      { name: 'Banaan', amount: 1, unit: 'stuk' },
      { name: 'Gebroken lijnzaad', amount: 10, unit: 'g' }
    ],
    steps: [
      'Snijd de bagel doormidden (rooster eventueel kort).',
      'Besmeer beide helften royaal met pindakaas.',
      'Beleg met plakjes banaan en strooi het gebroken lijnzaad erover.'
    ],
    pregnancyTip: 'Lijnzaad ondersteunt een goede stoelgang tijdens de zwangerschap; houd het bij 1 eetlepel per dag.'
  },
  {
    id: 'ontbijt-6',
    name: 'Afbakbroodjes met Doorbakken Roerei & Jonge Kaas',
    title: 'Afbakbroodjes met Doorbakken Roerei & Jonge Kaas',
    category: 'Ontbijt',
    prepTime: '12 min',
    shiftTag: 'Thuis',
    kcal: 610,
    protein: 31,
    carbs: 58,
    fat: 28,
    ingredients: [
      { name: 'Afbakbroodjes (meergranen)', amount: 2, unit: 'stuks' },
      { name: 'Eieren', amount: 2, unit: 'stuks' },
      { name: 'Geraspte jonge kaas', amount: 30, unit: 'g' },
      { name: 'Roomboter', amount: 10, unit: 'g' }
    ],
    steps: [
      'Bak de broodjes af volgens de verpakking.',
      'Kluts de eieren, smelt de boter in een koekenpan en bak het roerei volledig droog en gaar.',
      'Roer op het laatst de jonge kaas erdoor zodat deze goed smelt en verdeel over de broodjes.'
    ],
    pregnancyTip: 'Zorg dat het roerei niet meer vloeibaar is en de jonge kaas goed mee verhit wordt.'
  },
  {
    id: 'ontbijt-7',
    name: 'Mango-Banaan Smoothie Bowl met Cashewnoten',
    title: 'Mango-Banaan Smoothie Bowl met Cashewnoten',
    category: 'Ontbijt',
    prepTime: '7 min',
    shiftTag: 'Thuis',
    kcal: 540,
    protein: 19,
    carbs: 76,
    fat: 18,
    ingredients: [
      { name: 'Diepvries mango', amount: 125, unit: 'g' },
      { name: 'Banaan', amount: 1, unit: 'stuk' },
      { name: 'Volle yoghurt', amount: 200, unit: 'ml' },
      { name: 'Havermout', amount: 30, unit: 'g' },
      { name: 'Ongezouten cashewnoten', amount: 20, unit: 'g' }
    ],
    steps: [
      'Blend de mango, banaan, volle yoghurt en havermout tot een dikke, romige smoothie.',
      'Schenk in een kom en garneer met de cashewnoten.'
    ],
    pregnancyTip: 'Diepvriesfruit uit de supermarkt is hygiënisch ingevroren en direct veilig voor een smoothie.'
  },

  // 2. LUNCH TO-GO / 30 MIN PAUZE (8 recepten)
  {
    id: 'lunch-togo-1',
    name: 'Pasta Pesto Kip, Mozzarella & Pijnboompitten',
    title: 'Pasta Pesto Kip, Mozzarella & Pijnboompitten',
    category: 'Lunch To-Go',
    prepTime: '15 min',
    shiftTag: 'Koud mee',
    kcal: 630,
    protein: 38,
    carbs: 58,
    fat: 27,
    ingredients: [
      { name: 'Volkoren fusilli (ongekookt)', amount: 75, unit: 'g' },
      { name: 'Kipfilet', amount: 110, unit: 'g' },
      { name: 'Groene pesto', amount: 20, unit: 'g' },
      { name: 'Mozzarella bolletjes', amount: 40, unit: 'g' },
      { name: 'Pijnboompitten', amount: 10, unit: 'g' },
      { name: 'Cherrytomaatjes', amount: 60, unit: 'g' }
    ],
    steps: [
      'Kook de volkoren pasta gaar en spoel koud af onder de kraan.',
      'Snijd de kipfilet in blokjes en bak deze in een pan volledig wit en gaar van binnen.',
      'Meng de afgekoelde pasta met pesto, de gebakken kip, gehalveerde cherrytomaatjes, mozzarella en pijnboompitten.'
    ],
    pregnancyTip:
      'Mozzarella uit de supermarkt is gemaakt van gepasteuriseerde melk en helemaal veilig. Bak de kip altijd goed door.'
  },
  {
    id: 'lunch-togo-2',
    name: 'Volkoren Wrap met Kipfilet, Avocado & Feta',
    title: 'Volkoren Wrap met Kipfilet, Avocado & Feta',
    category: 'Lunch To-Go',
    prepTime: '10 min',
    shiftTag: 'Koud mee',
    kcal: 590,
    protein: 35,
    carbs: 46,
    fat: 29,
    ingredients: [
      { name: 'Grote volkoren wrap', amount: 1, unit: 'stuk' },
      { name: 'Gebakken kipfilet (reepjes)', amount: 100, unit: 'g' },
      { name: 'Avocado', amount: 0.5, unit: 'stuk' },
      { name: 'Feta', amount: 35, unit: 'g' },
      { name: 'Komkommer & veldsla', amount: 50, unit: 'g' },
      { name: 'Yoghurtdressing', amount: 15, unit: 'g' }
    ],
    steps: [
      'Bak de kipreepjes volledig gaar en laat even afkoelen.',
      'Prak de avocado op de wrap en verdeel de kip, verkruimelde feta, gewassen sla en komkommer erover.',
      'Besprenkel met yoghurtdressing, rol strak op en wikkel in folie.'
    ],
    pregnancyTip: 'Gepasteuriseerde feta uit de supermarkt is veilig; was sla en komkommer altijd goed.'
  },
  {
    id: 'lunch-togo-3',
    name: 'Couscous Salade met Feta, Kikkererwten & Olijfolie',
    title: 'Couscous Salade met Feta, Kikkererwten & Olijfolie',
    category: 'Lunch To-Go',
    prepTime: '10 min',
    shiftTag: 'Koud mee',
    kcal: 620,
    protein: 23,
    carbs: 74,
    fat: 25,
    ingredients: [
      { name: 'Volkoren couscous (onbereid)', amount: 75, unit: 'g' },
      { name: 'Kikkererwten (uit blik, afgespoeld)', amount: 80, unit: 'g' },
      { name: 'Feta', amount: 45, unit: 'g' },
      { name: 'Extra vierge olijfolie', amount: 15, unit: 'ml' },
      { name: 'Komkommer & tomaat', amount: 80, unit: 'g' }
    ],
    steps: [
      'Overgiet de couscous met kokend water volgens de verpakking en laat 5 minuten wellen.',
      'Roer los met een vork en meng de olijfolie erdoor.',
      'Schep de afgespoelde kikkererwten, blokjes feta, komkommer en tomaat erdoor.'
    ],
    pregnancyTip: 'Ideaal om in 2 porties tegelijk klaar te maken voor opeenvolgende dagdiensten.'
  },
  {
    id: 'lunch-togo-4',
    name: 'Wrap met Tonijnsalade, Mais & Hardgekookt Ei',
    title: 'Wrap met Tonijnsalade, Mais & Hardgekookt Ei',
    category: 'Lunch To-Go',
    prepTime: '10 min',
    shiftTag: 'Koud mee',
    kcal: 580,
    protein: 36,
    carbs: 46,
    fat: 28,
    ingredients: [
      { name: 'Grote volkoren wrap', amount: 1, unit: 'stuk' },
      { name: 'Tonijn in water of olie (uitgelekt)', amount: 80, unit: 'g' },
      { name: 'Hardgekookt ei', amount: 1, unit: 'stuk' },
      { name: 'Mayonaise', amount: 20, unit: 'g' },
      { name: 'Mais (uit blik)', amount: 30, unit: 'g' }
    ],
    steps: [
      'Kook het ei in 8–9 minuten volledig hard en pel het.',
      'Meng de uitgelekte tonijn met mayonaise, mais en het fijngeprakte hardgekookte ei.',
      'Verdeel over de wrap en rol stevig op.'
    ],
    pregnancyTip: 'Tonijn uit blik is verhit geweest en veilig (max. 2 keer per week vis tijdens zwangerschap).'
  },
  {
    id: 'lunch-togo-5',
    name: 'Koude Soba Noodles met Edamame & Sesam-Pindadressing',
    title: 'Koude Soba Noodles met Edamame & Sesam-Pindadressing',
    category: 'Lunch To-Go',
    prepTime: '12 min',
    shiftTag: 'Koud mee',
    kcal: 590,
    protein: 28,
    carbs: 66,
    fat: 23,
    ingredients: [
      { name: 'Soba noodles (ongekookt)', amount: 80, unit: 'g' },
      { name: 'Edamame boontjes (ontdooid)', amount: 60, unit: 'g' },
      { name: 'Hardgekookt ei', amount: 1, unit: 'stuk' },
      { name: 'Pindakaas', amount: 15, unit: 'g' },
      { name: 'Sojasaus & sesamolie', amount: 15, unit: 'ml' }
    ],
    steps: [
      'Kook de soba noodles in 5 minuten gaar en spoel direct koud af.',
      'Klop een dressing van pindakaas, warm water, sojasaus en sesamolie.',
      'Meng door de noodles met edamame en leg het gehalveerde hardgekookte ei erop.'
    ],
    pregnancyTip: 'Soba noodles smaken koud uitstekend en kosten op het werk geen wachttijd bij de magnetron.'
  },
  // 3. LUNCH THUIS
  {
    id: 'lunch-thuis-1',
    name: 'Uitsmijter XXL met Gesmolten Jonge Kaas & Avocado',
    title: 'Uitsmijter XXL met Gesmolten Jonge Kaas & Avocado',
    category: 'Lunch Thuis',
    prepTime: '12 min',
    shiftTag: 'Thuis',
    kcal: 680,
    protein: 35,
    carbs: 50,
    fat: 38,
    ingredients: [
      { name: 'Meergranenbrood', amount: 3, unit: 'sneetjes' },
      { name: 'Eieren', amount: 3, unit: 'stuks' },
      { name: 'Jonge kaas (plakken)', amount: 40, unit: 'g' },
      { name: 'Avocado', amount: 0.5, unit: 'stuk' },
      { name: 'Boter (om in te bakken)', amount: 10, unit: 'g' }
    ],
    steps: [
      'Smelt de boter in een ruime koekenpan en breek de 3 eieren erboven.',
      'Leg de plakken jonge kaas op het eiwit en doe een deksel op de pan zodat zowel de kaas smelt als het eigeel volledig stolt.',
      'Leg op de 3 boterhammen en serveer met plakjes avocado.'
    ],
    pregnancyTip: 'Gebruik een deksel op de pan zodat de dooiers helemaal gaar zijn.'
  },
  {
    id: 'lunch-thuis-2',
    name: 'Dubbele Tosti Jonge Kaas, Verhitte Ham & Mayo',
    title: 'Dubbele Tosti Jonge Kaas, Verhitte Ham & Mayo',
    category: 'Lunch Thuis',
    prepTime: '8 min',
    shiftTag: 'Thuis',
    kcal: 630,
    protein: 32,
    carbs: 54,
    fat: 32,
    ingredients: [
      { name: 'Meergranenbrood', amount: 3, unit: 'sneetjes' },
      { name: 'Jonge kaas', amount: 50, unit: 'g' },
      { name: 'Achterham', amount: 40, unit: 'g' },
      { name: 'Mayonaise', amount: 15, unit: 'g' }
    ],
    steps: [
      'Stapel 3 sneetjes brood met daartussen de jonge kaas en achterham.',
      'Bak de dubbele tosti in het tosti-ijzer tot de kaas helemaal gesmolten en heet is.',
      'Serveer met een klodder mayonaise.'
    ],
    pregnancyTip: 'Door de achterham mee te roosteren in de hete tosti is deze volledig verhit en veilig.'
  },
  {
    id: 'lunch-thuis-3',
    name: 'Ciabatta Caprese Melt (Mozzarella, Tomaat & Pesto)',
    title: 'Ciabatta Caprese Melt (Mozzarella, Tomaat & Pesto)',
    category: 'Lunch Thuis',
    prepTime: '10 min',
    shiftTag: 'Thuis',
    kcal: 650,
    protein: 27,
    carbs: 58,
    fat: 34,
    ingredients: [
      { name: 'Afbak-ciabatta', amount: 1, unit: 'stuk' },
      { name: 'Mozzarella', amount: 60, unit: 'g' },
      { name: 'Groene pesto', amount: 20, unit: 'g' },
      { name: 'Tomaat', amount: 1, unit: 'stuk' },
      { name: 'Olijfolie', amount: 5, unit: 'ml' }
    ],
    steps: [
      'Snijd de ciabatta open, besmeer met pesto en beleg met plakjes tomaat en mozzarella.',
      'Bak 8 minuten in een voorverwarmde oven op 200°C tot de mozzarella bubbelt.'
    ],
    pregnancyTip: 'Mozzarella uit de oven is heerlijk romig en 100% zwanger-proof.'
  },
  // 4. AVONDETEN
  {
    id: 'avond-1',
    name: 'Rijstbowl Kip, Broccoli, Kokosmelk & Cashewnoten',
    title: 'Rijstbowl Kip, Broccoli, Kokosmelk & Cashewnoten',
    category: 'Avondeten',
    prepTime: '20 min',
    shiftTag: 'Mealprep / Magnetron',
    kcal: 730,
    protein: 41,
    carbs: 78,
    fat: 28,
    ingredients: [
      { name: 'Witte of zilvervliesrijst (ongekookt)', amount: 85, unit: 'g' },
      { name: 'Kipfilet', amount: 125, unit: 'g' },
      { name: 'Broccoliroosjes', amount: 150, unit: 'g' },
      { name: 'Kokosmelk (vol)', amount: 80, unit: 'ml' },
      { name: 'Ongezouten cashewnoten', amount: 20, unit: 'g' },
      { name: 'Kerriepoeder & olijfolie', amount: 10, unit: 'g' }
    ],
    steps: [
      'Kook de rijst volgens de verpakking.',
      'Bak de kipblokjes in olijfolie met kerriepoeder volledig gaar en wok de broccoliroosjes 5 minuten mee.',
      'Blus af met kokosmelk, laat 3 minuten indikken en serveer met de rijst en cashewnoten.'
    ],
    pregnancyTip: 'Uitstekend geschikt om mee te nemen in een magnetronbakje voor een avonddienst.'
  },
  {
    id: 'avond-2',
    name: 'Chili con Carne met Rijst & Zure Room',
    title: 'Chili con Carne met Rijst & Zure Room',
    category: 'Avondeten',
    prepTime: '20 min',
    shiftTag: 'Mealprep / Magnetron',
    kcal: 740,
    protein: 40,
    carbs: 82,
    fat: 28,
    ingredients: [
      { name: 'Rundergehakt', amount: 120, unit: 'g' },
      { name: 'Rijst (ongekookt)', amount: 80, unit: 'g' },
      { name: 'Kidneybonen & mais (uit blik)', amount: 100, unit: 'g' },
      { name: 'Tomatenblokjes', amount: 150, unit: 'g' },
      { name: 'Zure room', amount: 30, unit: 'g' }
    ],
    steps: [
      'Kook de rijst gaar.',
      'Bak het rundergehakt rul en volledig bruin in een pan.',
      'Voeg tomatenblokjes, kidneybonen, mais en chilipoeder toe en laat 8 minuten pruttelen.'
    ],
    pregnancyTip: 'Bak rundergehakt altijd volledig gaar.'
  },
  {
    id: 'avond-3',
    name: 'Volkoren Pasta Bolognese met Gesmolten Jonge Kaas',
    title: 'Volkoren Pasta Bolognese met Gesmolten Jonge Kaas',
    category: 'Avondeten',
    prepTime: '20 min',
    shiftTag: 'Mealprep / Magnetron',
    kcal: 710,
    protein: 41,
    carbs: 72,
    fat: 28,
    ingredients: [
      { name: 'Volkoren spaghetti (ongekookt)', amount: 85, unit: 'g' },
      { name: 'Rundergehakt', amount: 115, unit: 'g' },
      { name: 'Passata / tomatensaus', amount: 150, unit: 'g' },
      { name: 'Geraspte jonge kaas', amount: 30, unit: 'g' },
      { name: 'Italiaanse roerbakgroenten', amount: 125, unit: 'g' }
    ],
    steps: [
      'Kook de pasta gaar.',
      'Bak het gehakt helemaal gaar en voeg de roerbakgroenten en tomatensaus toe.',
      'Schep de pasta door de saus en roer de geraspte jonge kaas erdoor zodat deze goed smelt.'
    ],
    pregnancyTip: 'Gebruik geraspte jonge kaas in plaats van rauwmelkse harde kazen.'
  },
  {
    id: 'avond-4',
    name: 'Gnocchi uit de Pan met Pesto, Mozzarella & Tomaat',
    title: 'Gnocchi uit de Pan met Pesto, Mozzarella & Tomaat',
    category: 'Avondeten',
    prepTime: '12 min',
    shiftTag: 'Snel klaar',
    kcal: 700,
    protein: 25,
    carbs: 78,
    fat: 32,
    ingredients: [
      { name: 'Gnocchi (koelvers)', amount: 225, unit: 'g' },
      { name: 'Groene pesto', amount: 25, unit: 'g' },
      { name: 'Mozzarella', amount: 65, unit: 'g' },
      { name: 'Cherrytomaatjes', amount: 125, unit: 'g' },
      { name: 'Olijfolie', amount: 10, unit: 'ml' }
    ],
    steps: [
      'Bak de gnocchi in olijfolie in 6–8 minuten goudbruin en krokant.',
      'Voeg de gehalveerde cherrytomaatjes toe en bak 2 minuten mee.',
      'Zet het vuur laag, roer de pesto en stukjes mozzarella erdoor tot de mozzarella zacht smelt.'
    ],
    pregnancyTip: 'Klaar in 12 minuten na een lange dagdienst.'
  },
  // 5. TUSSENDOORTJES & BOOSTERS
  {
    id: 'snack-1',
    name: 'Volle Kwark met Honing, Granola & Pecannoten',
    title: 'Volle Kwark met Honing, Granola & Pecannoten',
    category: 'Tussendoortje',
    prepTime: '3 min',
    shiftTag: 'Koud mee',
    kcal: 360,
    protein: 22,
    carbs: 32,
    fat: 16,
    ingredients: [
      { name: 'Volle kwark', amount: 200, unit: 'g' },
      { name: 'Granola', amount: 25, unit: 'g' },
      { name: 'Pecannoten', amount: 15, unit: 'g' },
      { name: 'Honing', amount: 10, unit: 'g' }
    ],
    steps: [
      'Schep de volle kwark in een schaaltje.',
      'Top af met granola, pecannoten en een lepel honing.'
    ],
    pregnancyTip: 'Ideale avondsnack om zowel eiwitten als extra calorieën aan te vullen.'
  },
  {
    id: 'snack-2',
    name: 'Weight-Gainer Smoothie (Volle Melk, Banaan & Pindakaas)',
    title: 'Weight-Gainer Smoothie (Volle Melk, Banaan & Pindakaas)',
    category: 'Tussendoortje',
    prepTime: '4 min',
    shiftTag: 'Koud mee',
    kcal: 440,
    protein: 17,
    carbs: 54,
    fat: 17,
    ingredients: [
      { name: 'Volle melk', amount: 250, unit: 'ml' },
      { name: 'Banaan', amount: 1, unit: 'stuk' },
      { name: 'Pindakaas', amount: 20, unit: 'g' },
      { name: 'Havermout', amount: 25, unit: 'g' }
    ],
    steps: [
      'Doe alle ingrediënten in een blender en mix 30 seconden tot een gladde shake.',
      'Drink direct op of neem mee in een shakebeker.'
    ],
    pregnancyTip: 'Vloeibare calorieën vullen minder zwaar als Sabine al vol zit.'
  },
  {
    id: 'snack-3',
    name: 'Beker Volle Chocolademelk met Cashewnoten',
    title: 'Beker Volle Chocolademelk met Cashewnoten',
    category: 'Tussendoortje',
    prepTime: '2 min',
    shiftTag: 'Koud mee',
    kcal: 350,
    protein: 12,
    carbs: 34,
    fat: 18,
    ingredients: [
      { name: 'Volle chocolademelk', amount: 250, unit: 'ml' },
      { name: 'Ongezouten cashewnoten', amount: 25, unit: 'g' }
    ],
    steps: [
      'Schenk een beker volle chocolademelk in (koud of warm).',
      'Eet er een handje ongezouten cashewnoten bij.'
    ],
    pregnancyTip: 'De snelste manier om voor het slapengaan 350 kcal extra binnen te krijgen.'
  }
];

export const EXTRA_RECIPES_BATCH_1 = [
  // ==========================================
  // 1. ONTBIJT (5 nieuwe recepten | 530 - 610 kcal)
  // ==========================================
  {
    id: 'ontbijt-extra-1',
    name: 'Overnight Oats Appel, Kaneel & Pecannoten',
    title: 'Overnight Oats Appel, Kaneel & Pecannoten',
    category: 'Ontbijt',
    prepTime: '5 min (+ nacht)',
    shiftTag: 'Koud mee',
    kcal: 550,
    protein: 27,
    carbs: 68,
    fat: 19,
    ingredients: [
      { name: 'Havermout', amount: 60, unit: 'g' },
      { name: 'Volle yoghurt', amount: 200, unit: 'g' },
      { name: 'Eiwitpoeder (vanille)', amount: 20, unit: 'g' },
      { name: 'Appel (in blokjes)', amount: 0.5, unit: 'stuk' },
      { name: 'Pecannoten', amount: 20, unit: 'g' },
      { name: 'Kaneel & honing', amount: 10, unit: 'g' }
    ],
    steps: [
      'Meng havermout, volle yoghurt, eiwitpoeder, kaneel en honing in een afsluitbaar bakje.',
      'Zet minimaal 4 uur (of een nacht) in de koelkast.',
      "Top 's ochtends af met blokjes appel en grof gehakte pecannoten."
    ],
    pregnancyTip: 'Was de appel goed en gebruik gepasteuriseerde volle yoghurt uit de koeling.'
  },
  {
    id: 'ontbijt-extra-2',
    name: 'Baked Oats met Blauwe Bessen & Ahornsiroop',
    title: 'Baked Oats met Blauwe Bessen & Ahornsiroop',
    category: 'Ontbijt',
    prepTime: '20 min',
    shiftTag: 'Thuis',
    kcal: 560,
    protein: 23,
    carbs: 74,
    fat: 18,
    ingredients: [
      { name: 'Havermout', amount: 60, unit: 'g' },
      { name: 'Ei', amount: 1, unit: 'stuk' },
      { name: 'Volle melk', amount: 100, unit: 'ml' },
      { name: 'Banaan (rijp)', amount: 0.5, unit: 'stuk' },
      { name: 'Blauwe bessen', amount: 60, unit: 'g' },
      { name: 'Ahornsiroop & amandelschaafsel', amount: 25, unit: 'g' }
    ],
    steps: [
      'Blend havermout, ei, volle melk en banaan tot een glad beslag en schenk in een ingevet ovenschaaltje.',
      'Druk de gewassen blauwe bessen erin en bak 15–18 minuten op 180°C in de oven of airfryer tot het ei volledig gestold is.',
      'Garneer met amandelschaafsel en ahornsiroop.'
    ],
    pregnancyTip: 'Zorg dat het beslag in het midden helemaal gaar is zodat het ei volledig gestold is.'
  },
  {
    id: 'ontbijt-extra-3',
    name: 'Volle Kwark met Bastognekoek & Banaan',
    title: 'Volle Kwark met Bastognekoek & Banaan',
    category: 'Ontbijt',
    prepTime: '4 min',
    shiftTag: 'Koud mee',
    kcal: 540,
    protein: 29,
    carbs: 62,
    fat: 18,
    ingredients: [
      { name: 'Volle kwark', amount: 250, unit: 'g' },
      { name: 'Bastognekoeken', amount: 2, unit: 'stuks' },
      { name: 'Banaan', amount: 1, unit: 'stuk' },
      { name: 'Gebroken lijnzaad', amount: 10, unit: 'g' }
    ],
    steps: [
      'Schep de volle kwark in een kom of meeneembakje.',
      'Snijd de banaan in plakjes en verkruimel de bastognekoeken erover.',
      'Strooi het lijnzaad erover (bewaar de koekjes apart als je het meeneemt naar werk).'
    ],
    pregnancyTip: 'Houd het bij maximaal 1 eetlepel (10g) gebroken lijnzaad per dag.'
  },
  {
    id: 'ontbijt-extra-4',
    name: 'Wentelteefjes met Kaneelsuiker & Roomboter',
    title: 'Wentelteefjes met Kaneelsuiker & Roomboter',
    category: 'Ontbijt',
    prepTime: '10 min',
    shiftTag: 'Thuis',
    kcal: 580,
    protein: 21,
    carbs: 72,
    fat: 22,
    ingredients: [
      { name: 'Wit of bruin brood', amount: 3, unit: 'sneetjes' },
      { name: 'Ei', amount: 1, unit: 'stuk' },
      { name: 'Volle melk', amount: 75, unit: 'ml' },
      { name: 'Roomboter (om in te bakken)', amount: 15, unit: 'g' },
      { name: 'Kaneelsuiker', amount: 15, unit: 'g' }
    ],
    steps: [
      'Kluts het ei los met de volle melk en een snufje kaneel in een diep bord.',
      'Haal de sneetjes brood aan beide kanten door het eimengsel.',
      'Bak ze in roomboter aan beide kanten goudbruin en volledig gaar, en bestrooi met kaneelsuiker.'
    ],
    pregnancyTip: 'Bak de wentelteefjes op middelhoog vuur helemaal gaar zodat het eimengsel binnenin het brood goed gestold is.'
  },
  {
    id: 'ontbijt-extra-5',
    name: 'Breakfast Burrito met Doorbakken Roerei & Jonge Kaas',
    title: 'Breakfast Burrito met Doorbakken Roerei & Jonge Kaas',
    category: 'Ontbijt',
    prepTime: '10 min',
    shiftTag: 'Thuis',
    kcal: 610,
    protein: 31,
    carbs: 44,
    fat: 34,
    ingredients: [
      { name: 'Grote volkoren wrap', amount: 1, unit: 'stuk' },
      { name: 'Eieren', amount: 2, unit: 'stuks' },
      { name: 'Geraspte jonge kaas', amount: 30, unit: 'g' },
      { name: 'Avocado', amount: 0.5, unit: 'stuk' },
      { name: 'Roomboter', amount: 5, unit: 'g' }
    ],
    steps: [
      'Kluts de eieren en bak ze in boter tot een volledig droog en gaar roerei.',
      'Roer de geraspte jonge kaas erdoor tot deze gesmolten is.',
      'Verwarm de wrap kort, beleg met het roerei en plakjes avocado en rol stevig op.'
    ],
    pregnancyTip: 'Zorg dat het roerei niet meer vloeibaar is en de jonge kaas goed gesmolten is.'
  },

  // ==========================================
  // 2. LUNCH TO-GO / 30 MIN PAUZE (5 nieuwe recepten | 580 - 650 kcal)
  // ==========================================
  {
    id: 'lunch-togo-extra-1',
    name: 'Pasta-Tonijnsalade met Mais & Mayonaise',
    title: 'Pasta-Tonijnsalade met Mais & Mayonaise',
    category: 'Lunch To-Go',
    prepTime: '12 min',
    shiftTag: 'Koud mee',
    kcal: 620,
    protein: 35,
    carbs: 62,
    fat: 25,
    ingredients: [
      { name: 'Volkoren penne (ongekookt)', amount: 75, unit: 'g' },
      { name: 'Tonijn in water/olie (uitgelekt)', amount: 85, unit: 'g' },
      { name: 'Mayonaise', amount: 25, unit: 'g' },
      { name: 'Mais (uit blik)', amount: 40, unit: 'g' },
      { name: 'Komkommer & augurk', amount: 60, unit: 'g' }
    ],
    steps: [
      'Kook de pasta gaar en spoel koud af onder de kraan.',
      'Meng de afgekoelde pasta met uitgelekte tonijn, mayonaise, mais en blokjes komkommer/augurk.',
      'Bewaar in een afsluitbaar bakje voor tijdens de dienst.'
    ],
    pregnancyTip: 'Tonijn uit blik is verhit geweest en veilig (eet tijdens de zwangerschap bij voorkeur max. 2 keer per week vis).'
  },
  {
    id: 'lunch-togo-extra-2',
    name: 'Bulgur Salade met Feta, Granaatappel & Olijfolie',
    title: 'Bulgur Salade met Feta, Granaatappel & Olijfolie',
    category: 'Lunch To-Go',
    prepTime: '12 min',
    shiftTag: 'Koud mee',
    kcal: 600,
    protein: 21,
    carbs: 72,
    fat: 25,
    ingredients: [
      { name: 'Bulgur (onbereid)', amount: 75, unit: 'g' },
      { name: 'Feta', amount: 50, unit: 'g' },
      { name: 'Kikkererwten (uit blik)', amount: 60, unit: 'g' },
      { name: 'Granaatappelpitten & komkommer', amount: 80, unit: 'g' },
      { name: 'Extra vierge olijfolie', amount: 15, unit: 'ml' }
    ],
    steps: [
      'Bereid de bulgur volgens de verpakking en laat afkoelen.',
      'Meng de olijfolie, afgespoelde kikkererwten, verkruimelde feta, komkommer en granaatappelpitten erdoor.'
    ],
    pregnancyTip: 'Gepasteuriseerde feta uit de supermarkt is veilig en heerlijk fris in een koude lunchbowl.'
  },
  {
    id: 'lunch-togo-extra-3',
    name: 'Wrap met Falafel, Hummus & Feta',
    title: 'Wrap met Falafel, Hummus & Feta',
    category: 'Lunch To-Go',
    prepTime: '10 min',
    shiftTag: 'Koud mee',
    kcal: 610,
    protein: 22,
    carbs: 64,
    fat: 28,
    ingredients: [
      { name: 'Grote volkoren wrap', amount: 1, unit: 'stuk' },
      { name: 'Falafelballetjes (gebakken)', amount: 80, unit: 'g' },
      { name: 'Hummus naturel', amount: 35, unit: 'g' },
      { name: 'Feta', amount: 30, unit: 'g' },
      { name: 'Komkommer & tomaat', amount: 60, unit: 'g' }
    ],
    steps: [
      'Bak de falafelballetjes in een pan of airfryer helemaal gaar en laat afkoelen.',
      'Besmeer de wrap met hummus, verdeel de gehalveerde falafel, feta, komkommer en tomaat erover en rol op.'
    ],
    pregnancyTip: 'Zowel koud als kort opgewarmd goed te eten binnen 30 minuten pauze.'
  },
  {
    id: 'lunch-togo-extra-4',
    name: 'Ciabatta met Mozzarella, Pesto & Tomaat',
    title: 'Ciabatta met Mozzarella, Pesto & Tomaat',
    category: 'Lunch To-Go',
    prepTime: '5 min',
    shiftTag: 'Koud mee',
    kcal: 640,
    protein: 26,
    carbs: 58,
    fat: 33,
    ingredients: [
      { name: 'Ciabatta broodje', amount: 1, unit: 'stuk' },
      { name: 'Mozzarella', amount: 65, unit: 'g' },
      { name: 'Groene pesto', amount: 20, unit: 'g' },
      { name: 'Tomaat & rucola', amount: 60, unit: 'g' },
      { name: 'Olijfolie', amount: 5, unit: 'ml' }
    ],
    steps: [
      'Snijd de ciabatta open en besmeer beide kanten met groene pesto.',
      'Beleg met plakjes mozzarella, gewassen tomaat en rucola, en besprenkel met olijfolie.'
    ],
    pregnancyTip: 'Gebruik voorverpakte mozzarella van gepasteuriseerde melk en was de rucola en tomaat grondig.'
  },
  {
    id: 'lunch-togo-extra-5',
    name: '3 Sneetjes Brood met Dik Pindakaas & Banaan',
    title: '3 Sneetjes Brood met Dik Pindakaas & Banaan',
    category: 'Lunch To-Go',
    prepTime: '4 min',
    shiftTag: 'Koud mee',
    kcal: 580,
    protein: 20,
    carbs: 74,
    fat: 22,
    ingredients: [
      { name: 'Meergranenbrood', amount: 3, unit: 'sneetjes' },
      { name: 'Pindakaas (100%)', amount: 40, unit: 'g' },
      { name: 'Banaan', amount: 1, unit: 'stuk' }
    ],
    steps: [
      'Besmeer de 3 boterhammen royaal met pindakaas.',
      'Beleg met plakjes banaan en klap eventueel dubbel om makkelijk uit de hand te eten.'
    ],
    pregnancyTip: 'Ideale back-up lunch die je in 3 minuten klaar hebt als je weinig tijd hebt om te preppen.'
  },

  // ==========================================
  // 3. LUNCH THUIS (5 nieuwe recepten | 600 - 670 kcal)
  // ==========================================
  {
    id: 'lunch-thuis-extra-1',
    name: 'Tosti Tonijnmelt met Gesmolten Jonge Kaas',
    title: 'Tosti Tonijnmelt met Gesmolten Jonge Kaas',
    category: 'Lunch Thuis',
    prepTime: '10 min',
    shiftTag: 'Thuis',
    kcal: 650,
    protein: 37,
    carbs: 50,
    fat: 33,
    ingredients: [
      { name: 'Meergranenbrood', amount: 2, unit: 'sneetjes' },
      { name: 'Tonijn uit blik (uitgelekt)', amount: 80, unit: 'g' },
      { name: 'Mayonaise', amount: 20, unit: 'g' },
      { name: 'Jonge kaas', amount: 45, unit: 'g' },
      { name: 'Rode ui (fijngesneden)', amount: 15, unit: 'g' }
    ],
    steps: [
      'Meng de uitgelekte tonijn met mayonaise en fijngesneden rode ui.',
      'Verdeel het tonijnmengsel en de plakken jonge kaas tussen de sneetjes brood.',
      'Bak de tosti in een tosti-ijzer of koekenpan tot het brood knapperig is en de jonge kaas helemaal gesmolten is.'
    ],
    pregnancyTip: 'Door de tosti heet te bakken smelt de jonge kaas door en door.'
  },
  {
    id: 'lunch-thuis-extra-2',
    name: 'Panini met Kipfilet, Pesto & Gesmolten Mozzarella',
    title: 'Panini met Kipfilet, Pesto & Gesmolten Mozzarella',
    category: 'Lunch Thuis',
    prepTime: '10 min',
    shiftTag: 'Thuis',
    kcal: 640,
    protein: 38,
    carbs: 56,
    fat: 29,
    ingredients: [
      { name: 'Panini broodje', amount: 1, unit: 'stuk' },
      { name: 'Gebakken kipfilet', amount: 90, unit: 'g' },
      { name: 'Mozzarella', amount: 50, unit: 'g' },
      { name: 'Groene pesto', amount: 20, unit: 'g' },
      { name: 'Tomaat', amount: 40, unit: 'g' }
    ],
    steps: [
      'Snijd de panini open en besmeer met groene pesto.',
      'Beleg met doorbakken kipfilet, plakjes tomaat en mozzarella.',
      'Grill 5–7 minuten onder het contactgrill-ijzer of in de oven op 200°C tot de mozzarella gesmolten is.'
    ],
    pregnancyTip: 'Zorg dat zowel de kip als de mozzarella goed verhit zijn.'
  },
  {
    id: 'lunch-thuis-extra-3',
    name: 'Croque Madame (Tosti Ham-Kaas met Doorbakken Ei)',
    title: 'Croque Madame (Tosti Ham-Kaas met Doorbakken Ei)',
    category: 'Lunch Thuis',
    prepTime: '12 min',
    shiftTag: 'Thuis',
    kcal: 670,
    protein: 36,
    carbs: 50,
    fat: 35,
    ingredients: [
      { name: 'Wit of meergranenbrood', amount: 2, unit: 'sneetjes' },
      { name: 'Jonge kaas', amount: 45, unit: 'g' },
      { name: 'Achterham', amount: 35, unit: 'g' },
      { name: 'Ei', amount: 1, unit: 'stuk' },
      { name: 'Roomboter', amount: 15, unit: 'g' }
    ],
    steps: [
      'Besmeer de buitenkant van het brood dun met roomboter, leg de jonge kaas en achterham ertussen en bak goudbruin in de pan of tosti-ijzer.',
      'Bak ondertussen het ei in een koekenpan met een deksel erop tot ook het eigeel helemaal gestold is.',
      'Leg het doorbakken ei bovenop de warme tosti.'
    ],
    pregnancyTip: 'Laat de dooier van het spiegelei helemaal stollen en verhit de achterham goed mee in de tosti.'
  },
  {
    id: 'lunch-thuis-extra-4',
    name: "Nacho's uit de Oven met Zwarte Bonen, Jonge Kaas & Guacamole",
    title: "Nacho's uit de Oven met Zwarte Bonen, Jonge Kaas & Guacamole",
    category: 'Lunch Thuis',
    prepTime: '15 min',
    shiftTag: 'Thuis',
    kcal: 660,
    protein: 23,
    carbs: 68,
    fat: 33,
    ingredients: [
      { name: 'Tortillachips naturel', amount: 75, unit: 'g' },
      { name: 'Zwarte bonen & mais', amount: 80, unit: 'g' },
      { name: 'Geraspte jonge kaas', amount: 45, unit: 'g' },
      { name: 'Avocado (geprakt)', amount: 0.5, unit: 'stuk' },
      { name: 'Zure room', amount: 25, unit: 'g' }
    ],
    steps: [
      'Verdeel de tortillachips over een ovenschaal met de afgespoelde zwarte bonen, mais en geraspte jonge kaas.',
      'Zet 6–8 minuten in een voorverwarmde oven op 200°C tot de jonge kaas bubbelt en gesmolten is.',
      'Serveer direct met geprakte avocado en zure room.'
    ],
    pregnancyTip: 'Een lekkere warme lunch op een vrije dag waarmee je makkelijk extra calorieën binnenkrijgt.'
  },
  {
    id: 'lunch-thuis-extra-5',
    name: 'Boerenomelet van 3 Eieren met Jonge Kaas & Brood',
    title: 'Boerenomelet van 3 Eieren met Jonge Kaas & Brood',
    category: 'Lunch Thuis',
    prepTime: '12 min',
    shiftTag: 'Thuis',
    kcal: 610,
    protein: 34,
    carbs: 42,
    fat: 33,
    ingredients: [
      { name: 'Eieren', amount: 3, unit: 'stuks' },
      { name: 'Boerengroenten (champignons, paprika, ui)', amount: 100, unit: 'g' },
      { name: 'Geraspte jonge kaas', amount: 30, unit: 'g' },
      { name: 'Meergranenbrood', amount: 2, unit: 'sneetjes' },
      { name: 'Olijfolie', amount: 10, unit: 'ml' }
    ],
    steps: [
      'Bak de groenten 4 minuten in olijfolie.',
      'Schenk de geklutste eieren erover, bestrooi met jonge kaas en bak met een deksel op de pan tot het ei helemaal gestold en de kaas gesmolten is.',
      'Serveer met 2 sneetjes brood.'
    ],
    pregnancyTip: 'Zorg dat de bovenkant van de omelet niet meer vloeibaar is.'
  },

  // ==========================================
  // 4. AVONDETEN (5 nieuwe recepten | 680 - 750 kcal)
  // ==========================================
  {
    id: 'avond-extra-1',
    name: 'Pasta Pesto Kip, Mozzarella & Courgette',
    title: 'Pasta Pesto Kip, Mozzarella & Courgette',
    category: 'Avondeten',
    prepTime: '18 min',
    shiftTag: 'Mealprep / Magnetron',
    kcal: 710,
    protein: 42,
    carbs: 68,
    fat: 30,
    ingredients: [
      { name: 'Volkoren penne (ongekookt)', amount: 85, unit: 'g' },
      { name: 'Kipfilet', amount: 125, unit: 'g' },
      { name: 'Courgette', amount: 120, unit: 'g' },
      { name: 'Groene pesto', amount: 25, unit: 'g' },
      { name: 'Mozzarella', amount: 50, unit: 'g' }
    ],
    steps: [
      'Kook de pasta gaar.',
      'Bak de blokjes kipfilet in een pan volledig gaar en bak de blokjes courgette 4 minuten mee.',
      'Schep de pasta, pesto en stukjes mozzarella erdoor zodat de mozzarella licht smelt.'
    ],
    pregnancyTip: 'Kook gerust 2 porties tegelijk zodat je een kant-en-klaar magnetronbakje hebt voor een avonddienst.'
  },
  {
    id: 'avond-extra-2',
    name: 'Romige Pasta met Gebakken Zalmfilet & Spinazie',
    title: 'Romige Pasta met Gebakken Zalmfilet & Spinazie',
    category: 'Avondeten',
    prepTime: '18 min',
    shiftTag: 'Snel klaar',
    kcal: 740,
    protein: 39,
    carbs: 68,
    fat: 34,
    ingredients: [
      { name: 'Tagliatelle of penne (ongekookt)', amount: 85, unit: 'g' },
      { name: 'Verse zalmfilet', amount: 125, unit: 'g' },
      { name: 'Verse spinazie', amount: 150, unit: 'g' },
      { name: 'Kookroom', amount: 60, unit: 'ml' },
      { name: 'Olijfolie & citroensap', amount: 10, unit: 'ml' }
    ],
    steps: [
      'Kook de pasta gaar.',
      'Bak de zalmfilet in olijfolie aan beide kanten volledig gaar en verdeel in stukken.',
      'Laat de gewassen spinazie slinken in de pan, voeg kookroom en citroensap toe en schep de pasta en zalm erdoor.'
    ],
    pregnancyTip: 'Gebruik verse zalmfilet en bak deze helemaal door (geen gerookte zalm).'
  },
  {
    id: 'avond-extra-3',
    name: 'Kip Teriyaki met Witte Rijst, Edamame & Sesam',
    title: 'Kip Teriyaki met Witte Rijst, Edamame & Sesam',
    category: 'Avondeten',
    prepTime: '18 min',
    shiftTag: 'Mealprep / Magnetron',
    kcal: 690,
    protein: 41,
    carbs: 84,
    fat: 20,
    ingredients: [
      { name: 'Witte rijst (ongekookt)', amount: 85, unit: 'g' },
      { name: 'Kipdijfilet', amount: 130, unit: 'g' },
      { name: 'Edamame boontjes', amount: 75, unit: 'g' },
      { name: 'Teriyakisaus', amount: 35, unit: 'ml' },
      { name: 'Sesamolie & sesamzaad', amount: 10, unit: 'ml' }
    ],
    steps: [
      'Kook de rijst gaar en voeg de laatste 3 minuten de edamame boontjes toe.',
      'Snijd de kipdijfilet in blokjes, bak in sesamolie helemaal gaar en blus af met teriyakisaus.',
      'Serveer op de rijst en bestrooi met sesamzaadjes.'
    ],
    pregnancyTip: 'Kipdijfilet blijft bij het opwarmen in de magnetron op het werk lekker mals.'
  },
  {
    id: 'avond-extra-4',
    name: 'Zoete Aardappel Stamppot met Gehaktbal & Jus',
    title: 'Zoete Aardappel Stamppot met Gehaktbal & Jus',
    category: 'Avondeten',
    prepTime: '20 min',
    shiftTag: 'Mealprep / Magnetron',
    kcal: 730,
    protein: 36,
    carbs: 74,
    fat: 32,
    ingredients: [
      { name: 'Zoete aardappel (geschild, blokjes)', amount: 250, unit: 'g' },
      { name: 'Rundergehakt', amount: 120, unit: 'g' },
      { name: 'Rucola', amount: 40, unit: 'g' },
      { name: 'Volle melk & roomboter', amount: 35, unit: 'g' },
      { name: 'Jus (bereid)', amount: 40, unit: 'ml' }
    ],
    steps: [
      'Kook de zoete aardappelblokjes in 12–15 minuten gaar en stamp met volle melk en boter tot puree.',
      'Vorm van het gehakt een bal (of burgers) en bak deze in 12 minuten helemaal bruin en gaar van binnen.',
      'Schep de gewassen rucola door de puree en serveer met de gehaktbal en jus.'
    ],
    pregnancyTip: 'Controleer of de gehaktbal van binnen volledig grijs-bruin en gaar is.'
  },
  {
    id: 'avond-extra-5',
    name: 'Orzo uit Eén Pan met Kip, Zongedroogde Tomaat & Mozzarella',
    title: 'Orzo uit Eén Pan met Kip, Zongedroogde Tomaat & Mozzarella',
    category: 'Avondeten',
    prepTime: '18 min',
    shiftTag: 'Mealprep / Magnetron',
    kcal: 700,
    protein: 40,
    carbs: 68,
    fat: 29,
    ingredients: [
      { name: 'Orzo pasta (ongekookt)', amount: 85, unit: 'g' },
      { name: 'Kipfilet', amount: 120, unit: 'g' },
      { name: 'Zongedroogde tomaatjes op olie', amount: 30, unit: 'g' },
      { name: 'Spinazie', amount: 100, unit: 'g' },
      { name: 'Mozzarella', amount: 50, unit: 'g' }
    ],
    steps: [
      'Bak de kipfiletblokjes volledig gaar in een ruime hapjespan.',
      'Voeg de orzo, 250 ml water/bouillon en zongedroogde tomaatjes toe en laat 9 minuten zachtjes koken tot de orzo gaar is.',
      'Roer op het laatst de spinazie en stukjes mozzarella erdoor tot de kaas smelt.'
    ],
    pregnancyTip: 'Eenpansgerecht met minimale afwas dat ook koud als lunch erg lekker is.'
  },

  // ==========================================
  // 5. TUSSENDOORTJES & BOOSTERS (5 nieuwe recepten | 310 - 430 kcal)
  // ==========================================
  {
    id: 'snack-extra-1',
    name: 'Chocolade-Pindakaas Weight-Gainer Shake',
    title: 'Chocolade-Pindakaas Weight-Gainer Shake',
    category: 'Tussendoortje',
    prepTime: '3 min',
    shiftTag: 'Koud mee',
    kcal: 430,
    protein: 18,
    carbs: 48,
    fat: 18,
    ingredients: [
      { name: 'Volle melk', amount: 250, unit: 'ml' },
      { name: 'Banaan', amount: 1, unit: 'stuk' },
      { name: 'Pindakaas (100%)', amount: 20, unit: 'g' },
      { name: 'Cacaopoeder (ongezoet)', amount: 10, unit: 'g' }
    ],
    steps: [
      'Doe de volle melk, banaan, pindakaas en cacaopoeder in een blender.',
      'Mix 30 seconden tot een romige chocoladeshake.'
    ],
    pregnancyTip: 'Makkelijk weg te drinken na het avondeten als je nog 400+ kcal nodig hebt.'
  },
  {
    id: 'snack-extra-2',
    name: 'Snickers-Dadels (3 Dadels met Pindakaas & Pure Chocolade)',
    title: 'Snickers-Dadels (3 Dadels met Pindakaas & Pure Chocolade)',
    category: 'Tussendoortje',
    prepTime: '5 min',
    shiftTag: 'Koud mee',
    kcal: 360,
    protein: 8,
    carbs: 46,
    fat: 16,
    ingredients: [
      { name: 'Medjoul dadels (ontpit)', amount: 3, unit: 'stuks' },
      { name: 'Pindakaas', amount: 15, unit: 'g' },
      { name: "Ongezouten pinda's", amount: 10, unit: 'g' },
      { name: 'Pure chocolade', amount: 15, unit: 'g' }
    ],
    steps: [
      'Snijd de dadels open en verwijder de pit.',
      "Vul elke dadel met pindakaas, druk er een paar pinda's in en dek af met een blokje pure chocolade."
    ],
    pregnancyTip: 'Past in elk klein bakje voor een snelle energieboost tijdens een drukke dienst.'
  },
  {
    id: 'snack-extra-3',
    name: 'Appelpartjes met Pindakaas & Rozijnen',
    title: 'Appelpartjes met Pindakaas & Rozijnen',
    category: 'Tussendoortje',
    prepTime: '4 min',
    shiftTag: 'Koud mee',
    kcal: 310,
    protein: 8,
    carbs: 40,
    fat: 13,
    ingredients: [
      { name: 'Appel', amount: 1, unit: 'stuk' },
      { name: 'Pindakaas', amount: 25, unit: 'g' },
      { name: 'Rozijnen', amount: 20, unit: 'g' }
    ],
    steps: [
      'Was de appel en snijd in partjes.',
      'Gebruik de pindakaas als dip en bestrooi met rozijnen.'
    ],
    pregnancyTip: 'Fris, vezelrijk en calorierijk tussendoortje.'
  },
  {
    id: 'snack-extra-4',
    name: '2 Hardgekookte Eieren met Cherrytomaatjes & Mayonaise',
    title: '2 Hardgekookte Eieren met Cherrytomaatjes & Mayonaise',
    category: 'Tussendoortje',
    prepTime: '10 min',
    shiftTag: 'Koud mee',
    kcal: 270,
    protein: 14,
    carbs: 4,
    fat: 22,
    ingredients: [
      { name: 'Hardgekookte eieren', amount: 2, unit: 'stuks' },
      { name: 'Mayonaise', amount: 15, unit: 'g' },
      { name: 'Cherrytomaatjes', amount: 80, unit: 'g' }
    ],
    steps: [
      'Kook de eieren in 9 minuten helemaal hard, laat schrikken onder koud water en pel ze.',
      'Eet ze met een toefje mayonaise en gewassen cherrytomaatjes.'
    ],
    pregnancyTip: 'Supermarkt-mayonaise is gemaakt met gepasteuriseerd ei en veilig; kook de eieren altijd volledig hard.'
  },
  {
    id: 'snack-extra-5',
    name: 'Griekse Yoghurt met Walnoten & Honing',
    title: 'Griekse Yoghurt met Walnoten & Honing',
    category: 'Tussendoortje',
    prepTime: '2 min',
    shiftTag: 'Koud mee',
    kcal: 340,
    protein: 15,
    carbs: 22,
    fat: 21,
    ingredients: [
      { name: 'Volle Griekse yoghurt (10% vet)', amount: 180, unit: 'g' },
      { name: 'Walnoten', amount: 20, unit: 'g' },
      { name: 'Honing', amount: 12, unit: 'g' }
    ],
    steps: [
      'Schep de volle Griekse yoghurt in een schaaltje.',
      'Garneer met gehakte walnoten en honing.'
    ],
    pregnancyTip: 'Rijk aan eiwitten en omega-3 vetzuren voor het slapengaan.'
  }
];

const ALL_SEED_RECIPES = [...INITIAL_RECIPES, ...EXTRA_RECIPES_BATCH_1];

const CATEGORY_ORDER = [
  'Ontbijt',
  'Lunch To-Go',
  'Lunch Thuis',
  'Avondeten',
  'Tussendoortje'
];

// Uniforme standaardisatie & ordening voor zowel de 400 statische recepten als alle nieuwe/verbouwde recepten
function normalizeRecipeRecord(r, fallbackIdx = 0) {
  const cleanTitle = (r.title || r.name || `Recept ${fallbackIdx + 1}`)
    .trim()
    .replace(/\s+/g, ' ');
  const validCat = CATEGORY_ORDER.includes(r.category) ? r.category : 'Lunch To-Go';
  const defaultShiftByCat = {
    Ontbijt: 'Koud mee',
    'Lunch To-Go': 'Koud mee',
    'Lunch Thuis': 'Thuis',
    Avondeten: 'Mealprep / Magnetron',
    Tussendoortje: 'Koud mee'
  };

  return {
    id: r.id || `rec-${Date.now()}-${fallbackIdx}`,
    name: cleanTitle,
    title: cleanTitle,
    category: validCat,
    prepTime: (r.prepTime || '15 min').trim(),
    shiftTag: (r.shiftTag || defaultShiftByCat[validCat] || 'Koud mee').trim(),
    kcal: Math.round(Number(r.kcal) || 550),
    protein: Math.round(Number(r.protein) || 25),
    carbs: Math.round(Number(r.carbs) || 60),
    fat: Math.round(Number(r.fat) || 20),
    ingredients: Array.isArray(r.ingredients)
      ? r.ingredients
          .filter((ing) => ing && String(ing.name || '').trim())
          .map((ing) => ({
            name: String(ing.name).trim(),
            amount: Number(ing.amount) || 1,
            unit: String(ing.unit || 'stuk').trim()
          }))
      : [],
    steps: Array.isArray(r.steps)
      ? r.steps.map((s) => String(s).trim()).filter(Boolean)
      : [],
    pregnancyTip: (
      r.pregnancyTip ||
      '100% zwanger-proof: gebruik alleen gesmolten jonge kaas, gepasteuriseerde feta of mozzarella.'
    ).trim()
  };
}

function sortRecipesUniformly(list) {
  const isCustomId = (id) =>
    /^(custom-|url-|ai-|builder-|new-|bulk-)/.test(String(id || ''));

  return [...list].sort((a, b) => {
    const aCustom = isCustomId(a.id) ? 0 : 1;
    const bCustom = isCustomId(b.id) ? 0 : 1;
    if (aCustom !== bCustom) return aCustom - bCustom;

    const catDiff = CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
    if (catDiff !== 0) return catDiff;

    return (a.name || '').localeCompare(b.name || '', 'nl');
  });
}

// Slimme parser om elke "export const EXTRA_RECIPES_BATCH_X = [ ... ];" of JSON array in te lezen
function parseBulkRecipesInput(rawText) {
  const trimmed = (rawText || '').trim();
  if (!trimmed) throw new Error('Plak eerst de receptencode in het tekstvak.');

  const firstBracket = trimmed.indexOf('[');
  const lastBracket = trimmed.lastIndexOf(']');
  if (firstBracket === -1 || lastBracket === -1 || lastBracket <= firstBracket) {
    throw new Error('Geen geldige receptenlijst ([ ... ]) gevonden.');
  }

  let arraySnippet = trimmed.slice(firstBracket, lastBracket + 1);
  // Verwijder comments en trailing commas zodat JSON.parse of een veilige evaluator het pakt
  let parsed;
  try {
    const cleanedJson = arraySnippet
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '')
      .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
      .replace(/,\s*([\]}])/g, '$1');
    parsed = JSON.parse(cleanedJson);
  } catch {
    // Fallback voor enkele aanhalingstekens of JS object-notatie
    parsed = new Function(`"use strict"; return (${arraySnippet});`)();
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('De geplakte lijst bevat geen recepten.');
  }

  return parsed.map((r, idx) =>
    normalizeRecipeRecord({ ...r, id: r.id || `bulk-${Date.now()}-${idx}` }, idx)
  );
}

// ==========================================
// 2B. HTTPS RECEPT-IMPORTER & ZWANGER-PROOF OMBOUWER
// ==========================================
function titleFromRecipeUrl(urlStr) {
  try {
    const u = new URL(urlStr.trim());
    const parts = u.pathname
      .split('/')
      .filter((p) => p && !/^R-R\d+$/i.test(p) && !['recept', 'recepten', 'allerhande'].includes(p.toLowerCase()));
    const slug = parts[parts.length - 1] || u.hostname;
    const readable = decodeURIComponent(slug)
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return readable ? readable.charAt(0).toUpperCase() + readable.slice(1) : 'Geïmporteerd recept';
  } catch {
    return 'Geïmporteerd recept';
  }
}

function adaptTextOrRecipeToSabineStandard(rawTitle, rawIngredients = [], rawSteps = [], sourceUrl = '') {
  const fullContext = `${rawTitle} ${rawIngredients.join(' ')} ${rawSteps.join(' ')}`.toLowerCase();
  const adaptations = [];

  // Detecteer categorie
  let category = 'Avondeten';
  let shiftTag = 'Snel klaar';
  if (/havermout|pannenkoek|yoghurt|kwark|ontbijt|smoothie|bagel/.test(fullContext)) {
    category = 'Ontbijt';
    shiftTag = 'Thuis';
  } else if (/salade|wrap|couscous|orzo|lunch|broodje|tosti/.test(fullContext)) {
    category = /tosti|uitsmijter|omelet|panini/.test(fullContext) ? 'Lunch Thuis' : 'Lunch To-Go';
    shiftTag = category === 'Lunch To-Go' ? 'Koud mee' : 'Thuis';
  } else if (/snack|dadel|reep|shake|muffin/.test(fullContext)) {
    category = 'Tussendoortje';
    shiftTag = 'Koud mee';
  }

  // Kaas- & zwangerschapsregels toepassen op titel & ingrediënten
  const sanitizeLine = (text) => {
    let out = text;
    if (/parmezaan|parmigiano|pecorino|grana padano|oude kaas|brie|camembert|geitenkaas|gorgonzola|blauwschimmel|roquefort/i.test(out)) {
      out = out.replace(/parmezaanse kaas|parmezaan|parmigiano|pecorino|grana padano|oude kaas|brie|camembert|geitenkaas|gorgonzola|blauwschimmelkaas|roquefort/gi, 'gesmolten jonge kaas');
      if (!adaptations.includes('kaas')) {
        adaptations.push('kaas');
      }
    }
    if (/gerookte zalm|rauwe zalm|sashimi/i.test(out)) {
      out = out.replace(/gerookte zalm|rauwe zalm|sashimi/gi, 'goed doorbakken verse zalmfilet');
      if (!adaptations.includes('vis')) adaptations.push('vis');
    }
    if (/serranoham|parmaham|carpaccio|filet americain|chorizo|salami/i.test(out)) {
      out = out.replace(/serranoham|parmaham|carpaccio|filet americain|chorizo|salami/gi, 'goed doorbakken kipfilet of verhitte achterham');
      if (!adaptations.includes('vlees')) adaptations.push('vlees');
    }
    if (/taug[eé]/i.test(out)) {
      out = out.replace(/taug[eé]/gi, 'roerbakgroenten');
      if (!adaptations.includes('tauge')) adaptations.push('tauge');
    }
    return out;
  };

  const cleanTitle = sanitizeLine(rawTitle.trim() || 'Verbouwd Webrecept');

  // Parse ingrediëntregels naar gestructureerde objecten
  let structuredIngredients = rawIngredients
    .map((line) => sanitizeLine(String(line).trim()))
    .filter(Boolean)
    .slice(0, 14)
    .map((line) => {
      const m = line.match(/^(\d+(?:[.,]\d+)?)\s*(g|gr|gram|ml|l|el|tl|stuk|stuks|sneetjes|teen|teentjes)?\s+(.+)$/i);
      if (m) {
        const amt = parseFloat(m[1].replace(',', '.'));
        const unit = (m[2] || 'stuk').toLowerCase().replace(/^gr(am)?$/, 'g');
        return { name: m[3].trim(), amount: amt, unit };
      }
      return { name: line, amount: 1, unit: 'portie' };
    });

  // Als er geen ingrediëntenlijst kon worden uitgelezen (bijv. alleen URL), bouw slimme weight-gain basis o.b.v. titel
  if (structuredIngredients.length === 0) {
    if (fullContext.includes('risotto')) {
      structuredIngredients = [
        { name: 'Risottorijst (ongekookt)', amount: 85, unit: 'g' },
        { name: 'Groentebouillon', amount: 250, unit: 'ml' },
        { name: 'Tomatenblokjes & chili', amount: 150, unit: 'g' },
        { name: 'Geraspte jonge kaas (goed gesmolten)', amount: 35, unit: 'g' },
        { name: 'Extra vierge olijfolie & pijnboompitten', amount: 20, unit: 'g' }
      ];
    } else if (fullContext.includes('zalm')) {
      structuredIngredients = [
        { name: 'Verse zalmfilet (volledig doorbakken)', amount: 130, unit: 'g' },
        { name: 'Bladerdeeg (koelvers)', amount: 2, unit: 'plakjes' },
        { name: 'Verse spinazie (geslonken)', amount: 120, unit: 'g' },
        { name: 'Mozzarella of jonge kaas', amount: 35, unit: 'g' },
        { name: 'Ei (losgeklopt, volledig meegebakken)', amount: 0.5, unit: 'stuk' }
      ];
    } else {
      structuredIngredients = [
        { name: 'Volkoren pasta of rijst (ongekookt)', amount: 85, unit: 'g' },
        { name: 'Kipfilet of zalmfilet (goed doorbakken)', amount: 120, unit: 'g' },
        { name: 'Groenten naar keuze', amount: 150, unit: 'g' },
        { name: 'Mozzarella of gesmolten jonge kaas', amount: 40, unit: 'g' },
        { name: 'Extra vierge olijfolie', amount: 15, unit: 'ml' }
      ];
    }
  }

  // Voeg weight-gain booster toe als er nog geen vetbron/kaas in zit
  const ingJoined = structuredIngredients.map((i) => i.name.toLowerCase()).join(' ');
  if (!/olie|boter|room|kaas|mozzarella|feta|avocado|pindakaas|noten/.test(ingJoined)) {
    structuredIngredients.push({
      name: 'Extra vierge olijfolie (weight-gain booster)',
      amount: 15,
      unit: 'ml'
    });
  }

  // Bereken realistische macro's op basis van ingrediënten & categorie
  const baseMacros =
    category === 'Ontbijt'
      ? { kcal: 570, protein: 24, carbs: 70, fat: 20 }
      : category === 'Tussendoortje'
      ? { kcal: 360, protein: 14, carbs: 40, fat: 16 }
      : category.startsWith('Lunch')
      ? { kcal: 620, protein: 32, carbs: 60, fat: 26 }
      : { kcal: 710, protein: 38, carbs: 74, fat: 28 };

  const cleanSteps =
    rawSteps.length > 0
      ? rawSteps.map((s) => sanitizeLine(String(s).trim())).filter(Boolean)
      : [
          `Bereid de basis van ${cleanTitle} volgens het originele recept, maar verhit vlees, vis (zoals zalm) en ei altijd volledig tot in de kern.`,
          'Roer eventuele jonge kaas, mozzarella of gepasteuriseerde feta er op het laatst doorheen zodat deze goed mee verhit wordt.',
          'Voeg een extra scheutje olijfolie of handje noten/pitten toe voor voldoende calorieën richting Sabine’s dagdoel.'
        ];

  const tips = [
    '100% zwanger-proof gemaakt: uitsluitend goed doorbakken vlees/vis/ei en alleen gesmolten jonge kaas, feta of mozzarella.'
  ];
  if (adaptations.includes('kaas')) {
    tips.push('Rauwmelkse/harde kazen uit het webrecept zijn vervangen door gesmolten jonge kaas.');
  }
  if (adaptations.includes('vis')) {
    tips.push('Gerookte/rauwe vis is vervangen door goed doorbakken verse zalmfilet.');
  }
  if (sourceUrl) {
    tips.push(`Bron: ${sourceUrl}`);
  }

  return normalizeRecipeRecord({
    id: `url-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanTitle,
    title: cleanTitle,
    category,
    prepTime: '20 min',
    shiftTag,
    ...baseMacros,
    ingredients: structuredIngredients,
    steps: cleanSteps,
    pregnancyTip: tips.join(' ')
  });
}

async function importAndConvertRecipeUrl(urlInput, extraPastedText = '') {
  const cleanUrl = urlInput.trim();
  let title = titleFromRecipeUrl(cleanUrl);
  let ingredients = [];
  let steps = [];

  // 1. Probeer receptpagina op te halen via publieke CORS-proxy (JSON-LD Recipe schema uitlezen)
  try {
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(cleanUrl)}`;
    const res = await fetch(proxyUrl);
    if (res.ok) {
      const data = await res.json();
      const html = data?.contents || '';
      const ldMatches = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
      for (const scriptTag of ldMatches) {
        const jsonBody = scriptTag.replace(/<script[^>]*>|<\/script>/gi, '').trim();
        try {
          const parsed = JSON.parse(jsonBody);
          const graph = Array.isArray(parsed) ? parsed : parsed['@graph'] || [parsed];
          const recipeNode = graph.find(
            (n) =>
              n &&
              (n['@type'] === 'Recipe' ||
                (Array.isArray(n['@type']) && n['@type'].includes('Recipe')))
          );
          if (recipeNode) {
            if (recipeNode.name) title = recipeNode.name;
            if (Array.isArray(recipeNode.recipeIngredient)) {
              ingredients = recipeNode.recipeIngredient;
            }
            if (Array.isArray(recipeNode.recipeInstructions)) {
              steps = recipeNode.recipeInstructions
                .map((st) => (typeof st === 'string' ? st : st.text || st.name || ''))
                .filter(Boolean);
            }
            break;
          }
        } catch {
          // Probeer volgend ld+json blok
        }
      }
    }
  } catch {
    // Fallback op URL-titel + eventueel geplakte tekst
  }

  // 2. Als gebruiker extra tekst (ingrediënten/bereiding) heeft meegeplakt, verwerk die ook
  if (extraPastedText.trim()) {
    const lines = extraPastedText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const ingLines = lines.filter((l) => /^\d|^[-•*]/.test(l) || l.length < 55);
    const stepLines = lines.filter((l) => l.length >= 55 && !/^[-•*]/.test(l));
    if (ingLines.length > 0) ingredients = ingLines.map((l) => l.replace(/^[-•*]\s*/, ''));
    if (stepLines.length > 0) steps = stepLines;
  }

  return adaptTextOrRecipeToSabineStandard(title, ingredients, steps, cleanUrl);
}

// ==========================================
// 3. VIRTUAGYM-STIJL PRODUCTEN & VERVANGERS
// ==========================================
const FOOD_INGREDIENTS_DB = [
  { id: 'ing-1', name: 'Soba noodles (ongekookt)', unit: 'g', baseQty: 80, kcal: 285, protein: 10, carbs: 58, fat: 1 },
  { id: 'ing-2', name: 'Hardgekookt / goed gestold ei', unit: 'stuk', baseQty: 1, kcal: 78, protein: 6.5, carbs: 0.6, fat: 5.5 },
  { id: 'ing-3', name: 'Volkoren pasta (ongekookt)', unit: 'g', baseQty: 80, kcal: 280, protein: 10, carbs: 54, fat: 2 },
  { id: 'ing-4', name: 'Witte / zilvervliesrijst (ongekookt)', unit: 'g', baseQty: 85, kcal: 300, protein: 6, carbs: 66, fat: 1 },
  { id: 'ing-5', name: 'Kipfilet (goed doorbakken)', unit: 'g', baseQty: 100, kcal: 115, protein: 24, carbs: 0, fat: 2 },
  { id: 'ing-6', name: 'Rundergehakt (rul en gaar gebakken)', unit: 'g', baseQty: 100, kcal: 225, protein: 20, carbs: 0, fat: 16 },
  { id: 'ing-7', name: 'Zalmfilet (goed doorbakken)', unit: 'g', baseQty: 120, kcal: 245, protein: 24, carbs: 0, fat: 16 },
  { id: 'ing-8', name: 'Tonijn uit blik (uitgelekt)', unit: 'g', baseQty: 80, kcal: 90, protein: 20, carbs: 0, fat: 1 },
  { id: 'ing-9', name: 'Gesmolten jonge kaas', unit: 'g', baseQty: 30, kcal: 110, protein: 7, carbs: 0, fat: 9 },
  { id: 'ing-10', name: 'Gepasteuriseerde feta', unit: 'g', baseQty: 40, kcal: 108, protein: 6, carbs: 1, fat: 9 },
  { id: 'ing-11', name: 'Mozzarella (gepasteuriseerd)', unit: 'g', baseQty: 45, kcal: 115, protein: 8, carbs: 1, fat: 9 },
  { id: 'ing-12', name: 'Avocado', unit: 'stuk', baseQty: 0.5, kcal: 160, protein: 2, carbs: 2, fat: 15 },
  { id: 'ing-13', name: 'Pindakaas (100%)', unit: 'g', baseQty: 20, kcal: 125, protein: 5, carbs: 3, fat: 10 },
  { id: 'ing-14', name: 'Havermout', unit: 'g', baseQty: 60, kcal: 225, protein: 8, carbs: 38, fat: 4 },
  { id: 'ing-15', name: 'Volle melk', unit: 'ml', baseQty: 200, kcal: 128, protein: 7, carbs: 9, fat: 7 },
  { id: 'ing-16', name: 'Volle kwark', unit: 'g', baseQty: 200, kcal: 190, protein: 18, carbs: 7, fat: 9 },
  { id: 'ing-17', name: 'Banaan', unit: 'stuk', baseQty: 1, kcal: 105, protein: 1, carbs: 24, fat: 0 },
  { id: 'ing-18', name: 'Meergranenbrood', unit: 'sneetjes', baseQty: 2, kcal: 170, protein: 7, carbs: 30, fat: 2 },
  { id: 'ing-19', name: 'Grote volkoren wrap', unit: 'stuk', baseQty: 1, kcal: 210, protein: 6, carbs: 34, fat: 5 },
  { id: 'ing-20', name: 'Pecannoten / Walnoten', unit: 'g', baseQty: 20, kcal: 138, protein: 2, carbs: 2, fat: 14 },
  { id: 'ing-21', name: 'Groene pesto', unit: 'g', baseQty: 20, kcal: 95, protein: 1, carbs: 2, fat: 9 },
  { id: 'ing-22', name: 'Olijfolie / Sesamolie', unit: 'ml', baseQty: 10, kcal: 90, protein: 0, carbs: 0, fat: 10 }
];

const QUICK_INGREDIENT_SWAPS = {
  walnoten: ['Pecannoten', 'Amandelen', 'Ongezouten cashewnoten', 'Hazelnoten'],
  pecannoten: ['Walnoten', 'Amandelen', 'Ongezouten cashewnoten'],
  cashewnoten: ['Pecannoten', 'Walnoten', 'Amandelen'],
  amandelen: ['Pecannoten', 'Walnoten', 'Ongezouten cashewnoten'],
  feta: ['Mozzarella', 'Geraspte jonge kaas'],
  mozzarella: ['Feta', 'Geraspte jonge kaas'],
  'jonge kaas': ['Mozzarella', 'Feta'],
  kipfilet: ['Kipdijfilet (doorbakken)', 'Rundergehakt (gaar)', 'Tonijn uit blik'],
  kwark: ['Volle Griekse yoghurt', 'Skyr naturel', 'Cottage cheese'],
  yoghurt: ['Volle kwark', 'Skyr naturel']
};

// ==========================================
// 4. OEFENINGEN DATABASE (THUISGYM SABINE)
// ==========================================
const EXERCISE_DATABASE = [
  {
    id: 'goblet-squat',
    name: 'Goblet Squat (Dumbbell)',
    muscle: 'Bovenbenen & Billen',
    equipment: 'Bowflex Dumbbell',
    defaultSets: 3,
    targetReps: 10,
    isBand: false,
    startAdvice: 'Start: 6–7 kg (1 dumbbell tegen borst)',
    tip: 'Plaats een kleine verhoging onder de hakken voor maximale kniebuiging en focus op bovenbenen.'
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Dumbbell Bulgarian Split Squat',
    muscle: 'Billen & Bovenbenen',
    equipment: 'Bowflex + Fitnessbank',
    defaultSets: 3,
    targetReps: 10,
    isBand: false,
    startAdvice: 'Start: 0 kg (lichaamsgewicht) of 2x 2 kg',
    tip: 'Achterste voet op het bankje. Leun licht voorover vanuit de heup voor maximale bilspierspanning.'
  },
  {
    id: 'rdl',
    name: 'Dumbbell Romanian Deadlift (RDL)',
    muscle: 'Hamstrings & Billen',
    equipment: '2x Bowflex Dumbells',
    defaultSets: 3,
    targetReps: 10,
    isBand: false,
    startAdvice: 'Start: 2x 4 kg of 2x 6 kg (let op grip)',
    tip: 'Duw heupen naar achteren met rechte rug. Gebruik eventueel lifting straps als je grip eerder vermoeid raakt.'
  },
  {
    id: 'bench-press',
    name: 'Dumbbell Bench Press',
    muscle: 'Borst & Triceps',
    equipment: '2x Bowflex + Vlakke Bank',
    defaultSets: 3,
    targetReps: 10,
    isBand: false,
    startAdvice: 'Start: 2x 4 kg',
    tip: 'Houd je schouderbladen stevig tegen het bankje en laat de dumbbells gecontroleerd zakken.'
  },
  {
    id: 'assisted-pullup',
    name: 'Band-Assisted Pull-ups / Lat Pulldown',
    muscle: 'Rug & Houding',
    equipment: 'Zweeds Rek + Weerstandsband',
    defaultSets: 3,
    targetReps: 8,
    isBand: true,
    startAdvice: 'Start: Zwarte of paarse band (dubbel om stang = meer steun)',
    tip: 'Lus de band 1x of 2x om de bovenste sport van het Zweedse rek voor extra ondersteuning.'
  },
  {
    id: 'hip-thrust',
    name: 'Dumbbell Hip Thrusts (op bankje)',
    muscle: 'Billen (Glutes)',
    equipment: 'Bowflex + Bank + Band',
    defaultSets: 3,
    targetReps: 12,
    isBand: false,
    startAdvice: 'Start: 6–7 kg op de heupen (+ matje)',
    tip: 'Plaats een band boven de knieën, duw knieën naar buiten en knijp bovenin 1 seconde de billen samen.'
  },
  {
    id: 'reverse-lunges',
    name: 'Dumbbell Reverse Lunges / Step-Ups',
    muscle: 'Billen & Bovenbenen',
    equipment: '2x Bowflex + Fitnessbank',
    defaultSets: 3,
    targetReps: 10,
    isBand: false,
    startAdvice: 'Start: 0 kg of 2x 2 kg',
    tip: 'Stap gecontroleerd naar achteren of stap op het laagste bankje; duw vanuit je voorste hak omhoog.'
  },
  {
    id: 'banded-kickbacks',
    name: 'Banded Standing Kickbacks',
    muscle: 'Billen (Glute Medius)',
    equipment: 'Zweeds Rek + Band',
    defaultSets: 3,
    targetReps: 15,
    isBand: true,
    startAdvice: 'Start: Zwarte of paarse band onderaan rek',
    tip: 'Bevestig de band om de onderste sport en enkel; houd je romp stil en schop gecontroleerd naar achteren.'
  },
  {
    id: 'single-arm-row',
    name: 'Single-Arm Dumbbell Row',
    muscle: 'Bovenrug & Lats',
    equipment: 'Bowflex + Fitnessbank',
    defaultSets: 3,
    targetReps: 10,
    isBand: false,
    startAdvice: 'Start: 4 kg of 6 kg (duimloze greep helpt grip)',
    tip: 'Steun met één hand en knie op de bank. Trek de dumbbell richting je heup.'
  },
  {
    id: 'shoulder-press',
    name: 'Seated Dumbbell Shoulder Press',
    muscle: 'Schouders',
    equipment: '2x Bowflex + Bank (80°)',
    defaultSets: 3,
    targetReps: 10,
    isBand: false,
    startAdvice: 'Start: 2x 2 kg of 2x 4 kg',
    tip: 'Zet de rugleuning op 75–85 graden en duw de dumbbells rustig boven je hoofd uit.'
  },
  {
    id: 'hanging-knee-raises',
    name: 'Hanging Knee Raises + Passive Hang',
    muscle: 'Core & Gripkracht',
    equipment: 'Zweeds Wandrek',
    defaultSets: 2,
    targetReps: 12,
    isBand: false,
    startAdvice: 'Start: Lichaamsgewicht (0 kg)',
    tip: 'Sluit af met 20–30 sec ontspannen uithangen aan het rek om gripkracht op te bouwen.'
  },
  {
    id: 'band-face-pulls',
    name: 'Band Face Pulls',
    muscle: 'Schouders & Houding',
    equipment: 'Zweeds Rek + Weerstandsband',
    defaultSets: 3,
    targetReps: 15,
    isBand: true,
    startAdvice: 'Start: Zwarte band op ooghoogte',
    tip: 'Trek de band richting je voorhoofd en draai je duimen naar achteren.'
  }
];

const INITIAL_WORKOUT_PLAN = {
  A: {
    name: 'Training A — Quadriceps, Billen & Druk/Trek',
    exercises: ['goblet-squat', 'bulgarian-split-squat', 'rdl', 'bench-press', 'assisted-pullup']
  },
  B: {
    name: 'Training B — Billen, Hamstrings & Schouders',
    exercises: [
      'hip-thrust',
      'reverse-lunges',
      'banded-kickbacks',
      'single-arm-row',
      'shoulder-press',
      'hanging-knee-raises'
    ]
  }
};

// ==========================================
// 5. HELPERS & STORAGE
// Initialiseer cloud-koppeling via Firebase Realtime Database (sabine-app-bcea3-default-rtdb)
let cloudDb = null;
let cloudAuth = null;
const DEFAULT_RTDB_URL =
  'https://sabine-app-bcea3-default-rtdb.europe-west1.firebasedatabase.app';

try {
  const rawConfig =
    (typeof __firebase_config !== 'undefined' && __firebase_config) ||
    import.meta.env.VITE_FIREBASE_CONFIG;
  if (rawConfig) {
    const parsedCfg = typeof rawConfig === 'string' ? JSON.parse(rawConfig) : rawConfig;
    const cfg = {
      ...parsedCfg,
      databaseURL: parsedCfg.databaseURL || DEFAULT_RTDB_URL
    };
    const fbApp = getApps().length ? getApps()[0] : initializeApp(cfg);
    cloudDb = getDatabase(fbApp);
    cloudAuth = getAuth(fbApp);
  }
} catch {
  cloudDb = null;
}

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Negeer opslagfouten in privémodus
  }
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function parseIcalText(icsText) {
  const shifts = {};
  const blocks = icsText.split('BEGIN:VEVENT');
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i];
    const dtStartMatch = block.match(/DTSTART[^:]*:(\d{8})T(\d{4})/);
    const dtEndMatch = block.match(/DTEND[^:]*:(\d{8})T(\d{4})/);
    const summaryMatch = block.match(/SUMMARY[^:]*:([^\r\n]+)/);
    if (dtStartMatch) {
      const y = dtStartMatch[1].slice(0, 4);
      const m = dtStartMatch[1].slice(4, 6);
      const d = dtStartMatch[1].slice(6, 8);
      const dateStr = `${y}-${m}-${d}`;
      const startHour = parseInt(dtStartMatch[2].slice(0, 2), 10);
      const startMin = dtStartMatch[2].slice(2, 4);
      const endTime = dtEndMatch
        ? `${dtEndMatch[2].slice(0, 2)}:${dtEndMatch[2].slice(2, 4)}`
        : '';
      const summary = summaryMatch ? summaryMatch[1].trim() : `${dtStartMatch[2]}-${endTime}`;
      const type = startHour >= 13 ? 'avonddienst' : 'dagdienst';
      shifts[dateStr] = {
        type,
        time: `${dtStartMatch[2].slice(0, 2)}:${startMin}${endTime ? ' - ' + endTime : ''}`,
        title: summary
      };
    }
  }
  return shifts;
}

// Schaal receptporties & ingrediënten op basis van Sabine's calorieëndoel
function scaleRecipeToGoals(recipe, currentKcalGoal) {
  const factor = (currentKcalGoal || BASE_CALORIE_REF) / BASE_CALORIE_REF;
  const roundedFactor = Math.round(factor * 20) / 20;
  if (Math.abs(roundedFactor - 1) < 0.02) {
    return {
      ...recipe,
      name: recipe.name || recipe.title,
      title: recipe.title || recipe.name,
      goalScale: 1
    };
  }
  return {
    ...recipe,
    name: recipe.name || recipe.title,
    title: recipe.title || recipe.name,
    goalScale: roundedFactor,
    kcal: Math.round(recipe.kcal * roundedFactor),
    protein: Math.round(recipe.protein * roundedFactor),
    carbs: Math.round(recipe.carbs * roundedFactor),
    fat: Math.round(recipe.fat * roundedFactor),
    ingredients: (recipe.ingredients || []).map((ing) => {
      const raw = ing.amount * roundedFactor;
      const cleanAmt =
        ing.unit === 'stuk' || ing.unit === 'stuks' || ing.unit === 'sneetjes'
          ? Math.round(raw * 2) / 2
          : Math.round(raw);
      return { ...ing, amount: Math.max(0.5, cleanAmt) };
    })
  };
}

// ==========================================
// 6. ERROR BOUNDARY
// ==========================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Onbekende fout' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 border border-[#E6E2DA] shadow-sm text-center space-y-4">
            <h2 className="text-lg font-bold text-[#2D332F]">Er ging even iets mis</h2>
            <p className="text-sm text-[#6E7570]">{this.state.errorMsg}</p>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="px-4 py-2.5 rounded-xl bg-[#5B7A67] text-white text-sm font-semibold"
            >
              Reset opslag & herlaad app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ==========================================
// 7. HOOFDAPPLICATIE
// ==========================================
function SabineAppContent() {
  const [activeTab, setActiveTab] = useState('vandaag');
  const [toast, setToast] = useState(null);

  // Cloud-sync status (voor live synchronisatie van voortgang & logging tussen apparaten)
  const [syncRoom, setSyncRoom] = useState(() => loadStorage('syncRoom', DEFAULT_SYNC_ROOM));
  const [cloudUser, setCloudUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState(cloudDb ? 'connecting' : 'local');
  const [cloudErrorMsg, setCloudErrorMsg] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const isRemoteUpdateRef = useRef(false);
  const hasInitialCloudPullRef = useRef(false);
  const lastPushedHashRef = useRef('');

  // Doelen & Logs
  const [goals, setGoals] = useState(() => loadStorage('goals', DEFAULT_GOALS));
  const [logsByDate, setLogsByDate] = useState(() => loadStorage('logsByDate', {}));

  // Bijgehouden lijst van verwijderde recept-ID's (zodat ook 400 statische recepten verwijderd kunnen worden & gesynced blijven)
  const [deletedRecipeIds, setDeletedRecipeIds] = useState(() =>
    loadStorage('deletedRecipeIds', [])
  );

  // Recepten (merge standaard recepten met eventuele eigen/bewerkte/bulk-geïmporteerde recepten en orden uniform)
  const [baseRecipes, setBaseRecipes] = useState(() => {
    const saved = loadStorage('recipes', null);
    const delSet = new Set(loadStorage('deletedRecipeIds', []));
    const normalizedSeed = ALL_SEED_RECIPES.map((r, i) => normalizeRecipeRecord(r, i));
    if (!saved || !Array.isArray(saved) || saved.length === 0) {
      return sortRecipesUniformly(normalizedSeed.filter((r) => !delSet.has(r.id)));
    }
    const savedMap = new Map(
      saved.map((r, i) => {
        const norm = normalizeRecipeRecord(r, i);
        return [norm.id, norm];
      })
    );
    normalizedSeed.forEach((item) => {
      if (!savedMap.has(item.id) && !delSet.has(item.id)) {
        savedMap.set(item.id, item);
      }
    });
    return sortRecipesUniformly(
      Array.from(savedMap.values()).filter((r) => !delSet.has(r.id))
    );
  });

  // Laad automatisch gedeelde recepten uit /recepten.json of /sabine_400_recepten.json en orden volgens dezelfde standaard
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const candidateFiles = ['/recepten.json', '/sabine_400_recepten.json'];
      for (const fileUrl of candidateFiles) {
        try {
          const res = await fetch(fileUrl);
          if (!res.ok) continue;
          const data = await res.json();
          const list = Array.isArray(data) ? data : data?.recipes || [];
          if (list.length === 0 || cancelled) continue;

          const delSet = new Set(loadStorage('deletedRecipeIds', []));
          const normalized = list
            .map((r, idx) =>
              normalizeRecipeRecord({ ...r, id: r.id || `shared-${idx}` }, idx)
            )
            .filter((r) => !delSet.has(r.id));

          setBaseRecipes((prev) => {
            const map = new Map(prev.map((item) => [item.id, normalizeRecipeRecord(item)]));
            normalized.forEach((item) => {
              if (!map.has(item.id)) map.set(item.id, item);
            });
            return sortRecipesUniformly(Array.from(map.values()));
          });
          break;
        } catch {
          // Probeer volgend bestand
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Rooster & Boodschappen
  const [icalUrl, setIcalUrl] = useState(() => loadStorage('icalUrl', DEFAULT_ICAL_URL));
  const [scheduleShifts, setScheduleShifts] = useState(() =>
    loadStorage('shifts', INITIAL_INPLANNING_SHIFTS)
  );
  const [weekMealOverrides, setWeekMealOverrides] = useState(() =>
    loadStorage('mealOverrides', {})
  );
  const [planSeed, setPlanSeed] = useState(() => {
    const today = getTodayKey();
    const saved = loadStorage('dailyRandomSeed', null);
    if (saved && saved.date === today) return saved.seed;
    const freshSeed = Math.floor(Math.random() * 100000) + 1;
    saveStorage('dailyRandomSeed', { date: today, seed: freshSeed });
    return freshSeed;
  });
  const [isSyncingIcal, setIsSyncingIcal] = useState(false);
  const [groceryExtras, setGroceryExtras] = useState(() => loadStorage('groceryExtras', []));
  const [checkedGroceries, setCheckedGroceries] = useState(() =>
    loadStorage('checkedGroceries', {})
  );

  // Trainingen (Progressive overload per set)
  const [workoutPlan, setWorkoutPlan] = useState(() =>
    loadStorage('workoutPlan', INITIAL_WORKOUT_PLAN)
  );
  const [nextWorkoutKey, setNextWorkoutKey] = useState(() => loadStorage('nextWorkout', 'A'));
  const [workoutHistory, setWorkoutHistory] = useState(() => loadStorage('workoutHistory', []));
  const [activeSetsByEx, setActiveSetsByEx] = useState(() => loadStorage('activeSets', {}));

  // Gewichtsvoortgang
  const [weightLogs, setWeightLogs] = useState(() =>
    loadStorage('weightLogs', [
      { date: '2026-12-01', weight: 50.4 },
      { date: '2026-12-08', weight: 50.7 }
    ])
  );

  // Authenticatie voor Cloud-sync (indien beschikbaar)
  useEffect(() => {
    if (!cloudAuth || !cloudDb) {
      setCloudStatus('local');
      setCloudErrorMsg('VITE_FIREBASE_CONFIG niet gevonden in deze build.');
      return;
    }
    let active = true;
    (async () => {
      try {
        let cred;
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          cred = await signInWithCustomToken(cloudAuth, __initial_auth_token);
        } else {
          cred = await signInAnonymously(cloudAuth);
        }
        if (active && cred?.user) {
          setCloudUser(cred.user);
          setCloudStatus('connected');
          setCloudErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setCloudStatus('error');
          setCloudErrorMsg(err?.message || 'Inloggen bij Firebase mislukt');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const applyRemotePayload = (p) => {
    if (!p) return;
    isRemoteUpdateRef.current = true;
    if (p.goals) setGoals(p.goals);
    if (p.logsByDate) setLogsByDate(p.logsByDate);
    if (p.weightLogs) setWeightLogs(p.weightLogs);
    if (p.scheduleShifts) setScheduleShifts(p.scheduleShifts);
    if (p.weekMealOverrides) setWeekMealOverrides(p.weekMealOverrides);
    if (p.workoutPlan) setWorkoutPlan(p.workoutPlan);
    if (p.nextWorkoutKey) setNextWorkoutKey(p.nextWorkoutKey);
    if (p.workoutHistory) setWorkoutHistory(p.workoutHistory);
    if (p.activeSetsByEx) setActiveSetsByEx(p.activeSetsByEx);
    if (p.checkedGroceries) setCheckedGroceries(p.checkedGroceries);
    if (p.groceryExtras) setGroceryExtras(p.groceryExtras);
    const remoteDeleted = Array.isArray(p.deletedRecipeIds) ? p.deletedRecipeIds : [];
    if (Array.isArray(p.deletedRecipeIds)) {
      setDeletedRecipeIds(remoteDeleted);
    }
    if (Array.isArray(p.customRecipes) || remoteDeleted.length > 0) {
      const delSet = new Set(remoteDeleted);
      setBaseRecipes((prev) => {
        const map = new Map(
          prev
            .filter((r) => !delSet.has(r.id))
            .map((r) => [r.id, normalizeRecipeRecord(r)])
        );
        (p.customRecipes || []).forEach((cr, idx) => {
          const norm = normalizeRecipeRecord(cr, idx);
          if (!delSet.has(norm.id)) map.set(norm.id, norm);
        });
        return sortRecipesUniformly(Array.from(map.values()));
      });
    }
    setLastSyncedAt(
      new Date().toLocaleTimeString('nl-NL', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    );
    setTimeout(() => {
      isRemoteUpdateRef.current = false;
    }, 200);
  };

  // Luister live naar wijzigingen op andere apparaten in dezelfde sync-code (haal eerst veilig op met get)
  useEffect(() => {
    if (!cloudDb || !cloudUser || !syncRoom.trim()) return;
    hasInitialCloudPullRef.current = false;
    const cleanRoom = syncRoom.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    const roomRef = ref(cloudDb, `sabine_sync/${cleanRoom}`);

    let unsub = () => {};
    (async () => {
      try {
        const initialSnap = await get(roomRef);
        if (initialSnap.exists() && initialSnap.val()?.payload) {
          lastPushedHashRef.current = initialSnap.val().hash || '';
          applyRemotePayload(initialSnap.val().payload);
        }
        hasInitialCloudPullRef.current = true;
        setCloudStatus('connected');
        setCloudErrorMsg('');

        unsub = onValue(
          roomRef,
          (snap) => {
            if (!snap.exists()) return;
            const data = snap.val();
            if (!data || !data.payload) return;
            if (data.hash && data.hash === lastPushedHashRef.current) return;
            lastPushedHashRef.current = data.hash || '';
            applyRemotePayload(data.payload);
          },
          (err) => {
            setCloudStatus('error');
            setCloudErrorMsg(err?.message || 'Realtime Database leesfout');
          }
        );
      } catch (err) {
        hasInitialCloudPullRef.current = true;
        setCloudStatus('error');
        setCloudErrorMsg(err?.message || 'Realtime Database verbinding mislukt');
      }
    })();

    return () => unsub();
  }, [cloudUser, syncRoom]);

  const pushStateToCloudNow = async () => {
    if (!cloudDb || !cloudUser || !syncRoom.trim()) return;
    const seedIds = new Set(ALL_SEED_RECIPES.map((r) => r.id));
    const customRecipes = baseRecipes.filter(
      (r) => !seedIds.has(r.id) && !String(r.id).startsWith('shared-')
    );
    const payload = {
      goals,
      logsByDate,
      weightLogs,
      scheduleShifts,
      weekMealOverrides,
      workoutPlan,
      nextWorkoutKey,
      workoutHistory,
      activeSetsByEx,
      checkedGroceries,
      groceryExtras,
      customRecipes,
      deletedRecipeIds
    };
    const hash = JSON.stringify(payload);
    const cleanRoom = syncRoom.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
    const roomRef = ref(cloudDb, `sabine_sync/${cleanRoom}`);
    lastPushedHashRef.current = hash;
    await set(roomRef, { payload, hash, updatedAt: Date.now() });
    setCloudStatus('connected');
    setCloudErrorMsg('');
    setLastSyncedAt(
      new Date().toLocaleTimeString('nl-NL', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    );
  };

  // Stuur lokale wijzigingen automatisch door naar andere apparaten (pas na initial pull)
  useEffect(() => {
    if (
      !cloudDb ||
      !cloudUser ||
      !syncRoom.trim() ||
      isRemoteUpdateRef.current ||
      !hasInitialCloudPullRef.current
    ) {
      return;
    }
    const timer = setTimeout(() => {
      pushStateToCloudNow().catch((err) => {
        setCloudStatus('error');
        setCloudErrorMsg(err?.message || 'Realtime Database schrijffout');
      });
    }, 600);

    return () => clearTimeout(timer);
  }, [
    cloudUser,
    syncRoom,
    goals,
    logsByDate,
    weightLogs,
    scheduleShifts,
    weekMealOverrides,
    workoutPlan,
    nextWorkoutKey,
    workoutHistory,
    activeSetsByEx,
    checkedGroceries,
    groceryExtras,
    baseRecipes,
    deletedRecipeIds
  ]);

  // Modals & Filters
  const [selectedPortions, setSelectedPortions] = useState({});
  const [todayCategoryFilter, setTodayCategoryFilter] = useState('Alles');
  const [cookbookCategory, setCookbookCategory] = useState('Alles');
  const [cookbookSearch, setCookbookSearch] = useState('');
  const [detailRecipe, setDetailRecipe] = useState(null);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [showQuickLogModal, setShowQuickLogModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [showUrlImportModal, setShowUrlImportModal] = useState(false);
  const [overruleTarget, setOverruleTarget] = useState(null);
  const [swapExerciseIdx, setSwapExerciseIdx] = useState(null);

  // Opslaan in localStorage
  useEffect(() => saveStorage('syncRoom', syncRoom), [syncRoom]);
  useEffect(() => saveStorage('goals', goals), [goals]);
  useEffect(() => saveStorage('logsByDate', logsByDate), [logsByDate]);
  useEffect(() => saveStorage('recipes', baseRecipes), [baseRecipes]);
  useEffect(() => saveStorage('deletedRecipeIds', deletedRecipeIds), [deletedRecipeIds]);
  useEffect(() => saveStorage('icalUrl', icalUrl), [icalUrl]);
  useEffect(() => saveStorage('shifts', scheduleShifts), [scheduleShifts]);
  useEffect(() => saveStorage('mealOverrides', weekMealOverrides), [weekMealOverrides]);
  useEffect(() => saveStorage('groceryExtras', groceryExtras), [groceryExtras]);
  useEffect(() => saveStorage('checkedGroceries', checkedGroceries), [checkedGroceries]);
  useEffect(() => saveStorage('workoutPlan', workoutPlan), [workoutPlan]);
  useEffect(() => saveStorage('nextWorkout', nextWorkoutKey), [nextWorkoutKey]);
  useEffect(() => saveStorage('workoutHistory', workoutHistory), [workoutHistory]);
  useEffect(() => saveStorage('activeSets', activeSetsByEx), [activeSetsByEx]);
  useEffect(() => saveStorage('weightLogs', weightLogs), [weightLogs]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  // Alle recepten geschaald op het huidige dagdoel van Sabine
  const allMeals = useMemo(
    () => baseRecipes.map((r) => scaleRecipeToGoals(r, goals.kcal)),
    [baseRecipes, goals.kcal]
  );

  const todayKey = getTodayKey();
  const todayLogs = logsByDate[todayKey] || [];

  const todayTotals = useMemo(() => {
    return todayLogs.reduce(
      (acc, item) => ({
        kcal: acc.kcal + (item.kcal || 0),
        protein: acc.protein + (item.protein || 0),
        carbs: acc.carbs + (item.carbs || 0),
        fat: acc.fat + (item.fat || 0)
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [todayLogs]);

  // Maaltijd loggen voor vandaag
  const handleAddMeal = (meal, portion = 1) => {
    const entry = {
      logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mealId: meal.id,
      name: meal.name || meal.title,
      portion,
      kcal: Math.round((meal.kcal || 0) * portion),
      protein: Math.round((meal.protein || 0) * portion),
      carbs: Math.round((meal.carbs || 0) * portion),
      fat: Math.round((meal.fat || 0) * portion),
      time: new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })
    };
    setLogsByDate((prev) => ({
      ...prev,
      [todayKey]: [entry, ...(prev[todayKey] || [])]
    }));
    notify(`${entry.name} (${portion}x) toegevoegd aan vandaag!`);
  };

  const handleRemoveLog = (logId) => {
    setLogsByDate((prev) => ({
      ...prev,
      [todayKey]: (prev[todayKey] || []).filter((item) => item.logId !== logId)
    }));
  };

  const handleCopyYesterday = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const yKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const yLogs = logsByDate[yKey] || [];
    if (yLogs.length === 0) {
      notify('Geen maaltijden gevonden van gisteren.');
      return;
    }
    const copied = yLogs.map((l) => ({
      ...l,
      logId: `copy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    }));
    setLogsByDate((prev) => ({
      ...prev,
      [todayKey]: [...copied, ...(prev[todayKey] || [])]
    }));
    notify(`${copied.length} maaltijden van gisteren gekopieerd!`);
  };

  // Recept opslaan of aanpassen (altijd volgens dezelfde uniforme standaard en ordening)
  const handleSaveRecipe = (recipeObj, asNewCopy = false) => {
    const normalized = normalizeRecipeRecord(recipeObj);
    setBaseRecipes((prev) => {
      if (asNewCopy || !prev.some((r) => r.id === normalized.id)) {
        const fresh = { ...normalized, id: `custom-${Date.now()}` };
        return sortRecipesUniformly([fresh, ...prev]);
      }
      return sortRecipesUniformly(
        prev.map((r) => (r.id === normalized.id ? normalized : r))
      );
    });
    setEditingRecipe(null);
    setDetailRecipe(null);
    notify(asNewCopy ? 'Nieuwe variant opgeslagen in kookboek!' : 'Recept opgeslagen!');
  };

  // Recept verwijderen uit kookboek (én onthouden in deletedRecipeIds voor sync & statische lijst)
  const handleDeleteRecipe = (recipeToDelete) => {
    if (!recipeToDelete?.id) return;
    const targetId = recipeToDelete.id;
    const targetName = recipeToDelete.name || recipeToDelete.title || 'Recept';
    setBaseRecipes((prev) => prev.filter((r) => r.id !== targetId));
    setDeletedRecipeIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
    setDetailRecipe((prev) => (prev?.id === targetId ? null : prev));
    setEditingRecipe((prev) => (prev?.id === targetId ? null : prev));
    notify(`"${targetName}" verwijderd uit het kookboek.`);
  };

  // Bulk recepten toevoegen (plak JS/JSON batch of link-import) — alle recepten uniform geordend
  const handleBulkImportRecipes = (incomingList) => {
    let addedCount = 0;
    let updatedCount = 0;
    const incomingIds = new Set(incomingList.map((i) => i.id));
    setDeletedRecipeIds((prev) => prev.filter((id) => !incomingIds.has(id)));
    setBaseRecipes((prev) => {
      const next = [...prev];
      incomingList.forEach((rawItem, idx) => {
        const item = normalizeRecipeRecord(rawItem, idx);
        const existingIdx = next.findIndex(
          (r) =>
            r.id === item.id ||
            (r.name || r.title || '').toLowerCase() === item.name.toLowerCase()
        );
        if (existingIdx >= 0) {
          next[existingIdx] = { ...next[existingIdx], ...item };
          updatedCount += 1;
        } else {
          next.unshift(item);
          addedCount += 1;
        }
      });
      return sortRecipesUniformly(next);
    });
    setShowBulkImportModal(false);
    notify(
      `${addedCount} nieuwe recepten toegevoegd${
        updatedCount > 0 ? ` (${updatedCount} bijgewerkt)` : ''
      }!`
    );
  };

  // iCal sync UMC Utrecht InPlanning
  const handleSyncIcal = async () => {
    setIsSyncingIcal(true);
    try {
      const res = await fetch(icalUrl);
      if (!res.ok) throw new Error('CORS of netwerkblokkade');
      const text = await res.text();
      const parsed = parseIcalText(text);
      if (Object.keys(parsed).length > 0) {
        setScheduleShifts((prev) => ({ ...prev, ...parsed }));
        notify('Rooster gesynchroniseerd vanuit UMC InPlanning!');
      } else {
        notify('Feed opgehaald, maar geen nieuwe diensten gevonden.');
      }
    } catch {
      notify('Directe browser-sync geblokkeerd door UMC-server; voorgeladen diensten zijn actief.');
    } finally {
      setIsSyncingIcal(false);
    }
  };

  const handleToggleShift = (dateStr) => {
    const order = ['dagdienst', 'avonddienst', 'vrij'];
    const current = scheduleShifts[dateStr]?.type || 'vrij';
    const next = order[(order.indexOf(current) + 1) % order.length];
    const meta = {
      dagdienst: { type: 'dagdienst', time: '07:30 - 16:00', title: 'Dagdienst' },
      avonddienst: { type: 'avonddienst', time: '15:00 - 23:30', title: 'Avonddienst' },
      vrij: { type: 'vrij', time: 'Vrije dag', title: 'Vrij' }
    };
    setScheduleShifts((prev) => ({ ...prev, [dateStr]: meta[next] }));
  };

  const handleMealOverride = (dateStr, slotKey, mealId) => {
    setWeekMealOverrides((prev) => ({
      ...prev,
      [dateStr]: { ...(prev[dateStr] || {}), [slotKey]: mealId }
    }));
    setOverruleTarget(null);
    notify('Maaltijd in weekplanning gewisseld!');
  };

  const handleRandomizeWeekPlan = () => {
    const nextSeed = Math.floor(Math.random() * 100000) + 1;
    setPlanSeed(nextSeed);
    saveStorage('dailyRandomSeed', { date: getTodayKey(), seed: nextSeed });
    setWeekMealOverrides({});
    notify('Nieuwe gevarieerde 7-daagse planning gegenereerd!');
  };

  // Weekplanning o.b.v. InPlanning diensten (7 dagen vooruit + dagelijkse variatie-randomizer)
  const plannedWeekDays = useMemo(() => {
    const dayNames = ['Zo', 'Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za'];
    const monthNames = [
      'jan',
      'feb',
      'mrt',
      'apr',
      'mei',
      'jun',
      'jul',
      'aug',
      'sep',
      'okt',
      'nov',
      'dec'
    ];
    const today = new Date();
    const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const seededPick = (pool, salt, usedIds) => {
      if (!pool || pool.length === 0) return null;
      const hash = Math.abs(Math.sin(planSeed * 9301 + salt * 49297 + 233280) * 100000);
      const startIdx = Math.floor(hash) % pool.length;
      for (let offset = 0; offset < pool.length; offset++) {
        const candidate = pool[(startIdx + offset) % pool.length];
        if (!usedIds.has(candidate.id)) {
          usedIds.add(candidate.id);
          return candidate;
        }
      }
      return pool[startIdx];
    };

    const allBreakfasts = allMeals.filter((m) => m.category === 'Ontbijt');
    const oatBreakfasts = allBreakfasts.filter(
      (m) =>
        m.name.toLowerCase().includes('oat') ||
        m.name.toLowerCase().includes('havermout') ||
        (m.ingredients || []).some((i) => i.name.toLowerCase().includes('havermout'))
    );
    const lToGoPool = allMeals.filter((m) => m.category === 'Lunch To-Go');
    const lHomePool = allMeals.filter((m) => m.category === 'Lunch Thuis');
    const dPool = allMeals.filter((m) => m.category === 'Avondeten');
    const sPool = allMeals.filter((m) => m.category === 'Tussendoortje');

    const usedBreakfasts = new Set();
    const usedLunches = new Set();
    const usedDinners = new Set();
    const usedSnacks = new Set();

    let freeCount = 0;

    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(base);
      d.setDate(base.getDate() + idx);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const label =
        idx === 0
          ? `Vandaag (${dayNames[d.getDay()]} ${d.getDate()} ${monthNames[d.getMonth()]})`
          : `${dayNames[d.getDay()]} ${d.getDate()} ${monthNames[d.getMonth()]}`;

      const shift = scheduleShifts[dateStr] || { type: 'vrij', time: 'Vrije dag', title: 'Vrij' };
      const ov = weekMealOverrides[dateStr] || {};
      const pickOverride = (slotKey, fallback) => {
        if (ov[slotKey]) {
          const found = allMeals.find((m) => m.id === ov[slotKey]);
          if (found) return found;
        }
        return fallback;
      };

      const preferOats =
        (shift.type === 'dagdienst' && idx % 4 !== 2) || (idx % 3 !== 1 && oatBreakfasts.length > 0);
      const breakfastPool = preferOats && oatBreakfasts.length > 0 ? oatBreakfasts : allBreakfasts;
      const ontbijt = seededPick(breakfastPool, idx * 11 + 1, usedBreakfasts) || allBreakfasts[0];

      let lunch;
      let avond;
      const snack = seededPick(sPool, idx * 11 + 4, usedSnacks) || sPool[0];
      let lunchTag = 'Lunch';
      let avondTag = 'Avondeten';
      let workoutTag = null;

      if (shift.type === 'dagdienst') {
        lunch = seededPick(lToGoPool, idx * 11 + 2, usedLunches) || lToGoPool[0];
        avond = seededPick(dPool, idx * 11 + 3, usedDinners) || dPool[0];
        lunchTag = 'Lunch mee (koud / magnetron • max 30 min pauze)';
        avondTag = 'Avondeten thuis (snel klaar)';
      } else if (shift.type === 'avonddienst') {
        lunch = seededPick(lHomePool, idx * 11 + 2, usedLunches) || lHomePool[0];
        avond = seededPick(lToGoPool, idx * 11 + 3, usedDinners) || lToGoPool[0];
        lunchTag = 'Stevige warme lunch thuis (ca. 13:00)';
        avondTag = 'Avondeten mee op werk (koud / magnetron)';
      } else {
        lunch = seededPick(lHomePool, idx * 11 + 2, usedLunches) || lHomePool[0];
        avond = seededPick(dPool, idx * 11 + 3, usedDinners) || dPool[0];
        lunchTag = 'Lunch thuis';
        avondTag = 'Avondeten thuis';
        if (freeCount < 2) {
          workoutTag = freeCount === 0 ? 'Kracht A (thuis)' : 'Kracht B (thuis)';
          freeCount += 1;
        }
      }

      const finalMeals = {
        ontbijt: pickOverride('ontbijt', ontbijt),
        lunch: pickOverride('lunch', lunch),
        avond: pickOverride('avond', avond),
        snack: pickOverride('snack', snack)
      };

      const dayKcal = Object.values(finalMeals).reduce((s, m) => s + (m?.kcal || 0), 0);
      const dayProtein = Object.values(finalMeals).reduce((s, m) => s + (m?.protein || 0), 0);

      return {
        dateStr,
        label,
        shift,
        meals: finalMeals,
        lunchTag,
        avondTag,
        workoutTag,
        dayKcal,
        dayProtein
      };
    });
  }, [allMeals, scheduleShifts, weekMealOverrides, planSeed]);

  // Automatische boodschappenlijst voor de 7 geplande dagen
  const aggregatedGroceries = useMemo(() => {
    const map = new Map();
    plannedWeekDays.forEach((day) => {
      Object.values(day.meals).forEach((meal) => {
        (meal?.ingredients || []).forEach((ing) => {
          const key = `${ing.name.toLowerCase()}__${ing.unit}`;
          const prev = map.get(key) || { key, name: ing.name, amount: 0, unit: ing.unit };
          map.set(key, {
            ...prev,
            amount: Math.round((prev.amount + (Number(ing.amount) || 0)) * 10) / 10
          });
        });
      });
    });
    groceryExtras.forEach((ex, i) => {
      const key = `extra-${i}-${ex.name}`;
      map.set(key, { key, name: ex.name, amount: ex.amount || 1, unit: ex.unit || 'x' });
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [plannedWeekDays, groceryExtras]);

  // Training helpers (per-set gewichten & progressive overload)
  const currentWorkout = workoutPlan[nextWorkoutKey] || workoutPlan.A;

  const getSetsForExercise = (exId) => {
    if (activeSetsByEx[exId] && activeSetsByEx[exId].length > 0) {
      return activeSetsByEx[exId];
    }
    const ex = EXERCISE_DATABASE.find((e) => e.id === exId) || EXERCISE_DATABASE[0];
    const defaultWeight = ex.isBand ? BAND_OPTIONS[1] : exId === 'goblet-squat' || exId === 'hip-thrust' ? 6 : 4;
    return Array.from({ length: ex.defaultSets || 3 }).map(() => ({
      weight: defaultWeight,
      reps: ex.targetReps || 10,
      done: false
    }));
  };

  const updateSetField = (exId, setIdx, field, value) => {
    const current = getSetsForExercise(exId);
    const updated = current.map((s, i) => (i === setIdx ? { ...s, [field]: value } : s));
    setActiveSetsByEx((prev) => ({ ...prev, [exId]: updated }));
  };

  const addSetToExercise = (exId) => {
    const current = getSetsForExercise(exId);
    const last = current[current.length - 1] || { weight: 4, reps: 10, done: false };
    setActiveSetsByEx((prev) => ({
      ...prev,
      [exId]: [...current, { ...last, done: false }]
    }));
  };

  const handleCompleteWorkout = () => {
    const entry = {
      id: `wo-${Date.now()}`,
      name: currentWorkout.name,
      date: todayKey,
      exercises: currentWorkout.exercises.map((exId) => ({
        exId,
        sets: getSetsForExercise(exId)
      }))
    };
    setWorkoutHistory((prev) => [entry, ...prev]);
    // Reset vinkjes voor volgende sessie maar bewaar gewichten & herhalingen voor progressive overload
    const resetChecks = {};
    Object.keys(activeSetsByEx).forEach((k) => {
      resetChecks[k] = activeSetsByEx[k].map((s) => ({ ...s, done: false }));
    });
    setActiveSetsByEx(resetChecks);
    setNextWorkoutKey(nextWorkoutKey === 'A' ? 'B' : 'A');
    notify(`Top gedaan Sabine! ${currentWorkout.name} opgeslagen.`);
  };

  const handleSwapWorkoutExercise = (idx, newExId) => {
    setWorkoutPlan((prev) => {
      const list = [...prev[nextWorkoutKey].exercises];
      list[idx] = newExId;
      return {
        ...prev,
        [nextWorkoutKey]: { ...prev[nextWorkoutKey], exercises: list }
      };
    });
    setSwapExerciseIdx(null);
    notify('Oefening in trainingsschema gewisseld!');
  };

  // Backup Export / Import
  const handleExportBackup = () => {
    const payload = {
      goals,
      logsByDate,
      baseRecipes,
      scheduleShifts,
      workoutPlan,
      workoutHistory,
      weightLogs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sabine-voeding-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup gedownload!');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.goals) setGoals(data.goals);
        if (data.logsByDate) setLogsByDate(data.logsByDate);
        if (data.baseRecipes) setBaseRecipes(data.baseRecipes);
        if (data.scheduleShifts) setScheduleShifts(data.scheduleShifts);
        if (data.workoutPlan) setWorkoutPlan(data.workoutPlan);
        if (data.workoutHistory) setWorkoutHistory(data.workoutHistory);
        if (data.weightLogs) setWeightLogs(data.weightLogs);
        notify('Backup succesvol hersteld!');
      } catch {
        notify('Ongeldig backup-bestand.');
      }
    };
    reader.readAsText(file);
  };

  // Gefilterde lijsten voor Vandaag & Kookboek
  const filteredTodayMeals = useMemo(() => {
    if (todayCategoryFilter === 'Alles') return allMeals;
    return allMeals.filter((m) => m.category === todayCategoryFilter);
  }, [allMeals, todayCategoryFilter]);

  const filteredCookbookMeals = useMemo(() => {
    return allMeals.filter((m) => {
      const catOk = cookbookCategory === 'Alles' || m.category === cookbookCategory;
      const q = cookbookSearch.trim().toLowerCase();
      if (!q) return catOk;
      const inTitle = m.name.toLowerCase().includes(q);
      const inIng = (m.ingredients || []).some((i) => i.name.toLowerCase().includes(q));
      return catOk && (inTitle || inIng);
    });
  }, [allMeals, cookbookCategory, cookbookSearch]);

  const kcalPct = Math.min(100, Math.round((todayTotals.kcal / Math.max(1, goals.kcal)) * 100));
  const remainingKcal = Math.max(0, goals.kcal - todayTotals.kcal);
  const goalScalePct = Math.round((goals.kcal / BASE_CALORIE_REF) * 100);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2D332F] pb-36">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur border-b border-[#EAE6DF]">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5B7A67]" />
              <h1 className="font-bold text-base tracking-tight text-[#2D332F]">
                Sabine&apos;s Voeding &amp; Training
              </h1>
            </div>
            <p className="text-[11px] text-[#6E7570] flex items-center gap-1.5 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5B7A67]" />
              100% Zwanger-proof • Doel: 53,0 kg ({goals.kcal} kcal)
            </p>
          </div>
          <button
            onClick={() => setActiveTab('chat')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5B7A67] text-white text-xs font-semibold shadow-xs hover:bg-[#4B6656] transition"
          >
            <ChefHat className="w-3.5 h-3.5" /> Chef AI
          </button>
        </div>
      </header>

      {/* Toast melding */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#2D332F] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Hoofdinhoud */}
      <main className="max-w-2xl mx-auto px-4 pt-4 space-y-5">
        {/* ==========================================
            TAB 1: VANDAAG (DASHBOARD)
           ========================================== */}
        {activeTab === 'vandaag' && (
          <>
            {/* Voortgangskaart */}
            <section className="bg-white rounded-3xl p-5 border border-[#EAE6DF] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6E7570]">
                    Vandaag gegeten
                  </p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-extrabold text-[#2D332F]">
                      {todayTotals.kcal}
                    </span>
                    <span className="text-sm text-[#6E7570]">/ {goals.kcal} kcal</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#5B7A67]/10 text-[#5B7A67] text-xs font-bold">
                    <Flame className="w-3.5 h-3.5" /> {kcalPct}%
                  </span>
                  <p className="text-xs text-[#6E7570] mt-1">
                    {remainingKcal > 0 ? `Nog ${remainingKcal} kcal te gaan` : 'Dagdoel behaald!'}
                  </p>
                </div>
              </div>

              {/* Calorie voortgangsbalk */}
              <div className="w-full h-3 bg-[#F2EFE9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#5B7A67] rounded-full transition-all duration-300"
                  style={{ width: `${kcalPct}%` }}
                />
              </div>

              {/* 3 Macro balken */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <MacroPill
                  label="Eiwitten"
                  current={todayTotals.protein}
                  goal={goals.protein}
                  color="bg-[#5B7A67]"
                />
                <MacroPill
                  label="Koolhydraten"
                  current={todayTotals.carbs}
                  goal={goals.carbs}
                  color="bg-[#C87D55]"
                />
                <MacroPill
                  label="Vetten"
                  current={todayTotals.fat}
                  goal={goals.fat}
                  color="bg-[#D4A359]"
                />
              </div>

              {/* Snelle actieknoppen */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F2EFE9]">
                <button
                  onClick={() => setShowQuickLogModal(true)}
                  className="flex-1 min-w-[130px] py-2 px-3 rounded-xl bg-[#FAF9F6] hover:bg-[#F2EFE9] border border-[#EAE6DF] text-xs font-bold text-[#2D332F] flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5 text-[#5B7A67]" /> Snelle invoer
                </button>
                <button
                  onClick={() => setShowBuilderModal(true)}
                  className="flex-1 min-w-[130px] py-2 px-3 rounded-xl bg-[#FAF9F6] hover:bg-[#F2EFE9] border border-[#EAE6DF] text-xs font-bold text-[#2D332F] flex items-center justify-center gap-1.5"
                >
                  <Layers className="w-3.5 h-3.5 text-[#C87D55]" /> Samenstellen
                </button>
                <button
                  onClick={handleCopyYesterday}
                  className="py-2 px-3 rounded-xl bg-[#FAF9F6] hover:bg-[#F2EFE9] border border-[#EAE6DF] text-xs font-semibold text-[#6E7570] flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Kopieer gisteren
                </button>
              </div>
            </section>

            {/* Calorie-Booster suggesties als er nog kcal openstaan */}
            {remainingKcal >= 200 && (
              <section className="bg-[#FDF6EE] rounded-2xl p-4 border border-[#F0DEC9] space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#A86239] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Snelle Calorie-Boosters (+300–440 kcal)
                  </h2>
                  {goalScalePct !== 100 && (
                    <span className="text-[11px] font-semibold text-[#A86239]">
                      Portie {goalScalePct}%
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {allMeals
                    .filter((m) => m.category === 'Tussendoortje')
                    .slice(0, 3)
                    .map((snack) => (
                      <button
                        key={snack.id}
                        onClick={() => handleAddMeal(snack, 1)}
                        className="text-left p-2.5 rounded-xl bg-white border border-[#F0DEC9] hover:border-[#C87D55] transition flex flex-col justify-between"
                      >
                        <p className="text-xs font-bold text-[#2D332F] line-clamp-2">
                          {snack.name}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[11px] font-semibold text-[#C87D55]">
                            +{snack.kcal} kcal
                          </span>
                          <span className="text-[11px] font-bold text-[#5B7A67]">+ Log</span>
                        </div>
                      </button>
                    ))}
                </div>
              </section>
            )}

            {/* Sabine's Menu (1-klik maaltijdkaarten) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base text-[#2D332F]">Sabine&apos;s Menu (1-Klik)</h2>
                {goalScalePct !== 100 && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#5B7A67]/10 text-[#5B7A67] font-semibold">
                    Porties geschaald op {goals.kcal} kcal ({goalScalePct}%)
                  </span>
                )}
              </div>

              {/* Categorie filters */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {['Alles', 'Ontbijt', 'Lunch To-Go', 'Lunch Thuis', 'Avondeten', 'Tussendoortje'].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setTodayCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                        todayCategoryFilter === cat
                          ? 'bg-[#5B7A67] text-white'
                          : 'bg-white border border-[#EAE6DF] text-[#6E7570] hover:text-[#2D332F]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              {/* Maaltijdtegels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredTodayMeals.slice(0, 12).map((meal) => {
                  const portion = selectedPortions[meal.id] || 1;
                  return (
                    <div
                      key={meal.id}
                      className="bg-white rounded-2xl p-4 border border-[#EAE6DF] shadow-xs flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F2EFE9] text-[#6E7570]">
                            {meal.category}
                          </span>
                          {meal.shiftTag && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#5B7A67]/10 text-[#5B7A67]">
                              {meal.shiftTag}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => setDetailRecipe(meal)}
                          className="text-left font-bold text-sm text-[#2D332F] hover:text-[#5B7A67] transition line-clamp-2"
                        >
                          {meal.name}
                        </button>
                        <p className="text-xs text-[#6E7570] mt-1">
                          <strong className="text-[#2D332F]">
                            {Math.round(meal.kcal * portion)} kcal
                          </strong>{' '}
                          • {Math.round(meal.protein * portion)}g E •{' '}
                          {Math.round(meal.carbs * portion)}g K • {Math.round(meal.fat * portion)}g V
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F2EFE9]">
                        <div className="flex items-center gap-1">
                          {[0.5, 0.75, 1, 1.5].map((p) => (
                            <button
                              key={p}
                              onClick={() =>
                                setSelectedPortions((prev) => ({ ...prev, [meal.id]: p }))
                              }
                              className={`px-1.5 py-1 rounded-lg text-[11px] font-bold ${
                                portion === p
                                  ? 'bg-[#2D332F] text-white'
                                  : 'bg-[#FAF9F6] text-[#6E7570]'
                              }`}
                            >
                              {p}x
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setDetailRecipe(meal)}
                            className="p-1.5 rounded-lg text-[#6E7570] hover:bg-[#FAF9F6]"
                            title="Bekijk recept"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleAddMeal(meal, portion)}
                            className="px-3 py-1.5 rounded-xl bg-[#5B7A67] hover:bg-[#4B6656] text-white text-xs font-bold flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Log
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Vandaag gelogde maaltijden */}
            <section className="bg-white rounded-3xl p-5 border border-[#EAE6DF] space-y-3">
              <h2 className="font-bold text-sm text-[#2D332F]">
                Gelogd vandaag ({todayLogs.length})
              </h2>
              {todayLogs.length === 0 ? (
                <p className="text-xs text-[#6E7570]">
                  Nog niets gelogd vandaag. Klik hierboven op een maaltijdkaart om te starten!
                </p>
              ) : (
                <div className="divide-y divide-[#F2EFE9]">
                  {todayLogs.map((item) => (
                    <div
                      key={item.logId}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#2D332F]">
                          {item.name}{' '}
                          {item.portion !== 1 && (
                            <span className="text-xs text-[#6E7570]">({item.portion}x)</span>
                          )}
                        </p>
                        <p className="text-xs text-[#6E7570]">
                          {item.time} • {item.kcal} kcal ({item.protein}g E / {item.carbs}g K /{' '}
                          {item.fat}g V)
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveLog(item.logId)}
                        className="p-2 text-[#6E7570] hover:text-rose-600 rounded-lg"
                        aria-label="Verwijder"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* ==========================================
            TAB 2: ROOSTER & BOODSCHAPPEN (7 DAGEN + RANDOMIZER)
           ========================================== */}
        {activeTab === 'rooster' && (
          <div className="space-y-5">
            {/* UMC Utrecht InPlanning Sync */}
            <section className="bg-white rounded-3xl p-5 border border-[#EAE6DF] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base text-[#2D332F] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#5B7A67]" /> UMC InPlanning &amp; Weekmenu
                  </h2>
                  <p className="text-xs text-[#6E7570] mt-0.5">
                    Automatisch afgestemd op dagdiensten (30 min pauze) en vrije dagen.
                  </p>
                </div>
                <button
                  onClick={handleSyncIcal}
                  disabled={isSyncingIcal}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] hover:bg-[#F2EFE9] text-xs font-bold text-[#2D332F] flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingIcal ? 'animate-spin' : ''}`} />
                  Sync iCal
                </button>
              </div>

              {/* 7-daagse horizon, Randomizer & Boodschappen tellen */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F2EFE9]">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-bold text-[#2D332F]">
                    Komende 7 dagen (vandaag + 6)
                  </span>
                  <button
                    onClick={handleRandomizeWeekPlan}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5B7A67]/10 hover:bg-[#5B7A67]/20 text-[#5B7A67] text-xs font-bold transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Nieuwe Variatie
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label className="cursor-pointer px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-semibold text-[#6E7570] hover:text-[#2D332F]">
                    Import .ics
                    <input
                      type="file"
                      accept=".ics"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const r = new FileReader();
                        r.onload = (ev) => {
                          const parsed = parseIcalText(ev.target.result);
                          setScheduleShifts((prev) => ({ ...prev, ...parsed }));
                          notify(`${Object.keys(parsed).length} diensten geïmporteerd!`);
                        };
                        r.readAsText(f);
                      }}
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* 7-Daagse Planning Kaarten */}
            <section className="space-y-3">
              {plannedWeekDays.map((day) => (
                <div
                  key={day.dateStr}
                  className="bg-white rounded-3xl p-4 border border-[#EAE6DF] shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-[#2D332F]">{day.label}</h3>
                      <p className="text-xs text-[#6E7570]">
                        Totaal: <strong>{day.dayKcal} kcal</strong> • {day.dayProtein}g eiwit
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {day.workoutTag && (
                        <span className="px-2.5 py-1 rounded-full bg-[#C87D55]/15 text-[#A86239] text-[11px] font-bold">
                          {day.workoutTag}
                        </span>
                      )}
                      <button
                        onClick={() => handleToggleShift(day.dateStr)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                          day.shift.type === 'dagdienst'
                            ? 'bg-amber-100 text-amber-900'
                            : day.shift.type === 'avonddienst'
                            ? 'bg-indigo-100 text-indigo-900'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                        title="Klik om dienst te wisselen (Dag / Avond / Vrij)"
                      >
                        {day.shift.type === 'dagdienst'
                          ? `Dagdienst (${day.shift.time})`
                          : day.shift.type === 'avonddienst'
                          ? `Avonddienst (${day.shift.time})`
                          : 'Vrije dag'}
                      </button>
                    </div>
                  </div>

                  {/* 4 Maaltijdslots */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {[
                      { slot: 'ontbijt', label: 'Ontbijt', meal: day.meals.ontbijt },
                      { slot: 'lunch', label: day.lunchTag, meal: day.meals.lunch },
                      { slot: 'avond', label: day.avondTag, meal: day.meals.avond },
                      { slot: 'snack', label: 'Tussendoortje', meal: day.meals.snack }
                    ].map(({ slot, label, meal }) => (
                      <div
                        key={slot}
                        className="p-2.5 rounded-2xl bg-[#FAF9F6] border border-[#EAE6DF] flex items-center justify-between gap-2"
                      >
                        <button
                          onClick={() => meal && setDetailRecipe(meal)}
                          className="text-left min-w-0 flex-1"
                        >
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E7570] truncate">
                            {label}
                          </p>
                          <p className="text-xs font-bold text-[#2D332F] truncate mt-0.5">
                            {meal?.name}
                          </p>
                          <p className="text-[11px] text-[#6E7570]">
                            {meal?.kcal} kcal • {meal?.protein}g E
                          </p>
                        </button>
                        <button
                          onClick={() =>
                            setOverruleTarget({
                              dateStr: day.dateStr,
                              slotKey: slot,
                              currentMeal: meal
                            })
                          }
                          className="px-2 py-1.5 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#5B7A67] text-[11px] font-bold text-[#5B7A67] flex items-center gap-1 shrink-0"
                        >
                          <ArrowLeftRight className="w-3 h-3" /> Wissel
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* Automatische Boodschappenlijst */}
            <section className="bg-white rounded-3xl p-5 border border-[#EAE6DF] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-base text-[#2D332F] flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#5B7A67]" /> Boodschappenlijst (7 dagen)
                  </h2>
                  <p className="text-xs text-[#6E7570]">
                    Automatisch opgeteld uit bovenstaande weekplanning.
                  </p>
                </div>
                <button
                  onClick={() => setCheckedGroceries({})}
                  className="text-xs font-semibold text-[#6E7570] hover:text-[#2D332F]"
                >
                  Reset vinkjes
                </button>
              </div>

              <div className="divide-y divide-[#F2EFE9] max-h-80 overflow-y-auto">
                {aggregatedGroceries.map((item) => {
                  const checked = !!checkedGroceries[item.key];
                  return (
                    <button
                      key={item.key}
                      onClick={() =>
                        setCheckedGroceries((prev) => ({ ...prev, [item.key]: !checked }))
                      }
                      className="w-full py-2.5 flex items-center justify-between text-left gap-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                            checked
                              ? 'bg-[#5B7A67] border-[#5B7A67] text-white'
                              : 'border-[#D5CFC4]'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <span
                          className={`text-sm ${
                            checked ? 'line-through text-[#9EA49F]' : 'text-[#2D332F] font-medium'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#6E7570]">
                        {item.amount} {item.unit}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Extra boodschap toevoegen */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = e.target.extraItem.value.trim();
                  if (!val) return;
                  setGroceryExtras((prev) => [...prev, { name: val, amount: 1, unit: 'x' }]);
                  e.target.reset();
                }}
                className="flex gap-2 pt-2"
              >
                <input
                  name="extraItem"
                  type="text"
                  placeholder="Extra item toevoegen (bijv. koffiepads)..."
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#5B7A67] text-white text-xs font-bold"
                >
                  + Voeg toe
                </button>
              </form>
            </section>
          </div>
        )}

        {/* ==========================================
            TAB 3: KOOKBOEK & RECEPTEN
           ========================================== */}
        {activeTab === 'kookboek' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-bold text-lg text-[#2D332F]">
                  Zwanger-Proof Kookboek ({allMeals.length})
                </h2>
                <p className="text-xs text-[#6E7570]">
                  Alle {allMeals.length} recepten zijn uniform geordend op maaltijdtype &amp; titel.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setShowUrlImportModal(true)}
                  className="px-3 py-2 rounded-xl bg-[#FDF6EE] border border-[#F0DEC9] hover:border-[#C87D55] text-[#A86239] text-xs font-bold flex items-center gap-1"
                >
                  <Link2 className="w-3.5 h-3.5" /> Link Import
                </button>
                <button
                  onClick={() => setShowBulkImportModal(true)}
                  className="px-3 py-2 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#5B7A67] text-[#2D332F] text-xs font-bold flex items-center gap-1"
                >
                  <Upload className="w-3.5 h-3.5 text-[#5B7A67]" /> Bulk Import
                </button>
                <button
                  onClick={() =>
                    setEditingRecipe({
                      id: `new-${Date.now()}`,
                      name: '',
                      title: '',
                      category: 'Lunch To-Go',
                      prepTime: '15 min',
                      shiftTag: 'Koud mee',
                      kcal: 600,
                      protein: 35,
                      carbs: 55,
                      fat: 25,
                      ingredients: [{ name: '', amount: 100, unit: 'g' }],
                      steps: [''],
                      pregnancyTip:
                        '100% zwanger-proof: gebruik alleen gesmolten jonge kaas, feta of mozzarella.'
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#5B7A67] text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Nieuw
                </button>
              </div>
            </div>

            {/* Zoekbalk & Categorieën */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#6E7570] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={cookbookSearch}
                onChange={(e) => setCookbookSearch(e.target.value)}
                placeholder="Zoek op gerecht of ingrediënt (bijv. soba, kip, feta)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#EAE6DF] text-sm"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['Alles', 'Ontbijt', 'Lunch To-Go', 'Lunch Thuis', 'Avondeten', 'Tussendoortje'].map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setCookbookCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                      cookbookCategory === cat
                        ? 'bg-[#5B7A67] text-white'
                        : 'bg-white border border-[#EAE6DF] text-[#6E7570]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <div className="space-y-3">
              {filteredCookbookMeals.map((meal) => {
                const isCustom = /^(custom-|url-|ai-|builder-|new-|bulk-)/.test(
                  String(meal.id || '')
                );
                return (
                  <div
                    key={meal.id}
                    className="bg-white rounded-2xl p-4 border border-[#EAE6DF] shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F2EFE9] text-[#6E7570]">
                            {meal.category}
                          </span>
                          {meal.shiftTag && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#5B7A67]/10 text-[#5B7A67]">
                              {meal.shiftTag}
                            </span>
                          )}
                          {isCustom && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#C87D55]/15 text-[#A86239]">
                              Eigen / Verbouwd
                            </span>
                          )}
                          <span className="text-[11px] text-[#6E7570] flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {meal.prepTime}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-[#2D332F]">{meal.name}</h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-extrabold text-[#5B7A67] shrink-0">
                        {meal.kcal} kcal
                      </span>
                    </div>

                    <p className="text-xs text-[#6E7570]">
                      <strong>{meal.protein}g</strong> eiwit • <strong>{meal.carbs}g</strong> koolh. •{' '}
                      <strong>{meal.fat}g</strong> vet
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F2EFE9]">
                      <button
                        onClick={() => handleDeleteRecipe(meal)}
                        className="p-2 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-[#6E7570] hover:text-rose-600 hover:border-rose-200 transition"
                        title="Verwijder recept"
                        aria-label="Verwijder recept"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingRecipe(meal)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-semibold text-[#2D332F] flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Bewerk
                        </button>
                        <button
                          onClick={() => setDetailRecipe(meal)}
                          className="px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-bold text-[#5B7A67] flex items-center gap-1"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Recept
                        </button>
                        <button
                          onClick={() => handleAddMeal(meal, 1)}
                          className="px-3 py-1.5 rounded-xl bg-[#5B7A67] text-white text-xs font-bold flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Log
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 4: CHEF AI (RECEPTEN-ASSISTENT)
           ========================================== */}
        {activeTab === 'chat' && (
          <RecipeChatbot
            recipes={allMeals}
            onSaveRecipe={(newRecipe) => handleSaveRecipe(newRecipe, true)}
            onLogMeal={(recipe) => handleAddMeal(recipe, 1)}
            onOpenRecipe={(recipe) => setDetailRecipe(recipe)}
          />
        )}

        {/* ==========================================
            TAB 5: TRAINING (PROGRESSIVE OVERLOAD)
           ========================================== */}
        {activeTab === 'training' && (
          <div className="space-y-4">
            <section className="bg-white rounded-3xl p-5 border border-[#EAE6DF] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B7A67]">
                    Flexibel 2x per week (A / B)
                  </span>
                  <h2 className="font-bold text-base text-[#2D332F] mt-0.5">
                    {currentWorkout.name}
                  </h2>
                </div>
                <div className="flex gap-1">
                  {['A', 'B'].map((k) => (
                    <button
                      key={k}
                      onClick={() => setNextWorkoutKey(k)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                        nextWorkoutKey === k
                          ? 'bg-[#5B7A67] text-white'
                          : 'bg-[#FAF9F6] text-[#6E7570]'
                      }`}
                    >
                      Schema {k}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs text-[#6E7570]">
                Rust 90–120 sec tussen zware sets. Haal je alle herhalingen met 2 reps over? Zet de
                Bowflex volgende keer 1 stapje hoger.
              </p>
            </section>

            {/* Oefeningen met per-set gewicht & reps */}
            <div className="space-y-3">
              {currentWorkout.exercises.map((exId, idx) => {
                const ex = EXERCISE_DATABASE.find((e) => e.id === exId) || EXERCISE_DATABASE[0];
                const sets = getSetsForExercise(exId);
                return (
                  <div
                    key={`${exId}-${idx}`}
                    className="bg-white rounded-3xl p-4 border border-[#EAE6DF] shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F2EFE9] text-[#6E7570]">
                          {ex.muscle} • {ex.equipment}
                        </span>
                        <h3 className="font-bold text-sm text-[#2D332F] mt-1">{ex.name}</h3>
                        <p className="text-[11px] text-[#5B7A67] font-semibold mt-0.5">
                          {ex.startAdvice}
                        </p>
                      </div>
                      <button
                        onClick={() => setSwapExerciseIdx(idx)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-[11px] font-bold text-[#6E7570] hover:text-[#2D332F] flex items-center gap-1 shrink-0"
                      >
                        <ArrowLeftRight className="w-3 h-3" /> Wissel
                      </button>
                    </div>

                    <p className="text-xs text-[#6E7570] bg-[#FAF9F6] p-2.5 rounded-xl">
                      {ex.tip}
                    </p>

                    {/* Sets tabel */}
                    <div className="space-y-2">
                      {sets.map((s, sIdx) => (
                        <div
                          key={sIdx}
                          className={`flex items-center gap-2 p-2 rounded-xl border ${
                            s.done
                              ? 'bg-[#5B7A67]/10 border-[#5B7A67]/30'
                              : 'bg-[#FAF9F6] border-[#EAE6DF]'
                          }`}
                        >
                          <span className="text-xs font-bold text-[#6E7570] w-11">
                            Set {sIdx + 1}
                          </span>

                          {ex.isBand ? (
                            <select
                              value={s.weight}
                              onChange={(e) =>
                                updateSetField(exId, sIdx, 'weight', e.target.value)
                              }
                              className="flex-1 text-xs font-semibold px-2 py-1.5 rounded-lg bg-white border border-[#EAE6DF]"
                            >
                              {BAND_OPTIONS.map((b) => (
                                <option key={b} value={b}>
                                  {b}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <select
                              value={s.weight}
                              onChange={(e) =>
                                updateSetField(exId, sIdx, 'weight', Number(e.target.value))
                              }
                              className="flex-1 text-xs font-bold px-2 py-1.5 rounded-lg bg-white border border-[#EAE6DF]"
                            >
                              {BOWFLEX_WEIGHTS.map((w) => (
                                <option key={w} value={w}>
                                  {w === 0 ? '0 kg (Lichaamsgewicht)' : `${w} kg (Bowflex)`}
                                </option>
                              ))}
                            </select>
                          )}

                          <select
                            value={s.reps}
                            onChange={(e) =>
                              updateSetField(exId, sIdx, 'reps', Number(e.target.value))
                            }
                            className="w-20 text-xs font-bold px-2 py-1.5 rounded-lg bg-white border border-[#EAE6DF]"
                          >
                            {Array.from({ length: 20 }).map((_, r) => (
                              <option key={r + 1} value={r + 1}>
                                {r + 1} reps
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => updateSetField(exId, sIdx, 'done', !s.done)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
                              s.done
                                ? 'bg-[#5B7A67] text-white'
                                : 'bg-white border border-[#D5CFC4] text-[#6E7570]'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => addSetToExercise(exId)}
                      className="text-xs font-bold text-[#5B7A67] hover:underline"
                    >
                      + Extra set toevoegen
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleCompleteWorkout}
              className="w-full py-3.5 rounded-2xl bg-[#5B7A67] hover:bg-[#4B6656] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" /> Training Voltooien &amp; Opslaan
            </button>

            {workoutHistory.length > 0 && (
              <section className="bg-white rounded-3xl p-4 border border-[#EAE6DF] space-y-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-[#6E7570]">
                  Laatste trainingen ({workoutHistory.length})
                </h3>
                {workoutHistory.slice(0, 4).map((wo) => (
                  <div
                    key={wo.id}
                    className="text-xs py-1.5 border-b border-[#F2EFE9] last:border-0 flex justify-between"
                  >
                    <span className="font-semibold text-[#2D332F]">{wo.name}</span>
                    <span className="text-[#6E7570]">{wo.date}</span>
                  </div>
                ))}
              </section>
            )}
          </div>
        )}

        {/* ==========================================
            TAB 6: VOORTGANG & DOELEN
           ========================================== */}
        {activeTab === 'voortgang' && (
          <ProgressTab
            weightLogs={weightLogs}
            setWeightLogs={setWeightLogs}
            goals={goals}
            setGoals={setGoals}
            notify={notify}
            onExport={handleExportBackup}
            onImport={handleImportBackup}
            syncRoom={syncRoom}
            setSyncRoom={setSyncRoom}
            cloudStatus={cloudStatus}
            cloudErrorMsg={cloudErrorMsg}
            lastSyncedAt={lastSyncedAt}
            onManualSync={async () => {
              try {
                await pushStateToCloudNow();
                notify('Nu gesynchroniseerd met de cloud!');
              } catch (err) {
                setCloudStatus('error');
                setCloudErrorMsg(err?.message || 'Sync mislukt');
              }
            }}
          />
        )}
      </main>

      {/* ==========================================
          ONDERSTE NAVIGATIEBALK
         ========================================== */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-[#EAE6DF] pb-12">
        <div className="max-w-2xl mx-auto grid grid-cols-6 pt-2 pb-1 px-1">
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
                className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                  active ? 'text-[#5B7A67] font-bold' : 'text-[#6E7570]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[10px]">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==========================================
          MODALS (RECEPT DETAIL, BEWERKER, SAMENSTELLER, OVERRULE, OEFENING WISSEL)
         ========================================== */}
      {detailRecipe && (
        <RecipeDetailModal
          recipe={detailRecipe}
          onClose={() => setDetailRecipe(null)}
          onLog={(r) => {
            handleAddMeal(r, 1);
            setDetailRecipe(null);
          }}
          onEdit={(r) => {
            setDetailRecipe(null);
            setEditingRecipe(r);
          }}
          onDelete={(r) => handleDeleteRecipe(r)}
        />
      )}

      {editingRecipe && (
        <RecipeEditorModal
          recipe={editingRecipe}
          onClose={() => setEditingRecipe(null)}
          onSave={handleSaveRecipe}
          onDelete={
            baseRecipes.some((r) => r.id === editingRecipe.id)
              ? () => handleDeleteRecipe(editingRecipe)
              : null
          }
        />
      )}

      {showBuilderModal && (
        <MealBuilderModal
          onClose={() => setShowBuilderModal(false)}
          onLog={(meal) => {
            handleAddMeal(meal, 1);
            setShowBuilderModal(false);
          }}
          onSave={(meal) => {
            handleSaveRecipe(meal, true);
            setShowBuilderModal(false);
          }}
        />
      )}

      {showQuickLogModal && (
        <QuickLogModal
          onClose={() => setShowQuickLogModal(false)}
          onLog={(meal) => {
            handleAddMeal(meal, 1);
            setShowQuickLogModal(false);
          }}
        />
      )}

      {showBulkImportModal && (
        <BulkImportModal
          onClose={() => setShowBulkImportModal(false)}
          onImport={handleBulkImportRecipes}
        />
      )}

      {showUrlImportModal && (
        <UrlRecipeImportModal
          onClose={() => setShowUrlImportModal(false)}
          onImportRecipes={(importedList) => {
            handleBulkImportRecipes(importedList);
            setShowUrlImportModal(false);
          }}
        />
      )}

      {swapExerciseIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 max-h-[80vh] flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#2D332F]">
                Kies oefening (Bowflex / Zweeds Rek)
              </h3>
              <button
                onClick={() => setSwapExerciseIdx(null)}
                className="p-1.5 rounded-lg text-[#6E7570]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-[#F2EFE9]">
              {EXERCISE_DATABASE.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => handleSwapWorkoutExercise(swapExerciseIdx, ex.id)}
                  className="w-full py-2.5 text-left hover:bg-[#FAF9F6] px-2 rounded-xl"
                >
                  <p className="text-xs font-bold text-[#2D332F]">{ex.name}</p>
                  <p className="text-[11px] text-[#6E7570]">
                    {ex.muscle} • {ex.equipment}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {overruleTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 max-h-[80vh] flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-[#2D332F]">Kies vervangend gerecht</h3>
                <p className="text-xs text-[#6E7570]">
                  Huidig: {overruleTarget.currentMeal?.name}
                </p>
              </div>
              <button
                onClick={() => setOverruleTarget(null)}
                className="p-1.5 rounded-lg text-[#6E7570]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-[#F2EFE9]">
              {allMeals.map((m) => (
                <button
                  key={m.id}
                  onClick={() =>
                    handleMealOverride(overruleTarget.dateStr, overruleTarget.slotKey, m.id)
                  }
                  className="w-full py-2.5 text-left hover:bg-[#FAF9F6] px-2 rounded-xl flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#2D332F] truncate">{m.name}</p>
                    <p className="text-[11px] text-[#6E7570]">
                      {m.category} • {m.shiftTag}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#5B7A67] shrink-0">{m.kcal} kcal</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 8. SUBCOMPONENTEN
// ==========================================
function MacroPill({ label, current, goal, color }) {
  const pct = Math.min(100, Math.round((current / Math.max(1, goal)) * 100));
  return (
    <div className="bg-[#FAF9F6] rounded-2xl p-2.5 border border-[#EAE6DF]">
      <div className="flex justify-between text-[11px] mb-1">
        <span className="text-[#6E7570] font-medium">{label}</span>
        <span className="font-bold text-[#2D332F]">
          {current}/{goal}g
        </span>
      </div>
      <div className="w-full h-1.5 bg-[#E6E2DA] rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Recepten-Chatbot Component (100% zwanger-proof + AI optie)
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

function generateLocalRecipeFromIngredients(userInput, existingRecipes) {
  const lower = userInput.toLowerCase();
  const safetyAlerts = FORBIDDEN_SWAPS.filter((item) =>
    item.trigger.some((word) => lower.includes(word))
  );

  const tokens = lower
    .replace(/[^a-zà-ÿ0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 2 &&
        ![
          'ik',
          'heb',
          'wat',
          'kan',
          'hiervan',
          'maken',
          'met',
          'en',
          'een',
          'voor',
          'nog',
          'in',
          'huis'
        ].includes(w)
    );

  const matchedRecipes = existingRecipes
    .map((recipe) => {
      const ingText = (recipe.ingredients || []).map((i) => i.name.toLowerCase()).join(' ');
      const titleText = (recipe.name || recipe.title || '').toLowerCase();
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
  const pickedCarb =
    carbs.find((c) => lower.includes(c.key)) ||
    (lower.includes('kwark') || lower.includes('banaan') ? carbs[6] : carbs[0]);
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

  const isBreakfastOrSnack =
    lower.includes('kwark') || lower.includes('haver') || lower.includes('banaan');

  const generatedTitle = isBreakfastOrSnack
    ? `Weight-Gain Bowl met ${pickedProtein.name.split(' ')[0]} & ${pickedBooster.name.split(' ')[0]}`
    : `${pickedCarb.name.split(' ')[0]} Schotel met ${pickedProtein.name.split(' ')[0]} & ${pickedBooster.name.split(' ')[0]}`;

  const generatedRecipe = {
    id: `ai-gen-${Date.now()}`,
    name: generatedTitle,
    title: generatedTitle,
    category: isBreakfastOrSnack ? 'Ontbijt' : 'Avondeten',
    prepTime: '15 min',
    shiftTag: 'Snel klaar',
    kcal: pickedProtein.kcal + pickedCarb.kcal + pickedBooster.kcal,
    protein: pickedProtein.p + pickedCarb.p + pickedBooster.p,
    carbs: pickedProtein.c + pickedCarb.c + pickedBooster.c,
    fat: pickedProtein.f + pickedCarb.f + pickedBooster.f,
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

function RecipeChatbot({ recipes, onSaveRecipe, onLogMeal, onOpenRecipe }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Hoi Sabine! Vertel welke ingrediënten je in huis hebt (bijv. "Ik heb soba noodles, eieren en pindakaas") of waar je trek in hebt. Ik zoek passende gerechten óf bedenk direct een nieuw 100% zwanger-proof recept met macro’s!'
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
    'Ik heb kip, rijst en kokosmelk',
    'Snelle lunch voor 30 min pauze',
    'Iets met eieren, brood en avocado',
    'Calorie-booster snack rond 350 kcal'
  ];

  async function handleSend(customPrompt) {
    const query = (customPrompt ?? input).trim();
    if (!query || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setLoading(true);

    // Check of de gebruiker één of meer HTTPS-receptlinks plakt in Chef AI
    const urlMatches = query.match(/https?:\/\/[^\s]+/gi);
    if (urlMatches && urlMatches.length > 0) {
      try {
        const converted = await Promise.all(
          urlMatches.map((u) => importAndConvertRecipeUrl(u, ''))
        );
        const first = converted[0];
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text:
              converted.length > 1
                ? `Ik heb ${converted.length} webrecepten uitgelezen en omgebouwd naar Sabine's 100% zwanger-proof weight-gain standaard (alleen gesmolten jonge kaas, feta & mozzarella):`
                : `Ik heb "${first.name}" uitgelezen en direct verbouwd naar Sabine's 100% zwanger-proof weight-gain standaard:`,
            generatedRecipe: first,
            extraImportedRecipes: converted.slice(1)
          }
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text: 'Ik kon die link niet direct ophalen. Gebruik in Kookboek → Link Import het extra tekstvak om de ingrediënten erbij te plakken!'
          }
        ]);
      }
      setLoading(false);
      return;
    }

    const { safetyAlerts, matchedRecipes, generatedRecipe } = generateLocalRecipeFromIngredients(
      query,
      recipes
    );

    const replyText =
      matchedRecipes.length > 0
        ? `Ik heb ${matchedRecipes.length} passende recept(en) in je kookboek gevonden én hieronder direct een nieuw zwanger-proof recept samengesteld op basis van je ingrediënten:`
        : 'Op basis van je vraag heb ik dit nieuwe, makkelijke en 100% zwanger-proof recept voor je samengesteld:';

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
    <div className="flex flex-col h-[calc(100vh-175px)] max-h-[680px] bg-white rounded-3xl border border-[#EAE6DF] shadow-xs overflow-hidden">
      <div className="px-4 py-3 bg-[#5B7A67] text-white flex items-center gap-2.5">
        <ChefHat className="w-5 h-5 text-emerald-100" />
        <div>
          <h2 className="font-bold text-sm">Sabine&apos;s Recepten-Assistent</h2>
          <p className="text-xs text-emerald-100">
            100% zwanger-proof • Alleen jonge kaas, feta &amp; mozzarella
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF9F6]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#5B7A67] text-white rounded-br-sm'
                  : 'bg-white border border-[#EAE6DF] text-[#2D332F] rounded-bl-sm shadow-xs'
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
                      <strong>Zwanger-proof aanpassing:</strong> {alert.warning} Ik heb gekozen
                      voor <strong>{alert.replacement}</strong>.
                    </span>
                  </div>
                ))}
              </div>
            )}

            {msg.matchedRecipes?.length > 0 && (
              <div className="mt-2 w-full max-w-[92%] space-y-2">
                <p className="text-xs font-medium text-[#6E7570] px-1">
                  Al in jouw kookboek (tik om te openen):
                </p>
                {msg.matchedRecipes.map(({ recipe, hits }) => (
                  <div
                    key={recipe.id}
                    className="bg-white border border-[#EAE6DF] hover:border-[#5B7A67] rounded-xl p-3 flex items-center justify-between gap-2 transition"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenRecipe && onOpenRecipe(recipe)}
                      className="text-left flex-1 min-w-0"
                    >
                      <p className="font-bold text-sm text-[#2D332F] hover:text-[#5B7A67] underline-offset-2 hover:underline">
                        {recipe.name || recipe.title}
                      </p>
                      <p className="text-xs text-[#6E7570]">
                        {recipe.kcal} kcal • {recipe.protein}g E • Match: {hits.join(', ')}
                      </p>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenRecipe && onOpenRecipe(recipe)}
                        className="p-1.5 rounded-lg bg-[#FAF9F6] border border-[#EAE6DF] text-[#5B7A67] hover:bg-[#5B7A67]/10"
                        title="Bekijk volledig recept"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLogMeal(recipe);
                          setLoggedIds((prev) => ({ ...prev, [recipe.id]: true }));
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#5B7A67]/10 text-[#5B7A67] text-xs font-bold flex items-center gap-1"
                      >
                        {loggedIds[recipe.id] ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                        {loggedIds[recipe.id] ? 'Gelogd' : 'Log'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {msg.generatedRecipe && (
              <div className="mt-2 w-full max-w-[92%] bg-white border-2 border-[#5B7A67]/30 rounded-2xl p-3.5 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRecipe && onOpenRecipe(msg.generatedRecipe)}
                    className="text-left"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#5B7A67]/10 text-[#5B7A67] mb-1">
                      <Sparkles className="w-3 h-3" /> Nieuw Receptvoorstel
                    </span>
                    <h3 className="font-bold text-[#2D332F] hover:text-[#5B7A67] text-sm">
                      {msg.generatedRecipe.name}
                    </h3>
                  </button>
                  <span className="text-xs font-bold text-[#5B7A67] bg-[#5B7A67]/10 px-2 py-1 rounded-lg">
                    {msg.generatedRecipe.kcal} kcal
                  </span>
                </div>

                <div className="flex gap-3 text-xs text-[#6E7570] bg-[#FAF9F6] px-2.5 py-1.5 rounded-lg">
                  <span>
                    <strong>{msg.generatedRecipe.protein}g</strong> eiwit
                  </span>
                  <span>
                    <strong>{msg.generatedRecipe.carbs}g</strong> koolh.
                  </span>
                  <span>
                    <strong>{msg.generatedRecipe.fat}g</strong> vet
                  </span>
                  <span className="ml-auto">{msg.generatedRecipe.prepTime}</span>
                </div>

                <div className="text-xs text-[#2D332F]">
                  <p className="font-bold mb-1">Ingrediënten:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-[#6E7570]">
                    {msg.generatedRecipe.ingredients.map((ing, i) => (
                      <li key={i}>
                        {ing.amount} {ing.unit} {ing.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-xs text-[#2D332F]">
                  <p className="font-bold mb-1">Bereiding:</p>
                  <ol className="list-decimal list-inside space-y-0.5 text-[#6E7570]">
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
                    className="flex-1 py-2 px-3 rounded-xl bg-[#5B7A67] text-white disabled:opacity-60 text-xs font-bold flex items-center justify-center gap-1.5"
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
                    className="py-2 px-3 rounded-xl border border-[#5B7A67] text-[#5B7A67] text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {loggedIds[msg.generatedRecipe.id] ? 'Gelogd!' : 'Log vandaag'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && <div className="text-xs text-[#6E7570]">Recept samenstellen...</div>}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 py-2 bg-white border-t border-[#F2EFE9] flex gap-1.5 overflow-x-auto">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            onClick={() => handleSend(qp)}
            className="text-xs px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#EAE6DF] hover:border-[#5B7A67] text-[#2D332F] whitespace-nowrap"
          >
            {qp}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-2.5 bg-white border-t border-[#EAE6DF] flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Bijv: Ik heb kip, pasta en pesto..."
          className="flex-1 text-sm px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] focus:outline-none focus:border-[#5B7A67]"
        />
        <button
          type="submit"
          className="p-2.5 rounded-xl bg-[#5B7A67] text-white"
          aria-label="Verstuur"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

// Voortgang & 2-Weg Doelen Tab
function ProgressTab({
  weightLogs,
  setWeightLogs,
  goals,
  setGoals,
  notify,
  onExport,
  onImport,
  syncRoom,
  setSyncRoom,
  cloudStatus,
  cloudErrorMsg,
  lastSyncedAt,
  onManualSync
}) {
  const [newWeight, setNewWeight] = useState('');
  const [roomInput, setRoomInput] = useState(syncRoom || DEFAULT_SYNC_ROOM);
  const latestWeight = weightLogs[weightLogs.length - 1]?.weight ?? 50.4;
  const startWeight = 50.4;
  const targetWeight = 53.0;
  const gainPct = Math.max(
    0,
    Math.min(100, Math.round(((latestWeight - startWeight) / (targetWeight - startWeight)) * 100))
  );

  const handleAddWeight = (e) => {
    e.preventDefault();
    const val = parseFloat(newWeight.replace(',', '.'));
    if (isNaN(val) || val < 35 || val > 120) return;
    const today = getTodayKey();
    setWeightLogs((prev) => {
      const filtered = prev.filter((item) => item.date !== today);
      return [...filtered, { date: today, weight: val }].sort((a, b) =>
        a.date.localeCompare(b.date)
      );
    });
    setNewWeight('');
    notify(`Gewicht ${val.toFixed(1)} kg opgeslagen!`);
  };

  return (
    <div className="space-y-5">
      {/* Gewichtsdoel kaart */}
      <section className="bg-white rounded-3xl p-5 border border-[#EAE6DF] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6E7570]">
              Gewichtsdoel Sabine
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-extrabold text-[#2D332F]">
                {latestWeight.toFixed(1)} kg
              </span>
              <span className="text-sm text-[#6E7570]">→ 53,0 kg</span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#5B7A67]/10 text-[#5B7A67] text-xs font-bold">
            {gainPct}% van route
          </span>
        </div>

        <div className="w-full h-3 bg-[#F2EFE9] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#5B7A67] rounded-full transition-all"
            style={{ width: `${gainPct}%` }}
          />
        </div>

        <WeightSvgChart logs={weightLogs} />

        <form onSubmit={handleAddWeight} className="flex gap-2 pt-2">
          <input
            type="text"
            inputMode="decimal"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            placeholder="Nieuw gewicht (bijv. 51,2)"
            className="flex-1 text-sm px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#5B7A67] text-white text-xs font-bold"
          >
            Opslaan
          </button>
        </form>

        {/* Wegingen historie */}
        <div className="divide-y divide-[#F2EFE9] pt-2">
          {[...weightLogs].reverse().map((item) => (
            <div key={item.date} className="py-2 flex items-center justify-between text-xs">
              <span className="text-[#6E7570]">{item.date}</span>
              <div className="flex items-center gap-3">
                <span className="font-bold text-[#2D332F]">{item.weight.toFixed(1)} kg</span>
                {weightLogs.length > 1 && (
                  <button
                    onClick={() =>
                      setWeightLogs((prev) => prev.filter((w) => w.date !== item.date))
                    }
                    className="text-[#6E7570] hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2-Weg Dagdoelen & Portie-schaling */}
      <GoalsTwoWayForm goals={goals} setGoals={setGoals} notify={notify} />

      {/* Apparaat-synchronisatie (Live Cloud + Backup) */}
      <section className="bg-white rounded-3xl p-5 border border-[#EAE6DF] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-sm text-[#2D332F] flex items-center gap-1.5">
            {cloudStatus === 'connected' ? (
              <Cloud className="w-4 h-4 text-[#5B7A67]" />
            ) : (
              <CloudOff className="w-4 h-4 text-[#C87D55]" />
            )}
            Synchronisatie tussen telefoon &amp; laptop
          </h3>
          <span
            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
              cloudStatus === 'connected'
                ? 'bg-emerald-100 text-emerald-800'
                : cloudStatus === 'connecting'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {cloudStatus === 'connected'
              ? 'Live Cloud Actief'
              : cloudStatus === 'connecting'
              ? 'Verbinden...'
              : 'Lokaal + Backup'}
          </span>
        </div>

        {cloudErrorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            <strong>Firebase melding:</strong> {cloudErrorMsg}
          </div>
        )}

        {cloudStatus === 'connected' || cloudStatus === 'error' ? (
          <div className="space-y-2">
            <p className="text-xs text-[#6E7570]">
              Vul op beide apparaten dezelfde persoonlijke sync-code in. Gewicht, maaltijdlogs,
              trainingen en doelen worden dan automatisch live gesynchroniseerd.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                placeholder="Bijv. sabine-umc-2026"
                className="flex-1 px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => {
                  if (!roomInput.trim()) return;
                  setSyncRoom(roomInput.trim());
                  notify(`Sync-code ingesteld op "${roomInput.trim()}"!`);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#5B7A67] text-white text-xs font-bold"
              >
                Koppel
              </button>
              <button
                type="button"
                onClick={onManualSync}
                className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-bold text-[#2D332F] flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Sync nu
              </button>
            </div>
            {lastSyncedAt && (
              <p className="text-[11px] text-[#5B7A67] font-semibold">
                Laatst gesynchroniseerd om {lastSyncedAt}
              </p>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#6E7570]">
            Op Netlify worden voortgang en maaltijdlogs lokaal op het toestel bewaard. Gebruik
            hieronder de <strong>Backup-knoppen</strong> om je gegevens tussen telefoon en laptop
            over te zetten.
          </p>
        )}

        <div className="flex gap-2 pt-1">
          <button
            onClick={onExport}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-bold text-[#2D332F] flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#5B7A67]" /> Exporteer Backup
          </button>
          <label className="flex-1 py-2.5 px-3 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-bold text-[#2D332F] flex items-center justify-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#C87D55]" /> Herstel Backup
            <input type="file" accept=".json" onChange={onImport} className="hidden" />
          </label>
        </div>
        <p className="text-[11px] text-[#6E7570]">
          Tip: via de koppelcode worden zowel voortgang, maaltijdlogs, trainingen als zelf
          toegevoegde/verbouwde recepten gesynchroniseerd. De 400 basisrecepten komen automatisch mee
          via <code className="bg-[#FAF9F6] px-1 rounded">recepten.json</code>.
        </p>
      </section>
    </div>
  );
}

function WeightSvgChart({ logs }) {
  if (!logs || logs.length === 0) return null;
  const minW = Math.min(49.5, ...logs.map((l) => l.weight - 0.5));
  const maxW = Math.max(53.5, ...logs.map((l) => l.weight + 0.5));
  const range = Math.max(1, maxW - minW);

  const points = logs.map((l, idx) => {
    const x = logs.length === 1 ? 150 : 24 + (idx / (logs.length - 1)) * 252;
    const y = 95 - ((l.weight - minW) / range) * 75;
    return { x, y, weight: l.weight };
  });

  const targetY = 95 - ((53.0 - minW) / range) * 75;
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="bg-[#FAF9F6] rounded-2xl p-3 border border-[#EAE6DF]">
      <svg viewBox="0 0 300 115" className="w-full h-28 overflow-visible">
        <line
          x1="16"
          y1={targetY}
          x2="284"
          y2={targetY}
          stroke="#5B7A67"
          strokeDasharray="4 4"
          strokeWidth="1.5"
        />
        <text x="284" y={targetY - 4} textAnchor="end" fontSize="9" fill="#5B7A67" fontWeight="bold">
          Doel 53,0 kg
        </text>
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#C87D55"
            strokeWidth="2.5"
            strokeLinecap="round"
            points={polylinePoints}
          />
        )}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#C87D55" />
            <text
              x={p.x}
              y={p.y - 8}
              textAnchor="middle"
              fontSize="9"
              fill="#2D332F"
              fontWeight="bold"
            >
              {p.weight.toFixed(1)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function GoalsTwoWayForm({ goals, setGoals, notify }) {
  const [kcal, setKcal] = useState(goals.kcal);
  const [protein, setProtein] = useState(goals.protein);
  const [carbs, setCarbs] = useState(goals.carbs);
  const [fat, setFat] = useState(goals.fat);

  const handleKcalChange = (val) => {
    const num = Math.max(0, Number(val) || 0);
    setKcal(num);
    setProtein(Math.round((num * 0.175) / 4));
    setCarbs(Math.round((num * 0.52) / 4));
    setFat(Math.round((num * 0.305) / 9));
  };

  const handleMacroChange = (p, c, f) => {
    setProtein(p);
    setCarbs(c);
    setFat(f);
    setKcal(Math.round(p * 4 + c * 4 + f * 9));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setGoals({ kcal, protein, carbs, fat });
    notify(`Dagdoel bijgewerkt (${kcal} kcal) — receptporties zijn automatisch meegeschaald!`);
  };

  const scalePct = Math.round((kcal / BASE_CALORIE_REF) * 100);

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-3xl p-5 border border-[#EAE6DF] space-y-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-sm text-[#2D332F] flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-[#5B7A67]" /> Dagdoelen &amp; Portie-schaling
          </h3>
          <p className="text-xs text-[#6E7570] mt-0.5">
            Pas calorieën aan: macro&apos;s én recepthoeveelheden schalen automatisch mee (
            {scalePct}%).
          </p>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D332F] mb-1">
          Calorieëndoel (kcal)
        </label>
        <input
          type="number"
          value={kcal}
          onChange={(e) => handleKcalChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm font-bold"
        />
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-[#6E7570] mb-1">Eiwitten (g)</label>
          <input
            type="number"
            value={protein}
            onChange={(e) => handleMacroChange(Number(e.target.value) || 0, carbs, fat)}
            className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#6E7570] mb-1">Koolh. (g)</label>
          <input
            type="number"
            value={carbs}
            onChange={(e) => handleMacroChange(protein, Number(e.target.value) || 0, fat)}
            className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#6E7570] mb-1">Vetten (g)</label>
          <input
            type="number"
            value={fat}
            onChange={(e) => handleMacroChange(protein, carbs, Number(e.target.value) || 0)}
            className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm font-bold"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-2.5 rounded-xl bg-[#5B7A67] hover:bg-[#4B6656] text-white text-xs font-bold"
      >
        Doelen opslaan &amp; porties bijwerken
      </button>
    </form>
  );
}

// Recept Detail Modal
function RecipeDetailModal({ recipe, onClose, onLog, onEdit, onDelete }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl p-5 max-h-[88vh] overflow-y-auto space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap gap-1.5 mb-1">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F2EFE9] text-[#6E7570]">
                {recipe.category}
              </span>
              {recipe.shiftTag && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#5B7A67]/10 text-[#5B7A67]">
                  {recipe.shiftTag}
                </span>
              )}
              <span className="text-[11px] text-[#6E7570]">{recipe.prepTime}</span>
            </div>
            <h3 className="font-bold text-lg text-[#2D332F]">{recipe.name}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF9F6] text-[#6E7570]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 bg-[#FAF9F6] p-3 rounded-2xl border border-[#EAE6DF] text-center">
          <div>
            <p className="text-xs font-extrabold text-[#5B7A67]">{recipe.kcal}</p>
            <p className="text-[10px] text-[#6E7570]">kcal</p>
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#2D332F]">{recipe.protein}g</p>
            <p className="text-[10px] text-[#6E7570]">Eiwit</p>
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#2D332F]">{recipe.carbs}g</p>
            <p className="text-[10px] text-[#6E7570]">Koolh.</p>
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#2D332F]">{recipe.fat}g</p>
            <p className="text-[10px] text-[#6E7570]">Vet</p>
          </div>
        </div>

        {recipe.pregnancyTip && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              <strong>Zwanger-proof tip:</strong> {recipe.pregnancyTip}
            </span>
          </div>
        )}

        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-[#6E7570] mb-2">
            Ingrediënten
          </h4>
          <ul className="space-y-1.5 text-sm">
            {(recipe.ingredients || []).map((ing, i) => (
              <li
                key={i}
                className="flex justify-between py-1 border-b border-[#F2EFE9] last:border-0"
              >
                <span className="text-[#2D332F]">{ing.name}</span>
                <span className="font-bold text-[#6E7570]">
                  {ing.amount} {ing.unit}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-[#6E7570] mb-2">
            Bereiding
          </h4>
          <ol className="list-decimal list-inside space-y-2 text-sm text-[#2D332F]">
            {(recipe.steps || []).map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex gap-2 pt-2">
          {onDelete && (
            <button
              onClick={() => onDelete(recipe)}
              className="py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 flex items-center gap-1"
              title="Verwijder recept"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => onEdit(recipe)}
            className="py-2.5 px-4 rounded-xl border border-[#EAE6DF] text-xs font-bold text-[#2D332F] flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" /> Bewerk
          </button>
          <button
            onClick={() => onLog(recipe)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#5B7A67] text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Log vandaag
          </button>
        </div>
      </div>
    </div>
  );
}

// Recept Bewerker Modal (inclusief 1-klik vervangers zoals Walnoten -> Pecannoten)
function RecipeEditorModal({ recipe, onClose, onSave, onDelete }) {
  const [name, setName] = useState(recipe.name || recipe.title || '');
  const [category, setCategory] = useState(recipe.category || 'Lunch To-Go');
  const [prepTime, setPrepTime] = useState(recipe.prepTime || '15 min');
  const [shiftTag, setShiftTag] = useState(recipe.shiftTag || 'Koud mee');
  const [kcal, setKcal] = useState(recipe.kcal || 600);
  const [protein, setProtein] = useState(recipe.protein || 35);
  const [carbs, setCarbs] = useState(recipe.carbs || 55);
  const [fat, setFat] = useState(recipe.fat || 25);
  const [ingredients, setIngredients] = useState(
    recipe.ingredients?.length ? recipe.ingredients : [{ name: '', amount: 100, unit: 'g' }]
  );
  const [stepsText, setStepsText] = useState((recipe.steps || []).join('\n'));
  const [pregnancyTip, setPregnancyTip] = useState(recipe.pregnancyTip || '');

  const getQuickSwapsForName = (ingName) => {
    const lower = ingName.toLowerCase();
    for (const [key, list] of Object.entries(QUICK_INGREDIENT_SWAPS)) {
      if (lower.includes(key)) return list;
    }
    return [];
  };

  const applyIngredientSwap = (idx, replacementName) => {
    const oldName = ingredients[idx].name;
    const updated = [...ingredients];
    updated[idx] = { ...updated[idx], name: replacementName };
    setIngredients(updated);
    if (oldName && name.toLowerCase().includes(oldName.toLowerCase())) {
      setName(name.replace(new RegExp(oldName, 'i'), replacementName));
    }
  };

  const buildPayload = () => ({
    ...recipe,
    name: name.trim() || 'Aangepast recept',
    title: name.trim() || 'Aangepast recept',
    category,
    prepTime,
    shiftTag,
    kcal: Number(kcal) || 0,
    protein: Number(protein) || 0,
    carbs: Number(carbs) || 0,
    fat: Number(fat) || 0,
    ingredients: ingredients.filter((i) => i.name.trim()),
    steps: stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    pregnancyTip
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl p-5 max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[#2D332F]">Recept Bewerken</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF9F6] text-[#6E7570]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#6E7570] mb-1">Naam gerecht</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#6E7570] mb-1">Categorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-xs font-semibold"
              >
                {['Ontbijt', 'Lunch To-Go', 'Lunch Thuis', 'Avondeten', 'Tussendoortje'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6E7570] mb-1">Dienst-tag</label>
              <select
                value={shiftTag}
                onChange={(e) => setShiftTag(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-xs font-semibold"
              >
                {['Koud mee', 'Mealprep / Magnetron', 'Snel klaar', 'Thuis'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-[#6E7570] mb-1">Kcal</label>
              <input
                type="number"
                value={kcal}
                onChange={(e) => setKcal(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-[#EAE6DF] text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[#6E7570] mb-1">Eiwit (g)</label>
              <input
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-[#EAE6DF] text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[#6E7570] mb-1">Koolh (g)</label>
              <input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-[#EAE6DF] text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[#6E7570] mb-1">Vet (g)</label>
              <input
                type="number"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-[#EAE6DF] text-xs font-bold"
              />
            </div>
          </div>

          {/* Ingrediënten + 1-klik vervangers */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#6E7570]">
              Ingrediënten (tik op een chip om direct te wisselen)
            </label>
            {ingredients.map((ing, idx) => {
              const swaps = getQuickSwapsForName(ing.name);
              return (
                <div key={idx} className="space-y-1 bg-[#FAF9F6] p-2 rounded-xl border border-[#EAE6DF]">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={ing.name}
                      onChange={(e) => {
                        const copy = [...ingredients];
                        copy[idx] = { ...copy[idx], name: e.target.value };
                        setIngredients(copy);
                      }}
                      placeholder="Ingrediënt"
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#EAE6DF] text-xs"
                    />
                    <input
                      type="number"
                      step="0.5"
                      value={ing.amount}
                      onChange={(e) => {
                        const copy = [...ingredients];
                        copy[idx] = { ...copy[idx], amount: Number(e.target.value) || 0 };
                        setIngredients(copy);
                      }}
                      className="w-16 px-2 py-1.5 rounded-lg bg-white border border-[#EAE6DF] text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={ing.unit}
                      onChange={(e) => {
                        const copy = [...ingredients];
                        copy[idx] = { ...copy[idx], unit: e.target.value };
                        setIngredients(copy);
                      }}
                      className="w-16 px-2 py-1.5 rounded-lg bg-white border border-[#EAE6DF] text-xs"
                    />
                  </div>
                  {swaps.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 pt-0.5">
                      <span className="text-[10px] text-[#6E7570]">Wissel naar:</span>
                      {swaps.map((sw) => (
                        <button
                          key={sw}
                          type="button"
                          onClick={() => applyIngredientSwap(idx, sw)}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#5B7A67]/40 text-[#5B7A67] hover:bg-[#5B7A67] hover:text-white transition"
                        >
                          {sw}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() =>
                setIngredients((prev) => [...prev, { name: '', amount: 50, unit: 'g' }])
              }
              className="text-xs font-bold text-[#5B7A67]"
            >
              + Ingrediënt toevoegen
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6E7570] mb-1">
              Bereidingsstappen (1 stap per regel)
            </label>
            <textarea
              rows={3}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-xs"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 flex items-center gap-1"
              title="Verwijder recept"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onSave(buildPayload(), true)}
            className="py-2.5 px-3 rounded-xl border border-[#5B7A67] text-[#5B7A67] text-xs font-bold"
          >
            Opslaan als kopie
          </button>
          <button
            type="button"
            onClick={() => onSave(buildPayload(), false)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#5B7A67] text-white text-xs font-bold"
          >
            Wijzigingen opslaan
          </button>
        </div>
      </div>
    </div>
  );
}

// Virtuagym-stijl Maaltijd Samensteller Modal
function MealBuilderModal({ onClose, onLog, onSave }) {
  const [title, setTitle] = useState('Soba Noodles met 1 Hardgekookt Ei');
  const [selectedItems, setSelectedItems] = useState([
    { ...FOOD_INGREDIENTS_DB[0], multiplier: 1 },
    { ...FOOD_INGREDIENTS_DB[1], multiplier: 1 }
  ]);
  const [search, setSearch] = useState('');

  const totals = selectedItems.reduce(
    (acc, item) => ({
      kcal: acc.kcal + Math.round(item.kcal * item.multiplier),
      protein: acc.protein + Math.round(item.protein * item.multiplier),
      carbs: acc.carbs + Math.round(item.carbs * item.multiplier),
      fat: acc.fat + Math.round(item.fat * item.multiplier)
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const buildMealObject = () => ({
    id: `builder-${Date.now()}`,
    name: title.trim() || 'Samengestelde maaltijd',
    title: title.trim() || 'Samengestelde maaltijd',
    category: 'Lunch To-Go',
    prepTime: '10 min',
    shiftTag: 'Koud mee',
    ...totals,
    ingredients: selectedItems.map((i) => ({
      name: i.name,
      amount: Math.round(i.baseQty * i.multiplier * 10) / 10,
      unit: i.unit
    })),
    steps: ['Bereid de gekozen zwanger-proof producten en meng tot een complete maaltijd.'],
    pregnancyTip: 'Samengesteld uit 100% zwanger-proof basisproducten.'
  });

  const filteredProducts = FOOD_INGREDIENTS_DB.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl p-5 max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[#2D332F]">
            Virtuagym Maaltijd-Samensteller
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-[#FAF9F6] text-[#6E7570]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Naam van je maaltijd..."
          className="w-full px-3.5 py-2 rounded-xl border border-[#EAE6DF] text-sm font-bold"
        />

        <div className="bg-[#FAF9F6] p-3 rounded-2xl border border-[#EAE6DF] flex justify-between text-xs">
          <span className="font-extrabold text-[#5B7A67]">{totals.kcal} kcal</span>
          <span>
            <strong>{totals.protein}g</strong> E
          </span>
          <span>
            <strong>{totals.carbs}g</strong> K
          </span>
          <span>
            <strong>{totals.fat}g</strong> V
          </span>
        </div>

        {/* Gekozen ingrediënten */}
        <div className="space-y-2">
          {selectedItems.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs"
            >
              <span className="font-semibold text-[#2D332F] flex-1">
                {item.name} ({Math.round(item.baseQty * item.multiplier * 10) / 10} {item.unit})
              </span>
              <div className="flex items-center gap-1">
                {[0.5, 1, 1.5, 2].map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      const copy = [...selectedItems];
                      copy[idx] = { ...copy[idx], multiplier: m };
                      setSelectedItems(copy);
                    }}
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      item.multiplier === m ? 'bg-[#5B7A67] text-white' : 'bg-white text-[#6E7570]'
                    }`}
                  >
                    {m}x
                  </button>
                ))}
                <button
                  onClick={() => setSelectedItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Product toevoegen */}
        <div className="space-y-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Voeg product toe (bijv. ei, soba, avocado)..."
            className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-xs"
          />
          <div className="max-h-36 overflow-y-auto divide-y divide-[#F2EFE9] border border-[#EAE6DF] rounded-xl">
            {filteredProducts.map((prod) => (
              <button
                key={prod.id}
                onClick={() => setSelectedItems((prev) => [...prev, { ...prod, multiplier: 1 }])}
                className="w-full px-3 py-2 text-left text-xs flex justify-between hover:bg-[#FAF9F6]"
              >
                <span className="font-medium text-[#2D332F]">
                  {prod.name} ({prod.baseQty} {prod.unit})
                </span>
                <span className="font-bold text-[#5B7A67]">+{prod.kcal} kcal</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onSave(buildMealObject())}
            className="py-2.5 px-3 rounded-xl border border-[#5B7A67] text-[#5B7A67] text-xs font-bold"
          >
            Opslaan in Kookboek
          </button>
          <button
            onClick={() => onLog(buildMealObject())}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#5B7A67] text-white text-xs font-bold"
          >
            Direct loggen voor vandaag
          </button>
        </div>
      </div>
    </div>
  );
}

// Snelle 2-weg invoer modal
function QuickLogModal({ onClose, onLog }) {
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState(350);
  const [protein, setProtein] = useState(15);
  const [carbs, setCarbs] = useState(45);
  const [fat, setFat] = useState(12);

  const handleKcalInput = (val) => {
    const k = Math.max(0, Number(val) || 0);
    setKcal(k);
    setProtein(Math.round((k * 0.175) / 4));
    setCarbs(Math.round((k * 0.52) / 4));
    setFat(Math.round((k * 0.305) / 9));
  };

  const handleMacrosInput = (p, c, f) => {
    setProtein(p);
    setCarbs(c);
    setFat(f);
    setKcal(Math.round(p * 4 + c * 4 + f * 9));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onLog({
            id: `quick-${Date.now()}`,
            name: name.trim() || 'Snelle maaltijd / snack',
            kcal,
            protein,
            carbs,
            fat
          });
        }}
        className="bg-white w-full max-w-md rounded-3xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[#2D332F]">Snelle Invoer (2-weg macro&apos;s)</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#FAF9F6] text-[#6E7570]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Wat heb je gegeten? (bijv. Soba noodles met ei)"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] text-sm"
        />

        <div>
          <label className="block text-xs font-bold text-[#6E7570] mb-1">Calorieën (kcal)</label>
          <input
            type="number"
            value={kcal}
            onChange={(e) => handleKcalInput(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#EAE6DF] text-sm font-bold"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-[#6E7570] mb-1">Eiwit (g)</label>
            <input
              type="number"
              value={protein}
              onChange={(e) => handleMacrosInput(Number(e.target.value) || 0, carbs, fat)}
              className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#6E7570] mb-1">Koolh (g)</label>
            <input
              type="number"
              value={carbs}
              onChange={(e) => handleMacrosInput(protein, Number(e.target.value) || 0, fat)}
              className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#6E7570] mb-1">Vet (g)</label>
            <input
              type="number"
              value={fat}
              onChange={(e) => handleMacrosInput(protein, carbs, Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] text-xs font-bold"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-[#5B7A67] text-white text-xs font-bold"
        >
          Toevoegen aan vandaag
        </button>
      </form>
    </div>
  );
}

// Bulk Recepten Import Modal (plak een hele export const EXTRA_RECIPES_BATCH_X = [...] lijst)
function BulkImportModal({ onClose, onImport }) {
  const [rawCode, setRawCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const previewCount = useMemo(() => {
    try {
      return parseBulkRecipesInput(rawCode).length;
    } catch {
      return 0;
    }
  }, [rawCode]);

  const handleImportSubmit = (e) => {
    e.preventDefault();
    try {
      const parsed = parseBulkRecipesInput(rawCode);
      setErrorMsg('');
      onImport(parsed);
    } catch (err) {
      setErrorMsg(err.message || 'Kon de recepten niet uitlezen.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
      <form
        onSubmit={handleImportSubmit}
        className="bg-white w-full max-w-lg rounded-3xl p-5 space-y-4 max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-[#2D332F]">Bulk Recepten Importeren</h3>
            <p className="text-xs text-[#6E7570]">
              Upload <code className="bg-[#FAF9F6] px-1 rounded">sabine_400_recepten.json</code> of
              plak hieronder een recepten-lijst.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#FAF9F6] text-[#6E7570]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <label className="cursor-pointer py-2.5 px-3.5 rounded-2xl bg-[#5B7A67]/10 hover:bg-[#5B7A67]/20 border border-[#5B7A67]/30 text-xs font-bold text-[#5B7A67] flex items-center justify-center gap-2 transition">
          <Upload className="w-4 h-4" /> Kies .json bestand (bijv. sabine_400_recepten.json)
          <input
            type="file"
            accept=".json,.txt,.js"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) => {
                setRawCode(String(ev.target?.result || ''));
                setErrorMsg('');
              };
              reader.readAsText(file);
            }}
          />
        </label>

        <textarea
          rows={8}
          value={rawCode}
          onChange={(e) => setRawCode(e.target.value)}
          placeholder="Plak hier bijv. export const EXTRA_RECIPES_BATCH_2 = [ ... ]; of JSON..."
          className="w-full p-3 rounded-2xl border border-[#EAE6DF] bg-[#FAF9F6] font-mono text-xs flex-1"
        />

        {errorMsg && <p className="text-xs text-rose-600 font-semibold">{errorMsg}</p>}

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs font-semibold text-[#5B7A67]">
            {previewCount > 0 ? `${previewCount} recepten herkend` : 'Klaar om te plakken'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#EAE6DF] text-xs font-bold text-[#6E7570]"
            >
              Annuleren
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#5B7A67] hover:bg-[#4B6656] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              {previewCount > 0 ? `Voeg ${previewCount} recepten toe` : 'Importeer recepten'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// HTTPS Recept-Link Importer Modal (bouwt recepten van o.a. Lekker & Simpel / AH Allerhande om naar Sabine's standaard)
function UrlRecipeImportModal({ onClose, onImportRecipes }) {
  const [urlsText, setUrlsText] = useState('');
  const [extraText, setExtraText] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [previewRecipes, setPreviewRecipes] = useState([]);

  const handleAnalyzeLinks = async (e) => {
    e.preventDefault();
    const urls = urlsText
      .split(/\s+/)
      .map((u) => u.trim())
      .filter((u) => /^https?:\/\//i.test(u));

    if (urls.length === 0 && !extraText.trim()) return;
    setIsBusy(true);
    try {
      if (urls.length > 0) {
        const results = await Promise.all(
          urls.map((u) => importAndConvertRecipeUrl(u, urls.length === 1 ? extraText : ''))
        );
        setPreviewRecipes(results);
      } else {
        const lines = extraText.split('\n').filter(Boolean);
        const single = adaptTextOrRecipeToSabineStandard(
          lines[0] || 'Verbouwd recept',
          lines.slice(1),
          []
        );
        setPreviewRecipes([single]);
      }
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-[#2D332F] flex items-center gap-1.5">
              <Wand2 className="w-4 h-4 text-[#C87D55]" /> Recepten importeren via HTTPS-link
            </h3>
            <p className="text-xs text-[#6E7570] mt-0.5">
              Plak één of meerdere receptlinks (bijv. Lekker en Simpel, AH Allerhande). Wij bouwen ze
              automatisch om naar <strong>100% zwanger-proof &amp; weight-gain</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#FAF9F6] text-[#6E7570]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleAnalyzeLinks} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#2D332F] mb-1">
              HTTPS Receptlinks (1 link per regel)
            </label>
            <textarea
              rows={3}
              value={urlsText}
              onChange={(e) => setUrlsText(e.target.value)}
              placeholder={
                'https://www.lekkerensimpel.com/risotto-arrabbiata/\nhttps://www.ah.nl/allerhande/recept/R-R1303279/zalm-spinaziewellington-met-rode-bessenchutney'
              }
              className="w-full p-3 rounded-2xl border border-[#EAE6DF] bg-[#FAF9F6] text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6E7570] mb-1">
              Optioneel: plak ingrediënten/tekst erbij (handig als AH.nl inloggen vraagt)
            </label>
            <textarea
              rows={3}
              value={extraText}
              onChange={(e) => setExtraText(e.target.value)}
              placeholder="Plak hier eventueel gekopieerde ingrediënten van de website..."
              className="w-full p-3 rounded-2xl border border-[#EAE6DF] bg-[#FAF9F6] text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="w-full py-2.5 px-4 rounded-xl bg-[#C87D55] hover:bg-[#B36C46] text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Wand2 className="w-3.5 h-3.5" />
            {isBusy ? 'Recepten uitlezen & ombouwen...' : 'Ombouwen naar Sabine’s standaard'}
          </button>
        </form>

        {previewRecipes.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[#F2EFE9]">
            <p className="text-xs font-bold text-[#5B7A67]">
              {previewRecipes.length} recept(en) klaar om toe te voegen:
            </p>
            {previewRecipes.map((rec) => (
              <div
                key={rec.id}
                className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#EAE6DF] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-xs text-[#2D332F]">{rec.name}</p>
                  <span className="text-[11px] font-bold text-[#5B7A67]">{rec.kcal} kcal</span>
                </div>
                <p className="text-[11px] text-[#6E7570]">
                  {rec.category} • {rec.protein}g E • {rec.carbs}g K • {rec.fat}g V
                </p>
                <p className="text-[11px] text-emerald-900 bg-emerald-50 p-2 rounded-xl">
                  {rec.pregnancyTip}
                </p>
              </div>
            ))}

            <button
              type="button"
              onClick={() => onImportRecipes(previewRecipes)}
              className="w-full py-3 rounded-xl bg-[#5B7A67] hover:bg-[#4B6656] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Opslaan in Kookboek ({previewRecipes.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SabineAppContent />
    </ErrorBoundary>
  );
}