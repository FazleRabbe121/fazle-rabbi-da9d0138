// @ts-nocheck -- verbatim copy of the owner's pure Recipe Book logic (zenvik-source/src/server/recipeBookServer.ts); keep it unchanged so results match the original.
/* Types, default categories, studio picture, starter recipes, search and colour rules. No file system, no network. */
export interface RecipeIngredientItem {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  preparation?: string;
  isOptional?: boolean;
  notes?: string;
  uncertain?: boolean;
}

export interface RecipeGlasswareInfo {
  glassName: string;
  glassType: string;
  glassCapacity: string;
  glassPreparation: string;
  iceType: string;
  iceQuantity: string;
  glassDecoration: string;
}

export interface RecipeGarnishInfo {
  garnishName: string;
  garnishIngredients: string;
  garnishPreparation: string;
  garnishTechnique: string;
  garnishPlacement: string;
  finalPresentation: string;
}

export interface RecipeTechnicalInfo {
  classification: string;
  cocktailCategory: string;
  alcoholBase: string; // Optional — never required for Mocktails/Coffee/Food
  isAlcoholic: 'Alcoholic' | 'Non-Alcoholic' | 'Optional / Adaptable';
  flavorProfile: string;
  aroma: string;
  texture: string;
  sweetness: string;
  acidity: string;
  bitterness: string;
  color: string;
  abv: string;
  servingSize: string;
}

export interface RecipeProfessionalNotes {
  bartenderNotes: string;
  preparationTips: string;
  substitutionOptions: string;
  commonMistakes: string;
  servingTemperature: string;
  presentationNotes: string;
}

export interface IntelligentRecipeRecord {
  id: string;
  userId: string;
  // A. Basic Recipe Information
  name: string;
  category: string;
  recipeType: string;
  shortDescription: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;

  // B. Structured Ingredients
  structuredIngredients: RecipeIngredientItem[];
  ingredientsText: string; // Backward-compatible summary string

  // C. Preparation Instructions
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  totalTimeMinutes: number;
  mixingMethod: string;
  preparationInstructions: string;
  preparationSteps: string[];
  servingInstructions: string;
  recommendedSequence: string;

  // D. Glassware Information
  glassware: RecipeGlasswareInfo;

  // E. Garnish Information
  garnish: RecipeGarnishInfo;

  // F. Technical Recipe Information
  technical: RecipeTechnicalInfo;

  // G. Professional Notes
  professionalNotes: RecipeProfessionalNotes;

  // Section 10 — Distinct Image Slots (Never overwrite approved images automatically)
  mainImage?: string;
  aiPresentationImage?: string;
  referenceImages: string[];
  imageGenerationPrompt?: string;

  // Section 7 — OCR / Extraction Metadata
  extractedFromPhoto?: boolean;
  uncertainFields?: string[];
  aiSuggestedFields?: string[];
}

interface RecipeBookDatabaseFile {
  recipes: IntelligentRecipeRecord[];
  customCategories: string[];
  lastUpdated: string;
}

export const DEFAULT_RECIPE_CATEGORIES = [
  'Classic Cocktails',
  'Signature Cocktails',
  'Modern Cocktails',
  'Mocktails',
  'Coffee',
  'Tea',
  'Fresh Juices',
  'Smoothies',
  'Homemade Syrups',
  'Homemade Mixers',
  'Desserts',
  'Food Recipes',
  'Other Custom Recipes',
];
export function buildRealisticBeverageStudioSvgDataUrl(spec: {
  name: string;
  category: string;
  glassType: string;
  colorHex: string;
  secondaryHex: string;
  iceType: string;
  garnishLabel: string;
  isAlcoholic: string;
}): string {
  const glassLower = (spec.glassType || 'Coupe Glass').toLowerCase();
  const isCoupeOrMartini = glassLower.includes('coupe') || glassLower.includes('martini') || glassLower.includes('nick');
  const isHighballOrCollins = glassLower.includes('highball') || glassLower.includes('collins') || glassLower.includes('tall');
  const isCoffeeOrMug = glassLower.includes('mug') || glassLower.includes('cup') || glassLower.includes('latte');

  const glassPath = isCoupeOrMartini
    ? `<path d="M 240 210 Q 240 315 400 325 Q 560 315 560 210 Z" fill="url(#liquidGrad)" opacity="0.92"/>
       <path d="M 230 195 Q 235 320 400 330 Q 565 320 570 195 Z" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="4"/>
       <line x1="400" y1="330" x2="400" y2="485" stroke="rgba(255,255,255,0.6)" stroke-width="9"/>
       <ellipse cx="400" cy="490" rx="85" ry="14" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.55)" stroke-width="3"/>`
    : isHighballOrCollins
    ? `<rect x="305" y="165" width="190" height="310" rx="14" fill="url(#liquidGrad)" opacity="0.9"/>
       <rect x="298" y="145" width="204" height="340" rx="16" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="4.5"/>
       <rect x="298" y="468" width="204" height="22" rx="6" fill="rgba(255,255,255,0.35)"/>`
    : isCoffeeOrMug
    ? `<path d="M 290 220 L 305 460 Q 400 480 495 460 L 510 220 Z" fill="url(#liquidGrad)" opacity="0.94"/>
       <path d="M 284 205 L 300 468 Q 400 488 500 468 L 516 205 Z" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="5"/>
       <path d="M 512 255 Q 575 255 575 335 Q 575 410 503 410" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="10"/>`
    : `<rect x="285" y="235" width="230" height="235" rx="16" fill="url(#liquidGrad)" opacity="0.9"/>
       <rect x="277" y="210" width="246" height="270" rx="18" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="5"/>
       <rect x="277" y="455" width="246" height="28" rx="8" fill="rgba(255,255,255,0.38)"/>`;

  const iceLower = (spec.iceType || '').toLowerCase();
  const showIce = !iceLower.includes('no ice') && !iceLower.includes('neat') && !isCoupeOrMartini;
  const iceSvg = showIce
    ? `<g opacity="0.48">
         <rect x="335" y="255" width="68" height="68" rx="12" transform="rotate(-12 369 289)" fill="rgba(255,255,255,0.55)" stroke="rgba(255,255,255,0.85)" stroke-width="2"/>
         <rect x="398" y="295" width="64" height="64" rx="12" transform="rotate(15 430 327)" fill="rgba(255,255,255,0.45)" stroke="rgba(255,255,255,0.75)" stroke-width="2"/>
       </g>`
    : '';

  const garnishSvg = `<g>
    <circle cx="${isCoupeOrMartini ? 515 : 475}" cy="${isCoupeOrMartini ? 195 : 175}" r="36" fill="#f59e0b" opacity="0.92" stroke="#fef3c7" stroke-width="4"/>
    <path d="M ${isCoupeOrMartini ? 485 : 445} ${isCoupeOrMartini ? 185 : 165} Q ${isCoupeOrMartini ? 525 : 485} 125 ${isCoupeOrMartini ? 555 : 515} 165 Z" fill="#10b981" opacity="0.9"/>
  </g>`;

  const safeTitle = (spec.name || 'Signature Recipe').replace(/[<>&"']/g, '');
  const safeSub = `${spec.glassType || 'Hospitality Glass'} • ${spec.garnishLabel || 'Artisanal Garnish'}`.replace(
    /[<>&"']/g,
    ''
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
    <defs>
      <radialGradient id="bgGlow" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="55%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#05070b"/>
      </radialGradient>
      <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${spec.colorHex}"/>
        <stop offset="100%" stop-color="${spec.secondaryHex}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#bgGlow)"/>
    <ellipse cx="400" cy="495" rx="260" ry="38" fill="rgba(212,175,55,0.12)"/>
    <line x1="80" y1="495" x2="720" y2="495" stroke="rgba(212,175,55,0.35)" stroke-width="2"/>
    ${glassPath}
    ${iceSvg}
    ${garnishSvg}
    <rect x="40" y="34" width="230" height="34" rx="17" fill="rgba(15,23,42,0.82)" stroke="rgba(212,175,55,0.45)" stroke-width="1.5"/>
    <text x="155" y="56" font-family="sans-serif" font-size="12" font-weight="bold" fill="#fbbf24" text-anchor="middle" letter-spacing="1.2">${(spec.category || 'SIGNATURE').toUpperCase()}</text>
    <text x="400" y="545" font-family="serif" font-size="24" font-weight="bold" fill="#f8fafc" text-anchor="middle">${safeTitle}</text>
    <text x="400" y="572" font-family="sans-serif" font-size="13" fill="#cbd5e1" text-anchor="middle">${safeSub}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SEED_RECIPES: IntelligentRecipeRecord[] = [
  {
    id: 'rec-mango-mezcal-1',
    userId: 'default-user',
    name: 'Golden Mango & Tajín Mezcal Margarita',
    category: 'Signature Cocktails',
    recipeType: 'Cocktail',
    shortDescription:
      'A tropical-smoky five-star resort cocktail pairing ripe Alphonso mango puree with artisanal Espadín mezcal, fresh lime juice, agave nectar, and a spiced Tajín rim.',
    tags: ['mango', 'ম্যাংগো', 'mezcal', 'tequila', 'citrus', 'lime', 'tropical', 'spicy', 'signature', 'coupe'],
    isFavorite: true,
    createdAt: '2026-10-15T14:00:00.000Z',
    updatedAt: '2026-10-15T14:00:00.000Z',
    structuredIngredients: [
      { id: 'ing-1', name: 'Artisanal Espadín Mezcal (or Reposado Tequila)', quantity: '45', unit: 'ml', preparation: 'Chilled measure', isOptional: false, notes: 'Provides smoky agave backbone' },
      { id: 'ing-2', name: 'Fresh Ripe Mango Puree (Alphonso)', quantity: '35', unit: 'ml', preparation: 'Fine-strained smooth puree', isOptional: false, notes: 'Core mango flavor profile' },
      { id: 'ing-3', name: 'Freshly Squeezed Lime Juice', quantity: '25', unit: 'ml', preparation: 'Strained fresh daily', isOptional: false, notes: 'Balances mango sweetness' },
      { id: 'ing-4', name: 'Cointreau / Triple Sec Orange Liqueur', quantity: '15', unit: 'ml', preparation: 'Standard pour', isOptional: false, notes: 'Bright citrus lift' },
      { id: 'ing-5', name: 'Organic Blue Agave Syrup (or Homemade Mango Syrup)', quantity: '10', unit: 'ml', preparation: '2:1 dilution', isOptional: false, notes: 'Adjust to mango ripeness' },
      { id: 'ing-6', name: 'Fresh Red Chili Tincture', quantity: '2', unit: 'dashes', preparation: 'Dropper', isOptional: true, notes: 'Optional warm finish' },
    ],
    ingredientsText:
      '45 ml Artisanal Espadín Mezcal\n35 ml Fresh Ripe Mango Puree\n25 ml Fresh Lime Juice\n15 ml Cointreau Orange Liqueur\n10 ml Organic Agave Syrup\n2 dashes Chili Tincture (Optional)',
    prepTimeMinutes: 4,
    cookTimeMinutes: 0,
    totalTimeMinutes: 4,
    mixingMethod: 'Shaken & Double Strained',
    preparationInstructions:
      'Rim half of a chilled Coupe or Rocks glass with lime oil and Tajín chili-lime seasoning. Combine all liquid ingredients in a Boston shaker with cold solid ice cubes, hard-shake for 12 seconds, and double-strain.',
    preparationSteps: [
      'Chill a stemmed Coupe Glass at -5°C and apply a half-moon Tajín & sea-salt rim on the outer edge.',
      'Measure 45ml Mezcal, 35ml fresh Mango Puree, 25ml fresh Lime Juice, 15ml Cointreau, and 10ml Agave Syrup into a Boston shaker tin.',
      'Fill the shaker 2/3 full with cold, dense cubed ice and shake vigorously for 12–14 seconds to emulsify the mango puree.',
      'Double-strain through a Hawthorne and fine mesh strainer into the prepared chilled Coupe Glass.',
      'Clip a dehydrated mango spear and charred lime wheel on the rim and serve immediately.',
    ],
    servingInstructions: 'Serve straight up in a chilled half-rimmed Coupe Glass (or over a single crystal cube in a Rocks glass on request).',
    recommendedSequence: 'Prepare Glass & Rim -> Measure Syrups/Puree -> Measure Citrus -> Measure Spirits -> Hard Shake -> Double Strain -> Garnish',
    glassware: {
      glassName: 'Stemmed Crystal Coupe Glass',
      glassType: 'Coupe Glass',
      glassCapacity: '180 ml (6 oz)',
      glassPreparation: 'Pre-chilled with half Tajín & flaky sea-salt rim',
      iceType: 'Shaken with Cubed Ice, Served Neat (Straight Up)',
      iceQuantity: 'Shaker full for dilution; none in glass',
      glassDecoration: 'Half-moon Tajín chili-lime crust',
    },
    garnish: {
      garnishName: 'Dehydrated Mango Ribbon & Charred Lime Wheel',
      garnishIngredients: '1 Dehydrated Mango Slice, 1 Dehydrated Lime Wheel, 1 Micro Mint Sprig',
      garnishPreparation: 'Dehydrated at 58°C for 8 hours; lightly torched lime edge',
      garnishTechnique: 'Mini bamboo peg clipped to glass rim',
      garnishPlacement: 'Opposite the Tajín salted half of the rim',
      finalPresentation: 'Vibrant golden-amber elixir with velvety surface sheen and aromatic citrus-chili rim.',
    },
    technical: {
      classification: 'Tropical Agave Sour',
      cocktailCategory: 'Signature Cocktails',
      alcoholBase: 'Mezcal / Agave Spirit',
      isAlcoholic: 'Alcoholic',
      flavorProfile: 'Ripe Tropical Mango, Bright Citrus, Gentle Agave Smoke & Warm Chili Spice',
      aroma: 'Fresh Mango Blossom, Roasted Agave, Zesty Lime & Tajín',
      texture: 'Velvety, Silky Full-Bodied Emulsion',
      sweetness: 'Medium (3/5)',
      acidity: 'Crisp & Balanced (4/5)',
      bitterness: 'Low (1/5)',
      color: 'Vibrant Sunset Golden-Orange',
      abv: '16.5% ABV',
      servingSize: '130 ml finished pour',
    },
    professionalNotes: {
      bartenderNotes:
        'Always fine-strain fresh mango puree during prep so pulp fibers never clog the fine mesh strainer during high-volume service.',
      preparationTips:
        'Shake hard for a full 12 seconds — mango puree requires energetic aeration to achieve a glossy micro-foam.',
      substitutionOptions:
        'Substitute Blanco or Reposado Tequila for guests who prefer zero smoke, or replace Cointreau with Homemade Spiced Mango Syrup.',
      commonMistakes:
        'Rimming the entire glass edge (always leave half the rim clean so the guest can choose their spice level).',
      servingTemperature: '3°C to 5°C',
      presentationNotes: 'Present on a dark slate coaster with the garnish facing the guest at 2 o’clock.',
    },
    mainImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Golden Mango & Tajín Mezcal Margarita',
      category: 'Signature Cocktails',
      glassType: 'Coupe Glass',
      colorHex: '#f59e0b',
      secondaryHex: '#d97706',
      iceType: 'Neat',
      garnishLabel: 'Dehydrated Mango & Lime Wheel',
      isAlcoholic: 'Alcoholic',
    }),
    aiPresentationImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Golden Mango & Tajín Mezcal Margarita',
      category: 'Signature Cocktails',
      glassType: 'Coupe Glass',
      colorHex: '#f59e0b',
      secondaryHex: '#d97706',
      iceType: 'Neat',
      garnishLabel: 'Dehydrated Mango & Lime Wheel',
      isAlcoholic: 'Alcoholic',
    }),
    referenceImages: [],
  },
  {
    id: 'rec-mango-mocktail-2',
    userId: 'default-user',
    name: 'Tropical Mango, Passionfruit & Ginger Fizz Mocktail',
    category: 'Mocktails',
    recipeType: 'Mocktail',
    shortDescription:
      'A refreshing zero-proof beachside cooler crafted with Alphonso mango nectar, fresh passionfruit pulp, muddled mint, lime juice, and artisanal ginger beer.',
    tags: ['mango', 'ম্যাংগো', 'passionfruit', 'mocktail', 'non-alcoholic', 'ginger', 'highball', 'mint', 'citrus'],
    isFavorite: true,
    createdAt: '2026-10-18T11:30:00.000Z',
    updatedAt: '2026-10-18T11:30:00.000Z',
    structuredIngredients: [
      { id: 'ing-m1', name: 'Ripe Mango Puree / Nectar', quantity: '60', unit: 'ml', preparation: 'Chilled smooth puree', isOptional: false },
      { id: 'ing-m2', name: 'Fresh Passionfruit Pulp (or Syrup)', quantity: '25', unit: 'ml', preparation: 'Freshly scooped', isOptional: false },
      { id: 'ing-m3', name: 'Fresh Lime Juice', quantity: '20', unit: 'ml', preparation: 'Freshly squeezed', isOptional: false },
      { id: 'ing-m4', name: 'Fresh Spearmint Leaves', quantity: '8', unit: 'leaves', preparation: 'Clapped between palms', isOptional: false },
      { id: 'ing-m5', name: 'Artisanal Fiery Ginger Beer (or Soda Water)', quantity: '90', unit: 'ml', preparation: 'Chilled top-up', isOptional: false },
    ],
    ingredientsText:
      '60 ml Ripe Mango Puree\n25 ml Fresh Passionfruit Pulp\n20 ml Fresh Lime Juice\n8 Fresh Mint Leaves\n90 ml Chilled Artisanal Ginger Beer',
    prepTimeMinutes: 3,
    cookTimeMinutes: 0,
    totalTimeMinutes: 3,
    mixingMethod: 'Shaken Base & Topped in Highball',
    preparationInstructions:
      'Shake the mango puree, passionfruit, and lime juice with ice, strain into a chilled Highball glass packed with crushed and cubed ice, top with ginger beer, and gently lift with a barspoon.',
    preparationSteps: [
      'Clap 8 fresh mint leaves and place them at the base of a chilled Highball Glass.',
      'Shake 60ml Mango Puree, 25ml Passionfruit, and 20ml Lime Juice briefly with cubed ice.',
      'Strain into the Highball Glass over fresh cubed ice, leaving 4cm at the top.',
      'Top slowly with 90ml chilled Artisanal Ginger Beer and lift gently once with a barspoon.',
      'Crown with a generous crushed-ice dome, a fresh mint bouquet, and a mango fan.',
    ],
    servingInstructions: 'Serve with a biodegradable bamboo straw in a tall Highball Glass.',
    recommendedSequence: 'Mint in Glass -> Shake Fruit Base -> Strain over Ice -> Top with Ginger Beer -> Garnish',
    glassware: {
      glassName: 'Crystal Highball / Collins Glass',
      glassType: 'Highball Glass',
      glassCapacity: '350 ml (12 oz)',
      glassPreparation: 'Chilled crystal glass',
      iceType: 'Cubed Ice Base with Crushed Ice Crown',
      iceQuantity: 'Full glass',
      glassDecoration: 'Clean crystal walls showing golden-amber gradient',
    },
    garnish: {
      garnishName: 'Fresh Mango Fan, Passionfruit Half & Mint Bouquet',
      garnishIngredients: '3 Thin Mango Slices fanned, 1/2 Passionfruit shell, 1 Lush Mint Sprig',
      garnishPreparation: 'Slap mint sprig to release essential oils; dust with icing sugar',
      garnishTechnique: 'Placed atop crushed ice dome next to straw',
      garnishPlacement: 'Top center of glass',
      finalPresentation: 'Bright tropical golden fizz crowned with emerald mint and aromatic passionfruit.',
    },
    technical: {
      classification: 'Zero-Proof Tropical Highball Cooler',
      cocktailCategory: 'Mocktails',
      alcoholBase: 'None (0.0% Non-Alcoholic)',
      isAlcoholic: 'Non-Alcoholic',
      flavorProfile: 'Juicy Sweet Mango, Tangy Passionfruit, Zesty Ginger & Cooling Mint',
      aroma: 'Fresh Mint Oils, Tropical Mango & Ginger Spice',
      texture: 'Effervescent, Juicy & Refreshing',
      sweetness: 'Medium-Sweet (3.5/5)',
      acidity: 'Bright Tropical Acidity (3.5/5)',
      bitterness: 'None (0/5)',
      color: 'Radiant Tropical Gold & Amber',
      abv: '0.0% ABV',
      servingSize: '220 ml',
    },
    professionalNotes: {
      bartenderNotes: 'Always place the straw right beside the mint bouquet so every sip carries fresh mint aroma.',
      preparationTips: 'Never shake the ginger beer inside the tin — always top it after straining.',
      substitutionOptions: 'Can be topped with sparkling coconut water or prosecco for an alcoholic spritz variation.',
      commonMistakes: 'Over-muddling mint leaves which releases bitter chlorophyll.',
      servingTemperature: '2°C to 4°C',
      presentationNotes: 'Ideal poolside or welcome mocktail for luxury resort guests.',
    },
    mainImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Tropical Mango, Passionfruit & Ginger Fizz',
      category: 'Mocktails',
      glassType: 'Highball Glass',
      colorHex: '#fbbf24',
      secondaryHex: '#f59e0b',
      iceType: 'Cubed Ice',
      garnishLabel: 'Fresh Mango Fan & Mint Bouquet',
      isAlcoholic: 'Non-Alcoholic',
    }),
    aiPresentationImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Tropical Mango, Passionfruit & Ginger Fizz',
      category: 'Mocktails',
      glassType: 'Highball Glass',
      colorHex: '#fbbf24',
      secondaryHex: '#f59e0b',
      iceType: 'Cubed Ice',
      garnishLabel: 'Fresh Mango Fan & Mint Bouquet',
      isAlcoholic: 'Non-Alcoholic',
    }),
    referenceImages: [],
  },
  {
    id: 'rec-martini-espresso-3',
    userId: 'default-user',
    name: 'Limassol Marina Velvet Espresso Martini',
    category: 'Classic Cocktails',
    recipeType: 'Cocktail',
    shortDescription:
      'Five-star hotel bar standard Espresso Martini pulled with a fresh 30ml single-origin Arabica espresso shot, premium vodka, coffee liqueur, and a touch of Madagascar vanilla.',
    tags: ['espresso', 'coffee', 'vodka', 'martini', 'martini glass', 'classic', 'crema'],
    isFavorite: true,
    createdAt: '2026-10-20T18:00:00.000Z',
    updatedAt: '2026-10-20T18:00:00.000Z',
    structuredIngredients: [
      { id: 'ing-e1', name: 'Premium Vodka (Ketel One or Grey Goose)', quantity: '45', unit: 'ml', preparation: 'Chilled', isOptional: false },
      { id: 'ing-e2', name: 'Freshly Pulled Arabica Espresso Shot', quantity: '30', unit: 'ml', preparation: '92°C, 9 bars, cooled briefly', isOptional: false },
      { id: 'ing-e3', name: 'Mr Black or Kahlúa Coffee Liqueur', quantity: '20', unit: 'ml', preparation: 'Standard pour', isOptional: false },
      { id: 'ing-e4', name: 'Madagascar Vanilla Demerara Syrup', quantity: '5', unit: 'ml', preparation: 'Rich 2:1 syrup', isOptional: false },
    ],
    ingredientsText:
      '45 ml Premium Vodka\n30 ml Freshly Pulled Arabica Espresso\n20 ml Coffee Liqueur\n5 ml Madagascar Vanilla Demerara Syrup',
    prepTimeMinutes: 3,
    cookTimeMinutes: 0,
    totalTimeMinutes: 3,
    mixingMethod: 'Hard Shaken & Double Strained',
    preparationInstructions:
      'Pull a fresh 30ml espresso shot, combine with vodka, coffee liqueur, and vanilla syrup in a shaker with cold dry ice cubes, hard-shake for 15 seconds, and double-strain into a frozen Martini Glass.',
    preparationSteps: [
      'Pull a fresh 30ml espresso shot and let it rest for 20 seconds so it does not melt the ice prematurely.',
      'Combine 45ml Vodka, 20ml Coffee Liqueur, 5ml Vanilla Demerara Syrup, and the 30ml Espresso in a Boston shaker.',
      'Fill shaker with cold, dry cubed ice and perform a high-velocity piston shake for 15 seconds.',
      'Double-strain briskly into a frozen V-shaped Martini Glass to form a thick, hazelnut-hued crema.',
      'Float 3 symmetric roasted coffee beans in the center of the crema (representing Health, Wealth, and Happiness).',
    ],
    servingInstructions: 'Serve straight up in a frozen Martini Glass.',
    recommendedSequence: 'Pull Espresso -> Chill Glass -> Measure Ingredients -> Hard Shake -> Double Strain -> 3 Beans Garnish',
    glassware: {
      glassName: 'Frozen V-Shaped Crystal Martini Glass',
      glassType: 'Martini Glass',
      glassCapacity: '170 ml',
      glassPreparation: 'Frozen at -18°C for 10 minutes',
      iceType: 'Shaken with Dry Cubed Ice, Served Neat',
      iceQuantity: 'None in glass',
      glassDecoration: 'Thick natural coffee crema collar',
    },
    garnish: {
      garnishName: 'Three Roasted Arabica Coffee Beans',
      garnishIngredients: '3 Whole Roasted Arabica Coffee Beans',
      garnishPreparation: 'Selected uniform whole beans',
      garnishTechnique: 'Placed gently with precision tweezers in a petal formation',
      garnishPlacement: 'Center of the micro-foam crema',
      finalPresentation: 'Deep mahogany body topped with a 6mm silky hazelnut crema and three floating beans.',
    },
    technical: {
      classification: 'Modern Classic After-Dinner Cocktail',
      cocktailCategory: 'Classic Cocktails',
      alcoholBase: 'Vodka',
      isAlcoholic: 'Alcoholic',
      flavorProfile: 'Rich Roasted Espresso, Dark Cocoa, Silky Vanilla & Clean Spirit Backbone',
      aroma: 'Freshly Ground Espresso & Vanilla Bean',
      texture: 'Creamy, Frothy & Velvety',
      sweetness: 'Balanced (2.5/5)',
      acidity: 'Low-Medium Espresso Brightness (2/5)',
      bitterness: 'Pleasant Dark Roast Bitterness (3/5)',
      color: 'Deep Espresso Brown with Golden-Tan Crema',
      abv: '18% ABV',
      servingSize: '115 ml',
    },
    professionalNotes: {
      bartenderNotes: 'Wet ice kills the crema — always dump any meltwater from the shaker before adding the ingredients.',
      preparationTips: 'Pour briskly from 5cm above the Martini glass rim to lock in a tight bubble structure.',
      substitutionOptions: 'Swap Vodka for Aged Dark Rum or Reposado Tequila for a Oaxaca Espresso variation.',
      commonMistakes: 'Using stale cold coffee instead of freshly extracted espresso with natural oils.',
      servingTemperature: '2°C',
      presentationNotes: 'Ensure the three coffee beans sit cleanly in the middle without sinking.',
    },
    mainImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Limassol Marina Velvet Espresso Martini',
      category: 'Classic Cocktails',
      glassType: 'Martini Glass',
      colorHex: '#451a03',
      secondaryHex: '#1c1917',
      iceType: 'Neat',
      garnishLabel: 'Three Roasted Arabica Beans',
      isAlcoholic: 'Alcoholic',
    }),
    aiPresentationImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Limassol Marina Velvet Espresso Martini',
      category: 'Classic Cocktails',
      glassType: 'Martini Glass',
      colorHex: '#451a03',
      secondaryHex: '#1c1917',
      iceType: 'Neat',
      garnishLabel: 'Three Roasted Arabica Beans',
      isAlcoholic: 'Alcoholic',
    }),
    referenceImages: [],
  },
  {
    id: 'rec-orange-negroni-4',
    userId: 'default-user',
    name: 'Smoked Blood Orange & Rosemary Negroni',
    category: 'Classic Cocktails',
    recipeType: 'Cocktail',
    shortDescription:
      'An aromatic Mediterranean twist on the classic Italian Negroni stirred over a crystal block cube with London Dry Gin, Campari, Carpano Antica Formula, blood orange, and smoked rosemary.',
    tags: ['orange', 'blood orange', 'citrus', 'negroni', 'gin', 'campari', 'vermouth', 'rocks glass', 'classic'],
    isFavorite: false,
    createdAt: '2026-10-22T19:15:00.000Z',
    updatedAt: '2026-10-22T19:15:00.000Z',
    structuredIngredients: [
      { id: 'ing-n1', name: 'London Dry Gin (Tanqueray No. Ten)', quantity: '30', unit: 'ml', preparation: 'Standard pour', isOptional: false },
      { id: 'ing-n2', name: 'Campari Bitter Aperitivo', quantity: '30', unit: 'ml', preparation: 'Standard pour', isOptional: false },
      { id: 'ing-n3', name: 'Carpano Antica Formula Sweet Vermouth', quantity: '30', unit: 'ml', preparation: 'Chilled bottle', isOptional: false },
      { id: 'ing-n4', name: 'Blood Orange Bitters', quantity: '2', unit: 'dashes', preparation: 'Dash', isOptional: false },
    ],
    ingredientsText:
      '30 ml London Dry Gin\n30 ml Campari\n30 ml Sweet Vermouth\n2 dashes Blood Orange Bitters',
    prepTimeMinutes: 3,
    cookTimeMinutes: 0,
    totalTimeMinutes: 3,
    mixingMethod: 'Stirred over Crystal Ice',
    preparationInstructions:
      'Stir all ingredients in a mixing glass with cold ice for 28 revolutions, strain over a 2-inch crystal-clear ice block in a Rocks glass, express blood orange peel oils, and garnish with a lightly torched rosemary sprig.',
    preparationSteps: [
      'Chill a heavy-base Double Rocks / Old Fashioned Glass with a 5cm crystal-clear ice cube.',
      'Pour 30ml Gin, 30ml Campari, 30ml Sweet Vermouth, and 2 dashes Blood Orange Bitters into a crystal mixing glass.',
      'Fill mixing glass with cubed ice and stir smoothly for 25–30 revolutions until silky and properly diluted.',
      'Julep-strain over the large crystal cube in the Rocks glass.',
      'Express a fresh blood orange coin over the surface, rim the glass edge with the peel, and tuck in beside a lightly smoked rosemary sprig.',
    ],
    servingInstructions: 'Serve on the rocks over a single hand-carved crystal ice block.',
    recommendedSequence: 'Prepare Glass -> Measure 1:1:1 -> Stir 28 Revolutions -> Strain -> Express Orange Peel -> Torch Rosemary',
    glassware: {
      glassName: 'Heavy-Base Cut Crystal Rocks Glass',
      glassType: 'Rocks / Old Fashioned Glass',
      glassCapacity: '280 ml',
      glassPreparation: 'Chilled with 5cm clear block ice',
      iceType: 'Large Hand-Carved Crystal Ice Block',
      iceQuantity: '1 Large 5cm Cube',
      glassDecoration: 'Expressed blood orange essential oil sheen',
    },
    garnish: {
      garnishName: 'Expressed Blood Orange Peel & Torched Rosemary Sprig',
      garnishIngredients: '1 Wide Blood Orange Peel Coin, 1 Dehydrated Blood Orange Wheel, 1 Fresh Rosemary Sprig',
      garnishPreparation: 'Trim orange peel neatly; singe rosemary tip for 2 seconds with culinary torch',
      garnishTechnique: 'Express oils 8cm above drink and rest against the crystal cube',
      garnishPlacement: 'Resting on the crystal ice cube at a 45-degree angle',
      finalPresentation: 'Ruby-crimson aperitivo glowing around a diamond-clear ice block with fragrant herbal smoke.',
    },
    technical: {
      classification: 'Stirred Bittersweet Aperitivo',
      cocktailCategory: 'Classic Cocktails',
      alcoholBase: 'Gin',
      isAlcoholic: 'Alcoholic',
      flavorProfile: 'Bittersweet Orange Peel, Botanical Juniper, Rich Vanilla-Spiced Vermouth & Herbal Rosemary',
      aroma: 'Zesty Blood Orange Oils & Toasted Piney Rosemary',
      texture: 'Silky, Dense & Coating',
      sweetness: 'Medium (3/5)',
      acidity: 'Low (1.5/5)',
      bitterness: 'Pronounced Signature Bitterness (4.5/5)',
      color: 'Deep Ruby Crimson',
      abv: '24% ABV',
      servingSize: '105 ml',
    },
    professionalNotes: {
      bartenderNotes: 'Always store Opened Vermouth in the refrigerator at 4°C to prevent oxidation.',
      preparationTips: 'Never shake a Negroni — stirring preserves the jewel-like clarity and velvety mouthfeel.',
      substitutionOptions: 'Swap Gin for Bourbon to make a Boulevardier, or Prosecco for a Negroni Sbagliato.',
      commonMistakes: 'Under-stirring, which leaves the drink overly hot and unbalanced.',
      servingTemperature: '1°C to 3°C',
      presentationNotes: 'Torch the rosemary tableside so the guest experiences the aromatic plume first.',
    },
    mainImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Smoked Blood Orange & Rosemary Negroni',
      category: 'Classic Cocktails',
      glassType: 'Rocks / Old Fashioned Glass',
      colorHex: '#dc2626',
      secondaryHex: '#991b1b',
      iceType: 'Large Crystal Cube',
      garnishLabel: 'Blood Orange Peel & Torched Rosemary',
      isAlcoholic: 'Alcoholic',
    }),
    aiPresentationImage: buildRealisticBeverageStudioSvgDataUrl({
      name: 'Smoked Blood Orange & Rosemary Negroni',
      category: 'Classic Cocktails',
      glassType: 'Rocks / Old Fashioned Glass',
      colorHex: '#dc2626',
      secondaryHex: '#991b1b',
      iceType: 'Large Crystal Cube',
      garnishLabel: 'Blood Orange Peel & Torched Rosemary',
      isAlcoholic: 'Alcoholic',
    }),
    referenceImages: [],
  },
];

const SEMANTIC_CONCEPT_GROUPS: string[][] = [
  ['mango', 'mangoes', 'mango puree', 'mango syrup', 'mango juice', 'alphonso', 'ম্যাংগো', 'আম', 'আমের'],
  ['orange', 'blood orange', 'cointreau', 'triple sec', 'curacao', 'কমলা', 'অরেঞ্জ'],
  ['citrus', 'lemon', 'lime', 'grapefruit', 'orange', 'yuzu', 'লেবু', 'সাইট্রাস', 'লাইম'],
  ['coffee', 'espresso', 'arabica', 'cold brew', 'kahlua', 'cappuccino', 'latte', 'কফি', 'এসপ্রেসো'],
  ['mint', 'spearmint', 'peppermint', 'পুদিনা', 'মিন্ট'],
  ['spicy', 'chili', 'chilli', 'tajin', 'ginger', 'ঝাল', 'মরিচ', 'আদা'],
  ['tropical', 'passionfruit', 'pineapple', 'coconut', 'mango', 'ট্রপিক্যাল', 'আনারস'],
  ['coupe', 'coupe glass', 'stemmed glass', 'কুপ গ্লাস'],
  ['martini', 'martini glass', 'v-shaped glass', 'মার্টিনি', 'মার্টিনি গ্লাস'],
  ['highball', 'collins', 'tall glass', 'হাইবল'],
  ['rocks', 'old fashioned', 'tumbler', 'রকস গ্লাস'],
  ['mocktail', 'non-alcoholic', 'zero proof', 'virgin', 'মকটেইল', 'নন-অ্যালকোহলিক'],
  ['cocktail', 'alcoholic', 'spirit', 'ককটেল', 'ড্রিংক'],
];

export function expandSemanticSearchTerms(rawQuery: string): string[] {
  const normalized = (rawQuery || '').toLowerCase().trim();
  if (!normalized) return [];

  const tokens = normalized
    .split(/[\s,.;:?!/\\()[\]"'—-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const expanded = new Set<string>(tokens);
  expanded.add(normalized);

  for (const group of SEMANTIC_CONCEPT_GROUPS) {
    const matchesGroup = group.some((term) => normalized.includes(term) || tokens.includes(term));
    if (matchesGroup) {
      for (const synonym of group) {
        expanded.add(synonym);
      }
    }
  }

  return Array.from(expanded);
}

export function searchSavedRecipesSemantically(
  recipes: IntelligentRecipeRecord[],
  rawQuery: string,
  filters?: {
    category?: string;
    glassType?: string;
    isAlcoholic?: string;
    flavorProfile?: string;
    onlyFavorites?: boolean;
    ingredientsFilter?: string[];
  }
): {
  matchedRecipes: Array<{
    recipe: IntelligentRecipeRecord;
    relevanceScore: number;
    matchedReasons: string[];
  }>;
  expandedTerms: string[];
} {
  const expandedTerms = expandSemanticSearchTerms(rawQuery);
  const stopWords = new Set([
    'show', 'me', 'all', 'my', 'recipes', 'recipe', 'book', 'containing', 'with', 'using', 'uses',
    'which', 'of', 'the', 'in', 'a', 'an', 'for', 'to', 'make', 'want', 'new', 'old', 'previous',
    'আমি', 'আমার', 'দিয়ে', 'একটি', 'নতুন', 'ককটেল', 'বানাতে', 'চাই', 'আগে', 'কোন', 'বানিয়েছি', 'রেসিপি',
  ]);

  const meaningfulTerms = expandedTerms.filter((t) => !stopWords.has(t));

  const results: Array<{
    recipe: IntelligentRecipeRecord;
    relevanceScore: number;
    matchedReasons: string[];
  }> = [];

  for (const r of recipes) {
    // Apply strict filters if provided
    if (filters?.category && filters.category !== 'all' && r.category.toLowerCase() !== filters.category.toLowerCase()) {
      continue;
    }
    if (
      filters?.glassType &&
      filters.glassType !== 'all' &&
      !r.glassware?.glassType?.toLowerCase().includes(filters.glassType.toLowerCase()) &&
      !r.glassware?.glassName?.toLowerCase().includes(filters.glassType.toLowerCase())
    ) {
      continue;
    }
    if (
      filters?.isAlcoholic &&
      filters.isAlcoholic !== 'all' &&
      r.technical?.isAlcoholic?.toLowerCase() !== filters.isAlcoholic.toLowerCase()
    ) {
      continue;
    }
    if (
      filters?.flavorProfile &&
      filters.flavorProfile.trim() &&
      !r.technical?.flavorProfile?.toLowerCase().includes(filters.flavorProfile.toLowerCase())
    ) {
      continue;
    }
    if (filters?.onlyFavorites && !r.isFavorite) {
      continue;
    }
    if (Array.isArray(filters?.ingredientsFilter) && filters!.ingredientsFilter.length > 0) {
      const hay = `${r.ingredientsText} ${r.structuredIngredients.map((i) => i.name).join(' ')}`.toLowerCase();
      const allPresent = filters!.ingredientsFilter.every((ing) => hay.includes(ing.toLowerCase().trim()));
      if (!allPresent) continue;
    }

    if (!rawQuery || !rawQuery.trim() || meaningfulTerms.length === 0) {
      results.push({ recipe: r, relevanceScore: 100, matchedReasons: ['Matches active library filters'] });
      continue;
    }

    let score = 0;
    const reasons: string[] = [];

    const nameLower = (r.name || '').toLowerCase();
    const catLower = `${r.category || ''} ${r.recipeType || ''}`.toLowerCase();
    const ingLower = `${r.ingredientsText || ''} ${r.structuredIngredients.map((i) => `${i.name} ${i.notes || ''}`).join(' ')}`.toLowerCase();
    const glassLower = `${r.glassware?.glassName || ''} ${r.glassware?.glassType || ''}`.toLowerCase();
    const garnishLower = `${r.garnish?.garnishName || ''} ${r.garnish?.garnishIngredients || ''}`.toLowerCase();
    const techLower = `${r.technical?.flavorProfile || ''} ${r.technical?.alcoholBase || ''} ${r.technical?.classification || ''}`.toLowerCase();
    const tagsLower = (r.tags || []).join(' ').toLowerCase();

    for (const term of meaningfulTerms) {
      if (nameLower.includes(term)) {
        score += 35;
        reasons.push(`Recipe name matches "${term}"`);
      }
      if (ingLower.includes(term)) {
        score += 30;
        reasons.push(`Ingredient matches "${term}"`);
      }
      if (glassLower.includes(term)) {
        score += 25;
        reasons.push(`Glassware matches "${term}"`);
      }
      if (tagsLower.includes(term)) {
        score += 20;
        reasons.push(`Tag/concept matches "${term}"`);
      }
      if (garnishLower.includes(term) || techLower.includes(term) || catLower.includes(term)) {
        score += 15;
        reasons.push(`Profile/Garnish matches "${term}"`);
      }
    }

    if (score > 0) {
      const uniqueReasons = Array.from(new Set(reasons)).slice(0, 4);
      results.push({ recipe: r, relevanceScore: Math.min(100, score), matchedReasons: uniqueReasons });
    }
  }

  results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return { matchedRecipes: results, expandedTerms: meaningfulTerms };
}

// ============================================================================
// COLOR INFERENCE HELPER FOR PRESENTATION IMAGE GENERATOR
// ============================================================================

export function inferColorsFromRecipe(recipe: Partial<IntelligentRecipeRecord>): { primary: string; secondary: string } {
  const text = `${recipe.name || ''} ${recipe.technical?.color || ''} ${recipe.ingredientsText || ''}`.toLowerCase();
  if (text.includes('espresso') || text.includes('coffee') || text.includes('stout') || text.includes('cola')) {
    return { primary: '#451a03', secondary: '#1c1917' };
  }
  if (text.includes('negroni') || text.includes('campari') || text.includes('strawberry') || text.includes('hibiscus') || text.includes('cranberry') || text.includes('blood orange') || text.includes('ruby')) {
    return { primary: '#dc2626', secondary: '#991b1b' };
  }
  if (text.includes('matcha') || text.includes('basil') || text.includes('midori') || text.includes('cucumber') || text.includes('green')) {
    return { primary: '#10b981', secondary: '#047857' };
  }
  if (text.includes('blue') || text.includes('curacao')) {
    return { primary: '#0ea5e9', secondary: '#0369a1' };
  }
  if (text.includes('lavender') || text.includes('butterfly pea') || text.includes('violet') || text.includes('berry')) {
    return { primary: '#8b5cf6', secondary: '#5b21b6' };
  }
  // Default golden/amber/mango/citrus
  return { primary: '#f59e0b', secondary: '#d97706' };
}

// ============================================================================
// EXPRESS ROUTES FOR INTELLIGENT RECIPE BOOK
// ============================================================================

// 1. Get All Recipes & Categories
