'use strict';

const sources = {
  unesco: ['UNESCO World Heritage Centre · Mdina (Città Vecchia)', 'https://whc.unesco.org/en/tentativelists/983/'],
  heritage: ['Heritage Malta · National Museum of Natural History', 'https://heritagemalta.mt/explore/national-museum-of-natural-history/'],
  council: ['Mdina Local Council · Historical Places', 'https://imdinalc.gov.mt/en/historical-places/'],
  commons: ['Wikimedia Commons · Mdina', 'https://commons.wikimedia.org/wiki/Category:Mdina'],
  math: ['Primary Mathematics · Level 6 Learning Outcomes', 'https://primarymaths.skola.edu.mt/wp-content/uploads/2022/12/Level-6-Mathematics-Learning-Outcomes-Framework-Year-5-and-Year-6.pdf'],
  maltese: ['Malti · Livell 6, Il-Ħames Sena', 'https://malti.skola.edu.mt/wp-content/uploads/2020/02/Il-Kisbiet-mit-Tag%C4%A7lim-Livell-6-5-sena.pdf'],
  english: ['Curriculum Department · Year 5 English Supporting Document', 'https://curriculum.gov.mt/wp-content/uploads/2025/04/syllabus_English_yr05_Supporting_document.pdf'],
  science: ['Primary Science · Year 5 Learning Outcomes', 'https://primaryscience.skola.edu.mt/wp-content/uploads/2026/10/Year-5-Learning-Outcomes-Updated.pdf'],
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

// Page numbers refer to the PDF viewer, including any cover pages.
const learningOutcomes = {
  order: { subject: 'Mathematics', source: 'math', code: '6.1.1', page: 1, skill: 'Read and order whole numbers' },
  position: { subject: 'Mathematics', source: 'math', code: '6.1.2', page: 1, skill: 'Read and position whole numbers on a number line' },
  placeValue: { subject: 'Mathematics', source: 'math', code: '6.1.3', page: 1, skill: 'Recognise the place value of a digit' },
  subtract: { subject: 'Mathematics', source: 'math', code: '6.2.3', page: 6, skill: 'Solve addition and subtraction problems with four-digit numbers' },
  twoStep: { subject: 'Mathematics', source: 'math', code: '6.2.8', page: 7, skill: 'Solve simple two-step problems and check whether answers are reasonable' },
  scales: { subject: 'Mathematics', source: 'math', code: '6.2.25', page: 11, skill: 'Read and interpret whole-number scales' },
  timeline: { subject: 'Mathematics', source: 'math', code: '6.4.21', page: 17, skill: 'Read and use timelines' },
  duration: { subject: 'Mathematics', source: 'math', code: '6.4.22', page: 18, skill: 'Work out how long a time interval lasts' },
  malteseReading: { subject: 'Maltese', source: 'maltese', code: 'Qari 2', page: 6, skill: 'Understand what you read and answer direct and inferential questions' },
  discussion: { subject: 'English', source: 'english', code: 'SR 6.9', page: 12, skill: 'Express an opinion clearly and take turns in discussion' },
  report: { subject: 'English', source: 'english', code: 'WR 6.9E', page: 21, skill: 'Write a non-chronological report' },
  measuring: { subject: 'Science', source: 'science', code: '5.1.12', page: 1, skill: 'Take a basic measurement of size and use appropriate units' },
  medievalCity: { subject: 'Social Studies', source: 'social', code: 'S5.1.4', page: 1, skill: 'Explore an old city through a short project and imagine medieval life' }
};

const missionAlignment = [
  {
    objectives: ['order', 'placeValue'],
    evidence: 'Sequence Mdina’s dated cards and explain how the hundreds digit helps order 1530 and 1693.',
    followUp: {
      objectives: ['medievalCity', 'malteseReading'],
      task: 'Read the Medieval Mdina card in Maltese and explore its linked source with the teacher. Make a short Mdina project using one fact about the walls and one inference about daily life.',
      promptMt: 'Għaliex kienu importanti s-swar? Kif setgħu affettwaw il-ħajja ta’ kuljum?'
    }
  },
  {
    objectives: ['position', 'scales', 'twoStep'],
    evidence: 'Find the number of years from 1500, divide by five to get the distance in centimetres, then check the position against a prediction or a measurement.',
    followUp: {
      objectives: ['measuring'],
      task: 'Use a ruler or tape to measure each peg’s distance along the physical string and record the length in centimetres.'
    }
  },
  {
    objectives: ['subtract', 'duration'],
    evidence: 'Show subtraction or number-line jumps to find elapsed years between four-digit dates and compare the intervals.'
  },
  {
    objectives: ['scales', 'timeline'],
    evidence: 'Use the tick labels and elapsed years to identify a misleading display, then move its card to the correct position.',
    followUp: {
      objectives: ['discussion'],
      task: 'Take turns with a partner to say which timeline the museum should display. Use the two interval lengths to justify your view.'
    }
  },
  {
    objectives: ['scales', 'timeline'],
    evidence: 'Use the three whole-number scales to compare the lengths of the same timeline and choose the one that fits a 50 cm board.'
  },
  {
    objectives: ['position', 'duration'],
    evidence: 'Place a hypothetical year between two dates and calculate both time gaps to decide which event was closer.'
  }
];

const finalAlignment = {
  objectives: ['timeline', 'scales', 'duration', 'twoStep'],
  evidence: 'Calculate both time gaps, choose the board scale, and explain how subtraction and division give the distance from 1600.',
  followUp: {
    objectives: ['report'],
    task: 'Turn the corrected display into a short museum report. Use subheadings for the dates, the scale and the evidence, and add a caption to the corrected diagram.'
  }
};

const reflections = [
  'What did I discover today?', 'Which mathematical strategy helped me most?',
  'What mistake did I make?', 'How did I correct it?',
  'Why is an accurate timeline important?', 'Where else could I use this knowledge?'
];
