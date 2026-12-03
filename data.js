'use strict';

const sources = {
  unesco: ['UNESCO World Heritage Centre · Mdina (Città Vecchia)', 'https://whc.unesco.org/en/tentativelists/983/'],
  heritage: ['Heritage Malta · National Museum of Natural History', 'https://heritagemalta.mt/explore/national-museum-of-natural-history/'],
  council: ['Mdina Local Council · Historical Places', 'https://imdinalc.gov.mt/en/historical-places/'],
  commons: ['Wikimedia Commons · Mdina', 'https://commons.wikimedia.org/wiki/Category:Mdina'],
  math: ['Primary Mathematics · Level 6 Learning Outcomes', 'https://primarymaths.skola.edu.mt/wp-content/uploads/2022/12/Level-6-Mathematics-Learning-Outcomes-Framework-Year-5-and-Year-6.pdf'],
  social: ['Curriculum Department · Year 5 Social Studies', 'https://curriculum.gov.mt/wp-content/uploads/2024/04/Social_Studies-yr05-Broad-LOs-2022-MLT-ENG.pdf']
};

const events = [
  { date: 'Roman period', title: 'Roman Melite', mt: 'Fi żmien ir-Rumani kien hemm belt jisimha Melite fiż-żona fejn illum hemm l-Imdina u r-Rabat.', source: 'unesco' },
  { date: 'Medieval period', title: 'Medieval Mdina', mt: 'Fil-Medju Evu l-Imdina kienet belt iffortifikata. Is-swar kienu jgħinu biex iħarsu l-belt.', source: 'unesco' },
  { date: '1530', year: 1530, title: 'The Knights arrive in Malta', mt: 'Fl-1530 il-Kavallieri tal-Ordni ta’ San Ġwann waslu Malta.', source: 'unesco' },
  { date: '1693', year: 1693, title: 'The earthquake', mt: 'Fl-1693 terremot qawwi għamel ħsara lill-bini tal-Imdina.', source: 'unesco' },
  { date: '18th century', title: 'Baroque rebuilding', mt: 'Fis-seklu tmintax l-Imdina nbidlet. Fost il-binjiet ta’ dak iż-żmien insibu l-palazz li llum jilqa’ l-Mużew Nazzjonali tal-Istorja Naturali.', source: 'heritage' },
  { date: '1973', year: 1973, title: 'The museum opens', mt: 'Il-Mużew Nazzjonali tal-Istorja Naturali fetaħ fl-1973 fil-Palazz Vilhena, l-Imdina.', source: 'heritage' },
  { date: 'Present day', title: 'Mdina today', mt: 'Illum fl-Imdina għadna nistgħu naraw is-swar u bini minn żminijiet differenti.', source: 'council' }
];

const missions = [
  ['Restore Historical Order', 'Put Mdina’s past back in sequence.', 'order', 'Chronology'],
  ['Build the Physical Timeline', 'Turn a metre of string into 500 years.', 'ruler', 'Position & scale'],
  ['Repair the Time Calculator', 'Work out how many years passed.', 'calc', 'Elapsed time'],
  ['The Museum’s Big Mistake', 'Spot and repair a misleading timeline.', 'search', 'Critical thinking'],
  ['Change the Scale', 'Fit five centuries into a museum display.', 'scale', 'Proportional reasoning'],
  ['The Missing Historical Event', 'Place a mystery year using numerical clues.', 'pin', 'Number line']
];

const reflections = [
  'What did I discover today?', 'Which mathematical strategy helped me most?',
  'What mistake did I make?', 'How did I correct it?',
  'Why is an accurate timeline important?', 'Where else could I use this knowledge?'
];
