# Technical quality assurance

## Verification scope

The smoke test checks the introduction, shuffled ordering and incorrect-order feedback, mouse reordering, emulated touch placement and keyboard moves, hidden physical measurements until submission, exact and rounded centimetre inputs, interval feedback, pointer and keyboard marker placement, alternative museum cases, scale ratios, three-scale exploration, final assessment, timeline modes, zoom and pan, hypothetical events, historical portals, notebook persistence and two downloads. The test checks for page errors and rejects remote requests. Desktop and 390 px viewport widths are exercised. Chromium produced an eight-page printable classroom pack and a separate event-cards PDF. Text extraction confirmed the expected resources and answers. The physical distances, historical intervals, scale lengths, hypothetical gaps and final board positions were also independently recalculated.

## Historical and curriculum review

The project uses the seven periods and dated events specified in the brief, without assigning single years to Roman or medieval Mdina. The 1750, 1800, 1833 and 1850 examples are labelled as hypothetical where used as exercises. The government curriculum PDFs, UNESCO, Heritage Malta, Mdina Local Council and Wikimedia Commons were blocked by the Cloud HTTP proxy. Historical claims and precise curriculum wording therefore await independent source review. The in-app source register records the requested URLs.

The bundled time machine illustration depicts a fictional laboratory. No third-party historical photographs, maps or footage are bundled. Genuine images and their individual licensing must be verified before inclusion. A Maltese-speaking educator's language and age-appropriateness review is pending.

## Platform review

The app is static and requires no external calls. Cloud Chromium policy blocks direct navigation to file URLs. The offline archive is exercised through a local static server with all external requests blocked. Direct file launch in an unrestricted browser, classroom tablets, screen readers and installed speech voices still need device-specific testing. A simple fallback on devices that block local file navigation is to serve the extracted folder locally using the command in the README.
