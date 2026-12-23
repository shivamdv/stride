// Each day is ordered breakfast, lunch, snack, dinner. Each recipe serves one.
// Protein is rounded for the listed portions. Times assume cooked staples where specified.
const MEALS = [
  [
    {
      name: 'Spinach besan chilla', mins: 18, protein: 30,
      ingredients: ['75 g besan (chickpea flour)', '1 cup finely chopped spinach', '½ cup grated carrot', '½ tsp cumin seeds', '½ cup water, plus more as needed', '2 tsp oil', '120 g plain Greek yogurt', '1 orange'],
      steps: [
        'Whisk the besan, cumin and water until smooth. Mix in the greens and carrot. Add water a spoonful at a time until the batter spreads easily.',
        'Heat an oiled skillet over medium heat. Spread half the batter into a thin pancake. Cook for 2–3 minutes per side, until golden and cooked through. Repeat.',
        'Dip the two chillas in the yogurt. Have the orange alongside.'
      ]
    },
    {
      name: 'Rajma rice with raita', mins: 15, protein: 30,
      ingredients: ['1 cup canned kidney beans, rinsed and drained', '1 cup cooked brown rice', '1 large tomato, chopped', '1 tsp grated ginger', '½ tsp each cumin seeds and ground coriander', '1 tsp oil', '⅓ cup water', '½ cup diced cucumber', '100 g plain Greek yogurt'],
      steps: [
        'Warm the cumin in the oil until fragrant. Add the tomato, ginger and coriander. Cook for 4 minutes, crushing the tomato.',
        'Add beans and water. Mash a few beans to thicken the sauce and simmer for 6 minutes. Heat the rice separately.',
        'Fold cucumber into yogurt. Serve the rajma over rice with the cool raita on the side.'
      ]
    },
    {
      name: 'Mango cardamom lassi', mins: 5, protein: 16,
      ingredients: ['1 cup ripe mango cubes', '120 g plain Greek yogurt', '½ cup cold water', '1 pinch ground cardamom', '15 g almonds'],
      steps: [
        'Blend the mango, yogurt, water and cardamom until smooth.',
        'Pour into a glass and serve with the almonds for crunch.'
      ]
    },
    {
      name: 'Tofu bhurji with rotis', mins: 16, protein: 32,
      ingredients: ['180 g extra-firm tofu, drained', '2 medium whole-wheat rotis', '½ cup cooked green peas', '1 bell pepper, diced', '1 tomato, diced', '½ tsp cumin seeds', '¼ tsp turmeric', '2 tsp oil', '1 tbsp lime juice'],
      steps: [
        'Heat oil in a skillet. Add cumin, pepper and tomato. Cook over medium heat until the tomato softens, about 5 minutes.',
        'Crumble in the tofu. Add peas and turmeric. Cook for 5–6 minutes, stirring until hot and just golden.',
        'Squeeze lime over the bhurji and scoop it up with warm rotis.'
      ]
    }
  ],
  [
    {
      name: 'Banana elaichi oats', mins: 10, protein: 29,
      ingredients: ['60 g rolled oats', '250 ml low-fat milk', '1 banana', '100 g plain Greek yogurt', '15 g chopped walnuts', '¼ tsp ground cardamom'],
      steps: [
        'Slice the banana. Simmer half of it with the oats, milk and cardamom for 5–7 minutes, stirring to prevent sticking.',
        'Take the pan off the heat. Spoon the yogurt, remaining banana and walnuts over the oats.'
      ]
    },
    {
      name: 'Mint chana quinoa chaat', mins: 10, protein: 29,
      ingredients: ['1 cup cooked chickpeas, drained', '1 cup cooked quinoa', '1 cup diced cucumber', '1 tomato, diced', '2 tbsp chopped mint', '15 g toasted pumpkin seeds', '1 tbsp lime juice', '1 tsp oil', '½ tsp roasted ground cumin'],
      steps: [
        'Whisk the lime juice, oil and cumin in a large bowl. Mash a spoonful of chickpeas into the dressing.',
        'Toss in the remaining chickpeas, quinoa, vegetables and mint. Scatter pumpkin seeds on top just before eating.'
      ]
    },
    {
      name: 'Jeera chaas and chana', mins: 5, protein: 17,
      ingredients: ['100 g plain Greek yogurt', '¾ cup cold water', '¼ tsp roasted ground cumin', '1 tbsp chopped mint', '35 g plain roasted chana', '1 pear'],
      steps: [
        'Whisk the yogurt with the water and cumin until frothy. Rub the mint leaves between your fingers and stir them in.',
        'Serve with the roasted chana and sliced pear.'
      ]
    },
    {
      name: 'Ginger palak paneer', mins: 20, protein: 31,
      ingredients: ['100 g paneer, cubed', '4 packed cups baby spinach (about 120 g)', '1 tomato, finely chopped', '1 tsp grated ginger', '½ tsp cumin seeds', '1 tsp oil', '¼ cup low-fat milk', '2 medium whole-wheat rotis'],
      steps: [
        'Heat oil and cumin in a skillet. Cook the tomato and ginger for 4 minutes.',
        'Add spinach in handfuls, stirring until wilted. Mash with a spoon or briefly use an immersion blender off the heat.',
        'Stir in milk and paneer. Warm gently for 4 minutes without boiling. Serve with warm rotis.'
      ]
    }
  ],
  [
    {
      name: 'Lemon peanut poha', mins: 15, protein: 29,
      ingredients: ['70 g thick poha (dry flattened rice)', '½ cup cooked green peas', '20 g roasted peanuts', '½ cup grated carrot', '1 tsp oil', '½ tsp mustard seeds', '6 curry leaves', '¼ tsp turmeric', '1 tbsp lemon juice', '150 g plain Greek yogurt'],
      steps: [
        'Rinse poha in a sieve, drain well and leave to soften while you heat the pan.',
        'Heat oil over medium heat. Add mustard seeds and dry curry leaves, covering briefly as the seeds pop. Stir in carrot, peas and turmeric for 3 minutes.',
        'Fold in poha, cover and steam for 3–4 minutes until tender. Add peanuts and lemon juice. Serve with yogurt.'
      ]
    },
    {
      name: 'Mint tofu kathi rolls', mins: 18, protein: 32,
      ingredients: ['170 g extra-firm tofu, drained and sliced', '2 medium whole-wheat rotis', '1 bell pepper, sliced', '1 cup shredded cabbage', '2 tsp oil', '½ tsp each ground cumin and paprika', '60 g plain Greek yogurt', '2 tbsp minced mint', '2 tsp lemon juice'],
      steps: [
        'Pat the tofu dry. Toss with cumin and paprika. Sear in oil for 3–4 minutes on each side until golden.',
        'Push the tofu aside and sauté the pepper for 3 minutes. Mix yogurt with mint and lemon juice.',
        'Spread the sauce on warm rotis. Divide tofu, pepper and cabbage between them and roll tightly.'
      ]
    },
    {
      name: 'Ginger chai and apple wedges', mins: 8, protein: 16,
      ingredients: ['250 ml low-fat milk', '½ tsp grated ginger', '1 black tea bag, regular or decaf', '1 apple', '2 tbsp plain peanut butter'],
      steps: [
        'Warm milk and ginger over low heat until steaming. Remove from heat, steep the tea bag for 3 minutes and strain.',
        'Cut the apple into wedges and dip in peanut butter. Choose decaf if you make this later in the day.'
      ]
    },
    {
      name: 'Masoor tadka with rice', mins: 18, protein: 30,
      ingredients: ['1¼ cups cooked red lentils, thick and undiluted', '1 cup cooked brown rice', '1½ cups small cauliflower florets', '1 tomato, diced', '½ cup water', '2 tsp oil', '½ tsp cumin seeds', '1 tsp grated ginger', '¼ tsp turmeric', '1 tbsp lemon juice'],
      steps: [
        'Toast cumin in oil. Stir in ginger, tomato and turmeric. Cook until the tomato breaks down, about 4 minutes.',
        'Add cauliflower and water. Cover and simmer 6–8 minutes or until fork-tender.',
        'Stir in lentils and simmer until hot throughout. Finish with lemon and serve over hot rice.'
      ]
    }
  ],
  [
    {
      name: 'Paneer pudina roti pockets', mins: 12, protein: 28,
      ingredients: ['95 g crumbled paneer', '2 medium whole-wheat rotis', '½ cup grated carrot', '2 tbsp chopped mint', '½ tsp ground cumin', '1 tsp lemon juice', '1 tsp oil', '1 cup papaya cubes'],
      steps: [
        'Toss the paneer with carrot, mint, cumin and lemon. Spread over half of each roti and fold closed.',
        'Brush the outsides with oil. Toast on a skillet over medium heat, pressing lightly, for 2–3 minutes per side until hot and crisp.',
        'Serve with papaya.'
      ]
    },
    {
      name: 'Lemon dal and spinach quinoa', mins: 13, protein: 30,
      ingredients: ['1 cup cooked lentils, drained', '1 cup cooked quinoa', '2 cups baby spinach', '1 medium tomato, chopped', '10 g roasted peanuts', '1 tsp oil', '½ tsp mustard seeds', '6 curry leaves', '1 tbsp lemon juice'],
      steps: [
        'Heat the oil. Add mustard seeds and dry curry leaves. Cover briefly until the seeds stop popping.',
        'Add tomato and spinach. Cook until wilted. Stir through lentils and quinoa with a splash of water. Cover and heat through.',
        'Finish with lemon and crushed peanuts.'
      ]
    },
    {
      name: 'Pomegranate shrikhand', mins: 5, protein: 19,
      ingredients: ['150 g thick plain Greek yogurt', '½ cup pomegranate seeds', '15 g shelled pistachios', '1 pinch ground cardamom', '1 tsp honey'],
      steps: [
        'Whisk the yogurt, honey and cardamom until creamy.',
        'Fold in half the pomegranate. Top with the rest and chopped pistachios.'
      ]
    },
    {
      name: 'Cabbage and tofu lemon rice', mins: 18, protein: 31,
      ingredients: ['180 g extra-firm tofu, drained and cubed', '1 cup cooked brown rice', '2 cups shredded cabbage', '½ cup grated carrot', '20 g roasted peanuts', '2 tsp oil', '½ tsp mustard seeds', '¼ tsp turmeric', '1 tbsp lemon juice'],
      steps: [
        'Pat tofu dry. Brown in half the oil over medium-high heat for 6–8 minutes, turning a few times. Transfer to a plate.',
        'Add remaining oil and mustard seeds. Once they pop, add cabbage, carrot and turmeric. Stir-fry for 3 minutes.',
        'Fold in rice and tofu. Cover and heat thoroughly. Turn off the heat and toss with lemon and peanuts.'
      ]
    }
  ],
  [
    {
      name: 'Cucumber curd rice', mins: 10, protein: 27,
      ingredients: ['1 cup cooked, safely chilled rice', '160 g plain Greek yogurt', '½ cup diced cucumber', '½ cup grated carrot', '20 g roasted peanuts', '1 tsp oil', '½ tsp mustard seeds', '6 curry leaves', '1 banana'],
      steps: [
        'Mash the rice lightly with yogurt and a splash of cold water. Stir through cucumber and carrot.',
        'Warm mustard seeds and dry curry leaves in oil, covering briefly until popping subsides. Pour over the rice and top with peanuts.',
        'Eat right away with the banana on the side.'
      ]
    },
    {
      name: 'Matar paneer with rotis', mins: 18, protein: 32,
      ingredients: ['90 g paneer, cubed', '¾ cup cooked green peas', '2 tomatoes, grated', '1 tsp grated ginger', '½ tsp each ground cumin and ground coriander', '1 tsp oil', '¼ cup water', '2 medium whole-wheat rotis'],
      steps: [
        'Warm the cumin, coriander and ginger in oil for 20 seconds. Add tomatoes. Simmer for 6–8 minutes until thick.',
        'Stir in peas, paneer and water. Cover and simmer gently for 5 minutes until hot.',
        'Serve with warm rotis.'
      ]
    },
    {
      name: 'Date and sattu shake', mins: 5, protein: 17,
      ingredients: ['40 g ready-to-eat roasted chana sattu', '250 ml low-fat milk', '1 soft Medjool date, pitted', '1 pinch ground cardamom', '¼ cup cold water'],
      steps: [
        'Blend the date with milk and cardamom until smooth.',
        'Add ready-to-eat roasted sattu and water. Blend again and serve immediately. Use only roasted, ready-to-eat flour for this drink.'
      ]
    },
    {
      name: 'Cashew lobia curry', mins: 18, protein: 28,
      ingredients: ['1 cup cooked black-eyed peas, drained', '1 cup cooked quinoa', '2 cups baby spinach', '1 large tomato, chopped', '20 g unsalted cashews', '½ cup water', '1 tsp grated ginger', '½ tsp cumin seeds', '1 tsp oil', '1 tbsp lime juice'],
      steps: [
        'Blend tomato, cashews, ginger and water into a smooth sauce.',
        'Toast cumin in oil. Pour in the sauce and simmer over medium heat for 6 minutes, stirring often.',
        'Add black-eyed peas and spinach. Simmer for 4–5 minutes until hot. Squeeze over lime and serve with hot quinoa.'
      ]
    }
  ],
  [
    {
      name: 'Cashew vegetable upma', mins: 18, protein: 28,
      ingredients: ['65 g dry roasted rava (semolina)', '½ cup cooked green peas', '½ cup grated carrot', '15 g chopped cashews', '½ tsp mustard seeds', '6 curry leaves', '1 tsp oil', '1 cup water, plus more as needed', '120 g plain Greek yogurt', '1 apple'],
      steps: [
        'Warm mustard seeds and dry curry leaves in oil. Cover briefly as they pop. Stir in cashews, peas and carrot for 2 minutes.',
        'Add water and bring to a boil. Sprinkle in rava slowly, stirring constantly to prevent lumps.',
        'Cover and cook on low for 4–5 minutes until soft, adding a splash more water if needed. Serve with yogurt and apple slices.'
      ]
    },
    {
      name: 'Rajma and slaw wraps', mins: 15, protein: 31,
      ingredients: ['1 cup canned kidney beans, rinsed and drained', '2 medium whole-wheat rotis', '1 cup shredded cabbage', '½ cup grated carrot', '70 g plain Greek yogurt', '1 tbsp lime juice', '½ tsp each ground cumin and paprika', '1 tsp oil', '¼ cup water'],
      steps: [
        'Warm cumin and paprika in oil, then add beans and water. Mash roughly and cook for 5–6 minutes until thick and hot.',
        'Toss cabbage and carrot with yogurt and lime.',
        'Divide the beans and slaw between warm rotis. Roll tightly and eat any extra filling on the side.'
      ]
    },
    {
      name: 'Haldi milk and crunchy chana', mins: 6, protein: 16,
      ingredients: ['250 ml low-fat milk', '¼ tsp turmeric', '1 pinch ground cinnamon', '35 g plain roasted chana', '1 orange'],
      steps: [
        'Whisk turmeric and cinnamon into the milk and warm gently for 3–4 minutes until steaming.',
        'Pour into a mug. Serve the roasted chana and peeled orange separately.'
      ]
    },
    {
      name: 'Quick moong khichdi', mins: 18, protein: 32,
      ingredients: ['1¼ cups cooked whole mung beans, drained', '1 cup cooked brown rice', '1 cup diced carrot and green beans', '¾ cup water', '½ tsp cumin seeds', '¼ tsp turmeric', '1 tsp grated ginger', '2 tsp oil', '80 g plain Greek yogurt'],
      steps: [
        'Toast cumin in oil. Stir in ginger, turmeric, carrot and green beans. Add water, cover and simmer for 7–9 minutes until tender.',
        'Fold in mung beans and rice. Simmer, stirring and lightly mashing, until creamy and hot throughout.',
        'Stir in a little extra water if needed. Serve with cool yogurt.'
      ]
    }
  ],
  [
    {
      name: 'Mango pista oat bowl', mins: 10, protein: 31,
      ingredients: ['50 g rolled oats', '¾ cup water', '200 g plain Greek yogurt', '1 cup ripe mango cubes', '20 g shelled pistachios', '1 pinch ground cardamom'],
      steps: [
        'Simmer oats in water for 5 minutes or until tender. Spread in a shallow bowl to cool slightly.',
        'Mash half the mango into the yogurt with cardamom. Spoon over oats and top with remaining mango and chopped pistachios.'
      ]
    },
    {
      name: 'Chana saag with paneer', mins: 17, protein: 32,
      ingredients: ['¾ cup cooked chickpeas, drained', '75 g paneer, cubed', '3 cups baby spinach', '1 cup cooked brown rice', '1 large tomato, diced', '1 tsp grated ginger', '½ tsp cumin seeds', '1 tsp oil', '¼ cup water'],
      steps: [
        'Warm cumin in oil. Add tomato and ginger and cook for 5 minutes until saucy.',
        'Add chickpeas and water and gently mash a few beans. Fold in the spinach in handfuls.',
        'Once the spinach wilts, add paneer. Simmer until hot, about 4 minutes. Serve over hot rice.'
      ]
    },
    {
      name: 'Lime peanut bhel', mins: 7, protein: 16,
      ingredients: ['¾ cup cooked chickpeas, drained', '1 cup plain puffed rice', '15 g roasted peanuts', '½ cup diced cucumber', '1 small tomato, diced', '1 tbsp lime juice', '½ tsp roasted ground cumin', '2 tbsp chopped cilantro'],
      steps: [
        'Toss chickpeas with cucumber, tomato, cilantro, lime juice and cumin.',
        'Just before eating, fold in puffed rice and peanuts so they stay crisp.'
      ]
    },
    {
      name: 'Tofu semiya upma', mins: 20, protein: 30,
      ingredients: ['70 g dry whole-wheat vermicelli', '160 g extra-firm tofu, drained and cubed', '1 cup finely diced carrot and bell pepper', '1 tbsp sesame seeds', '2 tsp oil', '½ tsp mustard seeds', '6 curry leaves', '1 tsp grated ginger', '1 tbsp lemon juice'],
      steps: [
        'Cook the vermicelli in water according to the package directions. Drain and set aside.',
        'While it cooks, pat the tofu dry. Brown it in half the oil for 6–8 minutes, turning occasionally. Move it to one side of the pan.',
        'Add remaining oil, mustard seeds and dry curry leaves. Once the seeds pop, stir in ginger and vegetables. Cook for 4 minutes.',
        'Toss in vermicelli and heat through. Finish with lemon and sesame seeds.'
      ]
    }
  ]
];

const FOOD_NOTES = [
  'Each recipe serves one. The seven days repeat. Adjust portions to hunger and training, adding a roti, fruit or more dal if you need it. Keep regular meals even on rest days.',
  'Protein estimates assume about 10 g per 100 g of Greek yogurt, 11 g per 100 g of extra-firm tofu and 19 g per 100 g of paneer. Check your labels. Ordinary dahi usually has less protein. Follow any medical limits on protein or fluids.',
  'Choose plain vegetarian products. Check rotis, vermicelli, seasonings, yogurt and canned foods for egg, meat, fish, gelatin, onion and garlic, including powders. Use single spices, plain oil and a little iodized salt to taste.',
  'For a quick start, stock plain cooked grains, rinsed canned beans and plain whole-wheat rotis made with about 30 g atta each. Cooking times assume these are ready. One cup is about 240 ml.',
  'Cool cooked rice promptly in shallow portions and refrigerate within an hour. Use chilled rice within 24 hours. Reheat hot leftovers once to 165°F (74°C) throughout. For cold curd rice, keep the rice chilled until serving.',
  'For swaps, try 170 g extra-firm tofu in place of 100 g paneer, or unsweetened fortified soy milk in place of milk. Start with smaller bean portions if needed and increase gradually.',
  'Block time for lunch before work gets busy. When takeout is tempting, use the mint chana bowl with a plain microwave grain pouch. For soda cravings, try sparkling water with lime. Keep water near your desk and sip with meals and workouts.',
  'For a sweet craving, try mango lassi. For crunch, portion roasted chana into a bowl. When bored, take a short break away from your desk. If hungry later, move your snack to the evening or add yogurt and fruit.'
];

const FOOD_SOURCES = [
  { name: 'ICMR–NIN · Dietary Guidelines for Indians', url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI07052024P.pdf#page=24' },
  { name: 'ICMR–NIN · Indian Food Composition Tables', url: 'https://nin.res.in/ebooks/IFCT2017_16122024.pdf' },
  { name: 'USDA · FoodData Central', url: 'https://fdc.nal.usda.gov/' },
  { name: 'VA · Protein in plant foods', url: 'https://www.nutrition.va.gov/NUTRITION/docs/Cookbooks/PracticalPlantBasedCookingMAY2023.pdf#page=14' },
  { name: 'NIH · Protein and exercise', url: 'https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/' },
  { name: 'CDC · Water and healthier drinks', url: 'https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/' },
  { name: 'CDC · Meal and snack planning', url: 'https://www.cdc.gov/healthy-weight-growth/healthy-eating/meals-snacks.html' },
  { name: "UK Food Standards Agency · Cooked rice", url: "https://www.food.gov.uk/print/pdf/node/4286#page=2" },
  { name: 'FoodSafety.gov · Handling leftovers', url: 'https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety' }
];
