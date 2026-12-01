import type { Lesson, McQuestion, OpenQuestion, RubricItem, Strand } from "./types";

export const STRANDS: { id: Strand; name: string; blurb: string; color: string }[] = [
  { id: "SOIL", name: "Soil management", blurb: "Know your soil, feed it and protect it.", color: "#8a5a2b" },
  { id: "CROP", name: "Crop production", blurb: "From seedbed to harvest, step by step.", color: "#3e9e1c" },
  { id: "LIVESTOCK", name: "Livestock production", blurb: "Care for poultry and dairy animals well.", color: "#c2410c" },
  { id: "CLIMATE", name: "Climate-smart agriculture", blurb: "Farm well with less water and more resilience.", color: "#2d6fb0" },
  { id: "ENTERPRISE", name: "Agricultural entrepreneurship", blurb: "Turn farm work into a small business.", color: "#b86e00" },
];
export const strandName = (id: Strand) => STRANDS.find((s) => s.id === id)?.name ?? id;
export const strandColor = (id: Strand) => STRANDS.find((s) => s.id === id)?.color ?? "#084114";

const mcq = (id: string, text: string, options: string[], correct: number, explanation: string): McQuestion => ({ id, kind: "MCQ", text, options, correct, explanation });
const rb = (concept: string, keywords: string[], hint: string): RubricItem => ({ concept, keywords, hint });
const scenario = (id: string, text: string, rubric: RubricItem[], modelAnswer: string): OpenQuestion => ({ id, kind: "SCENARIO", text, rubric, modelAnswer });
const open = (id: string, text: string, rubric: RubricItem[], modelAnswer: string): OpenQuestion => ({ id, kind: "OPEN", text, rubric, modelAnswer });

/**
 * Starter curriculum for the MVP. It follows the five focus areas in the Learn2Earn proposal.
 * IMPORTANT: lesson-to-KICD (Kenya Institute of Curriculum Development) strand/sub-strand alignment
 * must still be reviewed and confirmed by curriculum specialists before classroom use.
 */
export const SEED_LESSONS: Lesson[] = [
  {
    id: "compost", strand: "SOIL", grade: 7, title: "Making compost manure", minutes: 15, status: "PUBLISHED", free: true,
    summary: "Turn dry leaves, animal manure and vegetable remains into rich, crumbly compost for your garden.",
    materials: ["Dry leaves, straw or maize stalks (the dry 'browns')", "Animal manure and fresh vegetable remains (the wet 'greens')", "Water", "A shaded, well-drained site", "A fork or spade for turning", "Sacks, banana leaves or grass to cover the heap"],
    steps: [
      { title: "Choose the site", body: "Pick a shaded, well-drained spot near water. Keep it away from wells, boreholes and the kitchen door." },
      { title: "Chop and collect", body: "Chop large stalks and leaves into small pieces so they rot faster. Gather dry (brown) and fresh (green) materials separately." },
      { title: "Build layers", body: "Alternate layers of dry material and green material, each about 15–20 cm thick. Sprinkle a little soil or old compost between layers to start the rotting." },
      { title: "Moisten and cover", body: "Water the heap until it feels like a squeezed sponge — damp, not dripping. Cover it to hold in heat and moisture." },
      { title: "Turn regularly", body: "Turn the heap about every two weeks. Add water if it is dry. If it is smelly and wet, mix in dry leaves or straw." },
      { title: "Judge the finished compost", body: "Ready compost is dark brown, crumbly, smells earthy, is cool to the touch and you can no longer recognise the original materials. Depending on materials, weather and turning, this takes roughly 6–12 weeks." },
    ],
    practices: ["Keep the heap moist but never waterlogged.", "Do not add plastic, glass, metal or oily food waste.", "Wash your hands well after handling manure."],
    teacherNotes: "Ask learners to predict what will happen to the heap temperature over the first week. Link to the nutrient cycle. Safety: gloves for manure, wash hands.",
    questions: [
      mcq("compost-1", "Which material is a nitrogen-rich 'green' ingredient for compost?", ["Dry maize stalks", "Fresh animal manure", "Sawdust", "Dry leaves"], 1, "Fresh manure and fresh vegetable remains are wet, nitrogen-rich 'greens'. Dry stalks, sawdust and dry leaves are carbon-rich 'browns'."),
      mcq("compost-2", "A compost heap smells bad and is dripping wet. What is the best action?", ["Add more water", "Turn it and mix in dry leaves or straw", "Seal it under plastic", "Add more fresh manure"], 1, "Too much water pushes out air. Turning and adding dry material brings air back and soaks up the extra moisture."),
      mcq("compost-3", "Which is a sign that compost is ready to use?", ["It is hot and steaming", "You can still easily recognise the original materials", "It is dark, crumbly and smells earthy", "It is pale and sticky"], 2, "Finished compost is dark, crumbly and earthy-smelling, and has cooled down."),
      open("compost-4", "Explain why a compost heap needs to be turned.", [
        rb("Air / oxygen", ["air", "oxygen", "aerat", "breath"], "Mention what turning lets into the heap."),
        rb("Even rotting", ["mix", "evenly", "decompos", "rot"], "Say how turning helps all parts of the heap break down."),
        rb("Heat or smell control", ["heat", "smell", "cool", "wet", "moist"], "Think about what happens if the heap gets too hot, wet or smelly."),
      ], "Turning mixes the outer dry parts into the middle and lets fresh air (oxygen) in. Microbes need air to rot the material evenly and quickly, and turning also helps control heat, wetness and bad smells."),
      scenario("compost-5", "You have access to dry leaves, animal manure and vegetable remains. How would you use these materials to prepare compost manure?", [
        rb("Layering dry and green materials", ["layer", "alternate", "dry leaves", "manure"], "Describe how you would arrange the materials."),
        rb("Moisture", ["water", "moist", "damp", "sponge"], "How wet should the heap be?"),
        rb("Turning", ["turn", "mix", "aerat"], "What do you do to the heap every week or two?"),
        rb("Covering and site", ["cover", "sack", "shade", "shaded", "drain"], "Where do you put it, and how do you protect it?"),
        rb("Testing when it is ready", ["dark", "crumbly", "smell", "ready", "weeks"], "How will you know the compost is finished?"),
      ], "Choose a shaded, well-drained spot. Build alternating layers of dry leaves and manure/vegetable remains, sprinkling a little soil between them. Water it until damp like a squeezed sponge, cover it, and turn it every two weeks. When it is dark, crumbly and earthy-smelling (after about 6–12 weeks) it is ready to use."),
    ],
    practical: { title: "My compost heap", instructions: "Photograph a compost heap — or a small model made in a bucket or box. Label the dry (brown) layers and the wet (green) layers, and say how often you will turn it." },
  },
  {
    id: "soil-texture", strand: "SOIL", grade: 8, title: "Testing soil texture at home", minutes: 18, status: "PUBLISHED", free: false,
    summary: "Use the feel test and the jar test to tell sandy, silty, clay and loam soils apart — and choose crops and care to match.",
    materials: ["Soil samples from three different places", "A clear jar with a lid", "Water", "A spoon and a ruler", "A pinch of salt or a drop of dish soap (helps particles separate)"],
    steps: [
      { title: "Collect samples", body: "Dig about 15 cm down, remove stones and roots, and label each sample with where it came from." },
      { title: "Do the feel test", body: "Wet a little soil and rub it between your fingers. Sandy soil feels gritty and will not hold a ball. Silt feels smooth and floury. Clay feels sticky and can be rolled into a ribbon." },
      { title: "Do the jar test", body: "Fill a jar one-third with soil, add water almost to the top, add a pinch of salt, shake well and leave it still." },
      { title: "Read the layers", body: "Sand settles within about a minute, silt after some hours, and the finest clay can take a day or two. Measure each layer with a ruler." },
      { title: "Compare soils", body: "Loam has a good mixture of sand, silt and clay and holds water while still draining." },
      { title: "Match soil to action", body: "Sandy soil drains fast: add compost and mulch. Clay holds water and can waterlog: add organic matter and make sure water can drain. Loam suits most crops." },
    ],
    practices: ["Test soil from the place where you will actually plant.", "Record results in a table so you can compare soils.", "Return unused soil to where you collected it."],
    teacherNotes: "Run the jar test over two lessons — settling takes time. Ask learners to predict layer thickness before measuring.",
    questions: [
      mcq("soil-texture-1", "A moist soil feels gritty and falls apart when squeezed. It is most likely:", ["Clay", "Sandy", "Loam", "Peat"], 1, "Gritty soil that will not hold together is sandy."),
      mcq("soil-texture-2", "In the jar test, which particles settle first?", ["Clay", "Silt", "Sand", "Organic matter"], 2, "Sand particles are the heaviest, so they settle first."),
      mcq("soil-texture-3", "Which soil particles are the smallest and hold the most water?", ["Sand", "Silt", "Clay", "Gravel"], 2, "Clay particles are tiny and hold water tightly, which is why clay soils can waterlog."),
      scenario("soil-texture-4", "A farmer's soil is sandy. Water drains very fast and crops wilt between rains. Suggest how to improve the soil and protect the crop.", [
        rb("Add organic matter", ["manure", "compost", "organic"], "What can you mix into the soil to help it hold water?"),
        rb("Mulching", ["mulch", "cover the soil", "straw", "grass"], "How can you stop water evaporating from the surface?"),
        rb("Water management", ["harvest", "irrigat", "drip", "pit", "ridge", "zai", "water the"], "How can the farmer save and use water wisely?"),
        rb("Suitable crops / cover", ["cover crop", "legume", "drought", "tolerant", "cassava", "sorghum", "millet"], "Which crops or plant cover suit dry, sandy soil?"),
      ], "Mix in plenty of compost or well-rotted manure so the soil holds more water. Mulch with straw or dry grass to reduce evaporation, harvest rainwater and water at the base of plants, and choose drought-tolerant crops or a cover crop."),
    ],
    practical: { title: "My jar test", instructions: "Do the jar test with soil from your school or home garden. Photograph the settled layers and label sand, silt and clay." },
  },
  {
    id: "maize-planting", strand: "CROP", grade: 7, title: "Preparing a seedbed and planting maize", minutes: 20, status: "PUBLISHED", free: true,
    summary: "Prepare a fine seedbed, mark rows, and plant maize at the right spacing and depth when the rains begin.",
    materials: ["Jembe (hoe) or spade", "String and pegs", "A measuring stick or tape", "Certified maize seed", "Manure or planting fertiliser (as advised locally)"],
    steps: [
      { title: "Primary cultivation", body: "Clear the plot and dig or plough before the rains so weeds are buried and soil is loosened." },
      { title: "Secondary cultivation", body: "Break large clods and level the soil to a fine tilth so seed is in good contact with soil." },
      { title: "Mark the rows", body: "Use string and pegs to make straight rows about 75 cm apart." },
      { title: "Dig planting holes", body: "Make holes about 25–30 cm apart along the row and roughly 5 cm deep." },
      { title: "Add manure or fertiliser", body: "Put manure or fertiliser in the hole and mix it with soil. Do not let seed touch fertiliser directly — it can scorch the seed." },
      { title: "Plant and cover", body: "Plant at the onset of the rains, 1–2 seeds per hole, and cover with soil." },
      { title: "After care", body: "Fill gaps after about a week, thin to the recommended number, and weed early." },
    ],
    practices: ["Use certified seed for good germination.", "Plant at the onset of reliable rains.", "Weed early — young maize competes badly with weeds."],
    teacherNotes: "A 10 m × 10 m plot makes a good class activity: learners compute rows and holes. Follow local extension advice for variety and fertiliser.",
    questions: [
      mcq("maize-planting-1", "Why is certified seed recommended?", ["It is always free", "It has known quality — good germination, true to type and clean of disease", "It needs no rain", "It never needs weeding"], 1, "Certified seed is tested for quality, so you get better germination and a more reliable crop."),
      mcq("maize-planting-2", "What is the purpose of secondary cultivation?", ["To break clods and make a fine, level seedbed", "To bury the crop", "To water the plot", "To harvest early"], 0, "Secondary cultivation breaks clods and levels the soil to a fine tilth."),
      mcq("maize-planting-3", "Why should seed not touch fertiliser in the planting hole?", ["It attracts birds", "It can scorch the seed and young seedling", "It makes the hole too deep", "It delays rain"], 1, "Fertiliser salts can burn seed and young roots, so mix it with soil first."),
      open("maize-planting-4", "Why do we plant maize in straight rows with a fixed spacing?", [
        rb("Plants get enough nutrients/space", ["space", "compet", "nutrient", "light", "crowd"], "What would happen to plants that are too close?"),
        rb("Easy weeding and management", ["weed", "access", "walk", "manage", "easy"], "How does spacing help you work in the field?"),
        rb("Higher yield", ["yield", "harvest", "produce", "more maize"], "What is the result for the crop?"),
      ], "Spacing gives each plant enough space, light and nutrients so they do not compete. Straight rows also make weeding and other work easier, which leads to better yields."),
      scenario("maize-planting-5", "Rains start next week. You have a 10 m × 10 m plot, maize seed, manure and string. Describe how you would prepare and plant it.", [
        rb("Seedbed preparation", ["dig", "plough", "clod", "tilth", "level", "cultivat"], "How do you get the soil ready?"),
        rb("Row and plant spacing", ["75", "25", "30", "spacing", "rows", "string"], "Give the spacing between rows and between plants."),
        rb("Manure or fertiliser", ["manure", "fertili"], "What goes in the hole, and how?"),
        rb("Seed and depth", ["seed per hole", "two seeds", "1-2", "cm deep", "cover"], "How many seeds and how deep?"),
        rb("After care", ["weed", "gap", "thin"], "What will you do after planting?"),
      ], "Dig the plot and break clods to a fine tilth. Mark rows 75 cm apart with string and dig holes 25–30 cm apart, about 5 cm deep. Mix manure with soil in each hole, plant 1–2 seeds and cover. Fill gaps after a week, thin if needed and weed early."),
    ],
    practical: { title: "My planting rows", instructions: "Photograph your marked planting rows. Show a measuring stick between rows and between holes so the spacing can be checked." },
  },
  {
    id: "kale-nursery", strand: "CROP", grade: 8, title: "Raising kale (sukuma wiki) seedlings in a nursery", minutes: 16, status: "PUBLISHED", free: false,
    summary: "Prepare a nursery bed, sow in drills, protect seedlings, harden them off and transplant at the right time.",
    materials: ["Fine soil mixed with compost", "Kale seed", "Watering can with a rose", "Shade (dry grass, net or sacking) and stakes", "A rake and a measuring stick"],
    steps: [
      { title: "Choose the site", body: "Pick a well-drained spot near water that gets morning sun." },
      { title: "Prepare the bed", body: "Make a bed about 1 m wide, slightly raised, with soil worked to a fine tilth and compost mixed in." },
      { title: "Sow in drills", body: "Make shallow drills about 10–15 cm apart and about 1 cm deep. Sow thinly and cover lightly." },
      { title: "Shade and water", body: "Cover with mulch or shade until seedlings emerge. Water gently in the morning and evening." },
      { title: "Harden off", body: "In the last week, gradually remove shade and reduce watering so seedlings get used to field conditions." },
      { title: "Transplant", body: "Move strong seedlings about 4–6 weeks after sowing, in the evening or on a cloudy day, and water them in." },
    ],
    practices: ["Keep the bed narrow so you can reach the middle without stepping on it.", "Thin overcrowded seedlings.", "Handle seedlings by the leaves, not the stem."],
    teacherNotes: "Learners can run two nursery beds (shaded vs. unshaded) and compare seedlings after 10 days.",
    questions: [
      mcq("kale-nursery-1", "Why is a nursery bed made about 1 m wide?", ["Seed is expensive", "So you can reach the middle without stepping on the bed", "To save water", "To keep birds away"], 1, "A narrow bed lets you work from both sides without compacting the soil."),
      mcq("kale-nursery-2", "What does 'hardening off' mean?", ["Adding fertiliser", "Gradually exposing seedlings to more sun and less water before transplanting", "Cutting the leaves", "Planting deeper"], 1, "Hardening off prepares seedlings for tougher field conditions."),
      mcq("kale-nursery-3", "When is the best time to transplant seedlings?", ["Hot midday", "Late afternoon or a cloudy day", "Just after harvest", "At night only"], 1, "Cooler, cloudy conditions reduce transplant shock."),
      scenario("kale-nursery-4", "After a week under thick shade, your kale seedlings are tall, thin and pale. What went wrong and what will you do?", [
        rb("Too little light from shade", ["shade", "light", "sun"], "What is the likely cause?"),
        rb("Remove shade gradually", ["remove", "reduce", "gradual", "harden"], "What will you change?"),
        rb("Thinning / spacing", ["thin", "space", "crowd"], "What if seedlings are too crowded?"),
        rb("Watering carefully", ["water"], "How should watering be managed?"),
      ], "The seedlings stretched because of too little light under thick shade. Remove the shade gradually, thin crowded seedlings, and water gently so they grow stronger before transplanting."),
    ],
    practical: { title: "My nursery bed", instructions: "Photograph your nursery bed (or a small seed tray) and show the drills. Label the sowing depth and spacing." },
  },
  {
    id: "brooding-chicks", strand: "LIVESTOCK", grade: 7, title: "Brooding day-old chicks", minutes: 15, status: "PUBLISHED", free: true,
    summary: "Prepare a brooder, keep chicks warm, and read their behaviour to know if the temperature is right.",
    materials: ["Brooder (room or large box) with a guard", "Heat source (charcoal jiko with guard, bulb or brooder lamp)", "Dry litter such as wood shavings or husks", "Feeders and drinkers", "Thermometer", "Chick mash"],
    steps: [
      { title: "Prepare the brooder", body: "Clean and disinfect two weeks ahead. Spread 5–10 cm of dry litter." },
      { title: "Pre-heat", body: "Switch on the heat 24 hours before the chicks arrive. Aim for about 32–35 °C at chick level in the first week." },
      { title: "Settle the chicks", body: "Place chicks gently and dip a few beaks in water so they learn where to drink. Offer chick mash." },
      { title: "Watch behaviour", body: "Huddling under the heat means too cold. Chicks moving to the edges or panting means too hot. Chicks spread evenly and active means just right." },
      { title: "Reduce heat slowly", body: "Lower the temperature by about 2–3 °C each week until the chicks are fully feathered." },
      { title: "Keep it clean and safe", body: "Always provide clean water. Remove wet litter. Guard any fire and keep the room ventilated." },
    ],
    practices: ["Never leave a charcoal burner in a closed room — smoke and fumes are dangerous.", "Wash hands before and after handling chicks.", "Check chicks at least three times a day."],
    teacherNotes: "Emphasise reading behaviour over thermometer numbers. Discuss draught-proofing cheaply with sacks or cardboard.",
    questions: [
      mcq("brooding-chicks-1", "Chicks are huddling tightly under the heat source. This means they are:", ["Too cold", "Too hot", "Perfectly comfortable", "Hungry only"], 0, "Huddling is a sign the chicks are cold and need more warmth."),
      mcq("brooding-chicks-2", "Why do we spread dry litter in the brooder?", ["To decorate", "To keep chicks dry and warm and absorb droppings", "To feed the chicks", "To reduce light"], 1, "Dry litter insulates the floor and soaks up moisture and droppings."),
      mcq("brooding-chicks-3", "Which feed suits chicks in the first weeks?", ["Layers mash", "Chick mash", "Kitchen waste", "Maize stalks"], 1, "Chick mash has the protein and nutrients that young chicks need."),
      scenario("brooding-chicks-4", "On a cold night your chicks crowd in one corner, away from the heat, chirping loudly. What do you check and do?", [
        rb("Read the behaviour (cold chicks)", ["cold", "huddl", "crowd", "chill"], "What does this behaviour tell you?"),
        rb("Increase heat safely", ["heat", "warm", "increase", "charcoal", "bulb", "jiko"], "How would you warm the brooder?"),
        rb("Block draughts", ["draught", "cover", "wall", "curtain", "block", "sack"], "What might be letting cold air in?"),
        rb("Safety", ["guard", "ventilat", "smoke", "fire", "safe"], "What must you watch out for when adding heat?"),
      ], "Crowding in a corner suggests a draught or too little heat. Check for gaps and cover them, then raise the heat safely — with a guarded jiko or extra bulb — while keeping the room ventilated. Watch the chicks until they spread out evenly."),
    ],
    practical: { title: "My brooder plan", instructions: "Draw or photograph a brooder set-up (real or model). Label the heat source, litter, feeder, drinker and the safety guard." },
  },
  {
    id: "dairy-hygiene", strand: "LIVESTOCK", grade: 9, title: "Clean milk: dairy cow hygiene", minutes: 18, status: "PUBLISHED", free: false,
    summary: "Follow clean milking steps, spot signs of mastitis early and cool milk quickly so it stays safe.",
    materials: ["Clean milking bucket or can", "Strip cup", "Clean udder cloths", "Clean water and detergent", "Teat dip", "Milk strainer", "Cooling water or cooler"],
    steps: [
      { title: "Prepare the area", body: "Keep the milking place clean and dry. Wash your own hands and tie your hair." },
      { title: "Clean the udder", body: "Wash teats with clean water and dry with a clean cloth — one cloth per cow." },
      { title: "Check the first milk", body: "Squirt the first few streams into a strip cup. Clots, flakes or watery milk can signal mastitis. Do not mix that milk with the rest." },
      { title: "Milk cleanly", body: "Milk quickly and completely into a clean container." },
      { title: "Filter and cool", body: "Strain the milk into a clean container and cool it promptly to slow bacterial growth." },
      { title: "Clean up", body: "Dip teats after milking. Wash utensils with clean water and detergent, rinse and dry them upside down in the sun." },
    ],
    practices: ["Milk any cow with suspected mastitis last.", "Never sell or drink milk from a cow being treated with antibiotics until the withdrawal period is over.", "Keep the cow's tail and flank clean."],
    teacherNotes: "A school visit to a dairy farm or a short guest talk from an animal health officer pairs well with this lesson.",
    questions: [
      mcq("dairy-hygiene-1", "Why do we squirt the first milk into a strip cup?", ["To warm the milk", "To check for clots that signal mastitis and remove dirty milk", "To measure yield", "To clean the bucket"], 1, "The first milk has the most bacteria and shows early signs of mastitis."),
      mcq("dairy-hygiene-2", "Which is good milking hygiene?", ["Using a cracked plastic bucket", "Washing and drying the udder before milking", "Milking in a muddy place", "Keeping milk warm until sale"], 1, "Clean, dry teats and clean containers keep bacteria out of milk."),
      mcq("dairy-hygiene-3", "Why should milk be cooled quickly?", ["It tastes sweeter", "It slows the growth of bacteria that spoil milk", "It adds fat", "It removes water"], 1, "Cooling slows bacterial growth so milk stays fresh and safe longer."),
      scenario("dairy-hygiene-4", "You notice clots and watery milk from one quarter of a cow's udder, and the udder looks swollen. What should you do?", [
        rb("Suspect mastitis", ["mastitis", "infection", "inflam"], "What condition might this be?"),
        rb("Do not mix or sell the milk", ["discard", "not sell", "separate", "do not mix", "not drink", "throw"], "What do you do with that milk?"),
        rb("Get professional help", ["vet", "veterin", "animal health", "officer", "treat"], "Who should check and treat the cow?"),
        rb("Hygiene and milking last", ["last", "hygiene", "wash", "clean", "dip"], "How do you stop it from spreading?"),
      ], "This looks like mastitis. Do not mix that milk with the rest and do not sell or drink it, call a veterinary or animal health officer for treatment, milk this cow last, and wash hands and equipment and dip teats to stop it spreading."),
    ],
    practical: { title: "My clean-milk checklist", instructions: "Make a poster or photo checklist of the milking steps. Add the hygiene rule you think is most important and explain why." },
  },
  {
    id: "mulch-moisture", strand: "CLIMATE", grade: 7, title: "Mulching and rainwater harvesting", minutes: 14, status: "PUBLISHED", free: true,
    summary: "Save water in a dry spell by covering the soil and capturing roof rainwater.",
    materials: ["Dry grass, straw or maize stover", "A bucket or jerrycan", "Gutter and tank (for the roof-catchment demonstration)", "A garden plot or planting bags"],
    steps: [
      { title: "Why soil dries out", body: "Water leaves bare soil through evaporation and runoff. Wind and sun speed this up." },
      { title: "Spread mulch", body: "Spread 5–10 cm of dry grass or straw around plants, leaving a small gap near the stem." },
      { title: "Know the benefits", body: "Mulch reduces evaporation, controls weeds, protects soil from heavy rain and adds organic matter as it rots." },
      { title: "Harvest roof water", body: "Fit gutters to an iron-sheet roof and direct water into a covered tank. Let the first dirty water run away before collecting." },
      { title: "Use water wisely", body: "Water at the base of the plant in the morning or evening instead of spraying leaves in midday heat." },
    ],
    practices: ["Cover tanks so mosquitoes cannot breed.", "Keep gutters clean.", "Never use harvested water for drinking unless it is treated."],
    teacherNotes: "A simple experiment: two pots, one mulched and one bare — weigh them after three days to compare water loss.",
    questions: [
      mcq("mulch-moisture-1", "Which is a benefit of mulching?", ["It increases evaporation", "It reduces evaporation and weeds", "It removes nutrients", "It stops roots growing"], 1, "Mulch shades the soil, saving water and suppressing weeds."),
      mcq("mulch-moisture-2", "Why keep mulch slightly away from the plant stem?", ["To save mulch", "To stop stem rot and hiding places for pests", "To keep light away", "To dry the leaves"], 1, "Mulch piled on the stem stays damp and can rot it or shelter pests."),
      mcq("mulch-moisture-3", "Why should a rainwater tank be covered?", ["To keep the water warm", "To stop mosquitoes breeding and keep the water clean", "To stop rain entering", "To make it heavier"], 1, "A covered tank keeps out dirt and mosquitoes."),
      open("mulch-moisture-4", "Give two reasons why watering in the early morning or evening is better than at midday.", [
        rb("Less evaporation", ["evaporat", "lose", "heat", "sun", "hot"], "What happens to water in the midday sun?"),
        rb("More reaches the roots", ["root", "absorb", "soak", "plant uses", "reach"], "What is the result for the plant?"),
      ], "In the cool of morning or evening less water evaporates, so more soaks in and reaches the roots where the plant can use it."),
      scenario("mulch-moisture-5", "The dry season is starting and your school garden vegetables are wilting. List practical climate-smart actions to save water.", [
        rb("Mulching", ["mulch", "straw", "grass cover"], "How can you cover the soil?"),
        rb("Rainwater harvesting", ["tank", "gutter", "harvest", "roof"], "How can you store water for later?"),
        rb("Smart watering", ["morning", "evening", "base", "drip", "bucket"], "When and where should you water?"),
        rb("Shade or windbreaks / organic matter", ["shade", "windbreak", "tree", "compost", "manure"], "What else reduces water loss or improves water holding?"),
      ], "Mulch the beds with dry grass, harvest roof rainwater into a covered tank, and water at the base of plants in the morning or evening. Add compost to help the soil hold water and use shade or a windbreak to reduce drying."),
    ],
    practical: { title: "Mulch vs. bare soil", instructions: "Set up two small pots or plots — one mulched, one bare. Photograph both after three days and describe the difference in soil dampness." },
  },
  {
    id: "legume-rotation", strand: "CLIMATE", grade: 9, title: "Crop rotation and legume intercropping", minutes: 17, status: "PUBLISHED", free: false,
    summary: "Improve soil fertility and reduce pests by rotating crops and growing legumes with cereals.",
    materials: ["Seeds of beans, cowpeas or groundnuts", "Maize seed", "A notebook for a rotation plan", "A sketch of a three-plot farm"],
    steps: [
      { title: "Meet the legumes", body: "Legumes such as beans, cowpeas and groundnuts have root nodules with bacteria that capture nitrogen from the air and make it available in the soil." },
      { title: "Rotate crops", body: "Do not grow the same crop — or crops from the same family — on a plot every season. For example: maize, then beans, then vegetables." },
      { title: "Try intercropping", body: "Grow maize and beans in alternate rows. The beans add nitrogen and cover the soil, and you get two harvests from one plot." },
      { title: "Know the benefits", body: "Rotation and intercropping improve fertility, break pest and disease cycles and spread the risk if one crop fails." },
      { title: "Plan it", body: "Draw a three-season rotation for a three-plot farm and label which crop each plot carries each season." },
    ],
    practices: ["Leave legume roots and residues in the soil.", "Keep records of what grew where.", "Choose varieties that suit your area's rainfall."],
    teacherNotes: "Learners enjoy digging up bean roots to find nodules. Ask them to draw what they see.",
    questions: [
      mcq("legume-rotation-1", "What makes legumes useful for soil fertility?", ["Deep flowers", "Root nodules that fix nitrogen", "Large leaves", "Hard seeds"], 1, "Nodule bacteria convert nitrogen from the air into a form plants can use."),
      mcq("legume-rotation-2", "Why should farmers rotate crops?", ["To confuse neighbours", "To break pest and disease cycles and balance nutrient use", "To use more fertiliser", "To plant later"], 1, "Different crops have different pests and nutrient needs, so rotating prevents build-up."),
      mcq("legume-rotation-3", "Which is a good intercrop pair?", ["Maize and beans", "Maize and maize", "Beans and beans", "Kale and kale"], 0, "Maize and beans are a classic cereal–legume combination."),
      open("legume-rotation-4", "Explain how beans help the maize growing next to them.", [
        rb("Fix nitrogen", ["nitrogen", "fertil", "nodule", "fix"], "What do bean roots add to the soil?"),
        rb("Cover or weed control", ["cover", "weed", "moist", "shade"], "What does the bean plant do on the surface?"),
      ], "Beans have root nodules that fix nitrogen, which adds fertility to the soil for the maize. Their leaves also cover the ground, reducing weeds and moisture loss."),
      scenario("legume-rotation-5", "A farmer grows maize on the same plot every season and yields keep falling. Suggest a plan using rotation or intercropping.", [
        rb("Introduce legumes", ["bean", "legume", "cowpea", "groundnut"], "Which crop would you add?"),
        rb("Rotate crops", ["rotat", "change crop", "different crop", "next season"], "How do you change what is grown?"),
        rb("Soil fertility (nitrogen)", ["nitrogen", "fertil"], "Why does this help yields?"),
        rb("Pest and disease control", ["pest", "disease", "cycle"], "What else improves?"),
        rb("Organic matter", ["manure", "compost", "residue", "stover"], "What can be added to the soil?"),
      ], "Rotate the plot with a legume such as beans, then a different crop, instead of maize every season, and intercrop maize and beans in alternate rows. Legumes add nitrogen, rotation breaks pest and disease cycles, and adding manure or crop residues builds the soil."),
    ],
    practical: { title: "My rotation plan", instructions: "Draw a three-plot farm and a three-season rotation plan. Photograph it and explain why each crop follows the previous one." },
  },
  {
    id: "farm-records", strand: "ENTERPRISE", grade: 8, title: "Farm records and calculating profit", minutes: 16, status: "PUBLISHED", free: true,
    summary: "Record income and costs, then calculate profit to decide whether your farm activity is paying.",
    materials: ["An exercise book or record sheet", "A pen", "A calculator"],
    steps: [
      { title: "What to record", body: "Record income (sales), expenses (seed, feed, labour, vet, transport), production (eggs, litres, kilograms) and dates." },
      { title: "Calculate revenue", body: "Revenue = quantity sold × price per unit." },
      { title: "Add up costs", body: "Total costs = the sum of every expense for that activity." },
      { title: "Find the profit", body: "Profit = revenue − total costs. A negative answer is a loss." },
      { title: "Worked example (numbers for practice only)", body: "A farmer spends KES 6,000 on chicks, KES 22,000 on feed and KES 3,000 on other costs: total KES 31,000. They sell 48 birds at KES 800: revenue KES 38,400. Profit = 38,400 − 31,000 = KES 7,400." },
      { title: "Use the records", body: "Compare seasons, find costs you can reduce, and set prices that give you a fair profit." },
    ],
    practices: ["Record every sale and expense on the same day.", "Keep receipts.", "Separate farm money from household money."],
    teacherNotes: "The example uses practice numbers only — encourage learners to collect real local prices for their own calculations.",
    questions: [
      mcq("farm-records-1", "Which formula gives profit?", ["Revenue + costs", "Revenue − total costs", "Costs − revenue", "Price × costs"], 1, "Profit is what is left from revenue after all costs are paid."),
      mcq("farm-records-2", "A farmer sells 30 kg of tomatoes at KES 50 per kg and spent KES 900 on inputs. What is the profit?", ["KES 600", "KES 1,500", "KES 2,400", "KES 900"], 0, "Revenue = 30 × 50 = KES 1,500. Profit = 1,500 − 900 = KES 600."),
      mcq("farm-records-3", "Which of these is a cost?", ["Selling eggs", "Selling milk", "Buying feed", "Selling manure"], 2, "Buying feed is money going out, so it is a cost."),
      scenario("farm-records-4", "You sold 40 kg of kale at KES 40 per kg. Seeds, manure and transport cost KES 700. Calculate your profit and say what you would do with your records next season.", [
        rb("Revenue worked out (KES 1,600)", ["1600", "1,600"], "Multiply quantity by price."),
        rb("Profit worked out (KES 900)", ["900"], "Subtract the costs from the revenue."),
        rb("Using records to improve", ["record", "compare", "reduce", "improve", "decide", "price"], "How will the records help next season?"),
        rb("Saving or reinvesting", ["save", "reinvest", "expand", "buy seed", "grow"], "What could you do with the profit?"),
      ], "Revenue = 40 × 40 = KES 1,600. Profit = 1,600 − 700 = KES 900. Next season I would compare my records, look for costs to reduce, set a fair price, and save or reinvest part of the profit."),
    ],
    practical: { title: "My farm record page", instructions: "Create a one-page record for any small farm activity (real or practice): list costs and sales, then calculate the profit. Photograph the page." },
  },
  {
    id: "value-addition", strand: "ENTERPRISE", grade: 9, title: "Adding value to farm produce", minutes: 18, status: "PUBLISHED", free: false,
    summary: "Turn raw produce into a product that earns more — and learn to cost, price and market it.",
    materials: ["Clean utensils and packaging", "A costing sheet", "Labels", "A small sample of produce (for example tomatoes, milk or maize)"],
    steps: [
      { title: "What is value addition?", body: "Changing raw produce into a product that is worth more — for example milk into yoghurt, tomatoes into sauce, or maize into flour." },
      { title: "Follow hygiene rules", body: "Clean hands, utensils and surfaces. Use safe water. Label products clearly." },
      { title: "Cost the product", body: "Add up ingredients, packaging, labour, fuel and transport." },
      { title: "Set the price", body: "Your price must cover all costs and leave a profit margin. Check what similar products sell for." },
      { title: "Find the market", body: "Who needs it? Where do they buy? Think about neighbours, schools, shops and markets." },
      { title: "Test a small batch", body: "Make a small batch, collect feedback and improve before making more." },
    ],
    practices: ["Never sell food made in unhygienic conditions.", "Check with the local health office about rules for selling food.", "Keep a record of each batch."],
    teacherNotes: "Invite a local small-business owner to talk about how they priced their first product.",
    questions: [
      mcq("value-addition-1", "Which is an example of value addition?", ["Selling milk at the gate", "Turning milk into yoghurt", "Buying more cows", "Storing milk in the sun"], 1, "Processing milk into yoghurt changes it into a higher-value product."),
      mcq("value-addition-2", "A good price should cover:", ["Only the ingredients", "All costs plus a profit margin", "Only transport", "Nothing — price what neighbours pay"], 1, "If the price does not cover all costs and a margin, the business loses money."),
      mcq("value-addition-3", "Why make a small test batch first?", ["To waste less time cleaning", "To get feedback and fix problems before making more", "To avoid labels", "To avoid tax"], 1, "A small batch lets you improve the product cheaply."),
      scenario("value-addition-4", "A farmer has many tomatoes that will spoil before they can be sold. Suggest a value-addition idea and explain how you would price and sell it.", [
        rb("Processing idea", ["sauce", "paste", "dry", "jam", "process", "juice"], "What product could the tomatoes become?"),
        rb("Costing", ["cost", "ingredient", "packaging", "labour"], "Which costs would you add up?"),
        rb("Pricing and profit", ["price", "profit", "margin"], "How do you set the price?"),
        rb("Hygiene and labelling", ["clean", "hygiene", "safe", "label"], "How do you keep customers safe?"),
        rb("Market", ["customer", "market", "sell", "school", "shop"], "Who will buy it and where?"),
      ], "Process the tomatoes into sauce or paste. Add up ingredients, packaging, labour and fuel, then set a price that covers the costs plus a profit. Make it in clean conditions with clear labels and sell to neighbours, local shops and schools."),
    ],
    practical: { title: "My value-added product", instructions: "Make (or plan) a value-added product. Photograph it with a label, and write its cost per unit and selling price." },
  },
];
