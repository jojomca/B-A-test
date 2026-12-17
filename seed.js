// Starter packs. Each one is created the first time anyone opens the pack list.
// A higher version adds new questions and missing pictures to the pack. If its owner
// deletes the pack, it stays deleted.
// Question: [question, answer, picture id, picture credit]
// Pictures: [id, Wikimedia address]. /img/<id> sends the browser to that address.
export const SEED_IMGS = {
  'wm-berlinwall': 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Bundesarchiv_Bild_183-1989-1109-030%2C_Berlin%2C_Schabowski_auf_Pressekonferenz.jpg',
  'wm-voigt': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Friedrich_Wilhelm_Voight.jpg/960px-Friedrich_Wilhelm_Voight.jpg',
  'wm-emu': 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Lewis_Gun_during_Emu_War.jpg',
  'wm-molasses': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/BostonMolassesDisaster.jpg/960px-BostonMolassesDisaster.jpg',
  'wm-zanzibar': 'https://upload.wikimedia.org/wikipedia/commons/b/b7/AngloZanzibarWar.jpg',
  'wm-bucket': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/SecchiaRapita.JPG/960px-SecchiaRapita.JPG',
  'wm-dancing': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Dancingplague2_%28alt%29.jpg/960px-Dancingplague2_%28alt%29.jpg',
  'wm-beard': 'https://upload.wikimedia.org/wikipedia/commons/9/92/Beard_token.jpg',
  'wm-mummy': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Examen_d%27une_momie_by_Paul_Philippoteaux.jpg/960px-Examen_d%27une_momie_by_Paul_Philippoteaux.jpg',
  'wm-ketchup': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Ketchup_20160918_181342_%28cropped%29.jpg/960px-Ketchup_20160918_181342_%28cropped%29.jpg',
  'wm-barcode': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/UPC-A-036000291452.svg/960px-UPC-A-036000291452.svg.png',
  'wm-einstein': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Albert_Einstein_Head_cleaned.jpg/960px-Albert_Einstein_Head_cleaned.jpg',
  'wm-fruitfly': 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Drosophila_melanogaster_-_side_%28aka%29.jpg',
  'wm-cleopatra': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Kleopatra-VII.-Altes-Museum-Berlin1.jpg/960px-Kleopatra-VII.-Altes-Museum-Berlin1.jpg',
  'wm-oxford': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Radcliffe_Camera%2C_Oxford_-_Oct_2006.jpg/960px-Radcliffe_Camera%2C_Oxford_-_Oct_2006.jpg',
  'wm-stubby': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Sergeant_Stubby.jpg/960px-Sergeant_Stubby.jpg',
  'wm-eiffel': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg/960px-Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg',
  'wm-uxbridge': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Henry_William_Paget%2C_1st_Marquess_of_Anglesey_by_William_Salter.jpg/960px-Henry_William_Paget%2C_1st_Marquess_of_Anglesey_by_William_Salter.jpg',
  'wm-stink': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/The_silent_highwayman.jpg/960px-The_silent_highwayman.jpg',
  'wm-murad': 'https://upload.wikimedia.org/wikipedia/commons/7/7f/IV_Murat.jpg',
  'wm-pisa': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Italy_-_Pisa_-_Leaning_Tower.jpg/960px-Italy_-_Pisa_-_Leaning_Tower.jpg',
  'wm-alaska': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Alaska_Purchase_%28hi-res%29.jpg/960px-Alaska_Purchase_%28hi-res%29.jpg',
  'wm-konnopke': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Konnopke%27s_Imbi%C3%9F_in_Berlin.jpg/960px-Konnopke%27s_Imbi%C3%9F_in_Berlin.jpg'
};

export const SEED_PACKS = [
  {
    id: 'history',
    version: 2,
    title: 'History',
    desc: 'True stories from the past that sound completely made up.',
    questions: [
      ['How did the Berlin Wall open by accident?', 'A spokesman misread a note on live TV and said the border opens "immediately"', 'wm-berlinwall', 'Thomas Lehmann, Bundesarchiv, CC BY-SA 3.0 de'],
      ['What did shoemaker Wilhelm Voigt do in 1906?', 'Bought a captain\'s uniform, took over Köpenick town hall and seized the cash', 'wm-voigt', 'Bain News Service, Public domain'],
      ['How did Australia\'s army lose the Great Emu War of 1932?', 'The emus kept dodging the machine guns, so the soldiers gave up and left', 'wm-emu', 'Unknown author, Public domain'],
      ['What killed 21 people in Boston in 1919?', 'A giant tank burst and a wave of molasses flooded the streets', 'wm-molasses', 'Boston Public Library, Public domain'],
      ['How long did the Anglo-Zanzibar War of 1896 last?', 'About 38 minutes. It is the shortest war ever recorded', 'wm-zanzibar', 'Richard Mohun, Public domain'],
      ['What was the only casualty of the 1859 Pig War between the US and Britain?', 'The pig. An American farmer shot a British pig and both sent troops'],
      ['Why did Modena and Bologna fight a battle in 1325?', 'Modena soldiers stole a wooden bucket from Bologna. Modena still keeps it', 'wm-bucket', 'Alien life form, CC BY-SA 3.0'],
      ['What did Strasbourg do about the dancing plague of 1518?', 'Hired musicians and built a stage, hoping people would dance it out', 'wm-dancing', 'Johann Ludwig Gottfried, Public domain'],
      ['What did Peter the Great put a tax on in Russia?', 'Beards. Men who kept one had to carry a token proving they had paid', 'wm-beard', 'U.S. State Department, Public domain'],
      ['What did rich Victorians do at "unrolling parties"?', 'Unwrapped real Egyptian mummies in front of their dinner guests', 'wm-mummy', 'Paul Philippoteaux, Public domain'],
      ['What was ketchup sold as in the 1830s?', 'Medicine. Tomato pills were sold as a cure for indigestion', 'wm-ketchup', 'Kim Holger Kelting, CC BY 4.0'],
      ['What was the first product ever scanned by barcode?', 'A pack of Wrigley\'s Juicy Fruit chewing gum, in Ohio in 1974', 'wm-barcode', 'toguro, CC0'],
      ['What job was Albert Einstein offered in 1952?', 'President of Israel. He turned it down', 'wm-einstein', 'Oren Jack Turner, Public domain'],
      ['Who were the first animals sent into space?', 'Fruit flies, on a captured German V-2 rocket launched by the US in 1947', 'wm-fruitfly', 'André Karwath, CC BY-SA 2.5'],
      ['Who lived closer in time to the Moon landing than to the Great Pyramid?', 'Cleopatra. The pyramid was already 2,500 years old when she was born', 'wm-cleopatra', 'Louis le Grand, Public domain'],
      ['Which is older, Oxford University or the Aztec capital?', 'Oxford. Teaching began around 1096, Tenochtitlan was founded in 1325', 'wm-oxford', 'Diliff, CC BY 2.5'],
      ['How did ancient Egyptians test for pregnancy?', 'A woman peed on wheat and barley seeds. If they sprouted, she was pregnant'],
      ['Who was Sergeant Stubby?', 'A stray dog who became the most decorated American dog of World War I', 'wm-stubby', 'Public domain'],
      ['Why was the Eiffel Tower nearly torn down?', 'It had a 20-year permit only. It survived as a giant radio antenna', 'wm-eiffel', 'Benh Lieu Song, Public domain'],
      ['What happened to Lord Uxbridge\'s leg after Waterloo?', 'It got its own grave and became a tourist attraction', 'wm-uxbridge', 'William Salter, Public domain'],
      ['What forced London to build its sewers in 1858?', 'The Great Stink. The Thames smelled so bad Parliament could not work', 'wm-stink', 'Punch, Public domain'],
      ['What did Turkish sultan Murad IV ban in the 1630s?', 'Coffee. He walked Istanbul in disguise to catch people drinking it', 'wm-murad', 'Ottoman miniature, Public domain'],
      ['Why did the Leaning Tower of Pisa start leaning?', 'The ground was too soft. It tilted when only the second floor was done', 'wm-pisa', 'Arne Müseler, CC BY-SA 3.0 de'],
      ['What did Alaska get called after the US bought it in 1867?', '"Seward\'s Folly". People thought it was a useless block of ice', 'wm-alaska', 'Edouard de Stoeckl and William H. Seward, Public domain'],
      ['Why is Konnopke\'s Imbiss under the U-Bahn famous?', 'It sold East Berlin\'s very first currywurst, back in 1960', 'wm-konnopke', 'Richard and Britta Mischau, CC0']
    ]
  }
];
