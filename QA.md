# Technical quality assurance

## Verification scope

The opening checks cover the supplied film playing muted, revealing the parchment at the end, opening the mission menu with Space or a tap, and continuing when video playback is unavailable. Reduced motion leaves playback paused until the pupil chooses to play or skip.

The smoke test checks illustrated clues and event-card reveals, reduced motion, shuffled ordering and incorrect-order feedback, mouse reordering, emulated touch placement and keyboard moves, hidden physical measurements until submission, exact and rounded centimetre inputs, animated interval feedback, pointer and keyboard marker placement, alternative museum cases, scale ratios and the changing board strip, final assessment, timeline modes, zoom and pan, hypothetical events, historical portals, notebook persistence and two downloads. The test checks for page and resource errors and rejects remote requests. Desktop, 320 px and 390 px viewport widths are exercised. Chromium produced a printable classroom pack and illustrated event-cards PDF. Text extraction confirmed the expected resources and answers. The physical distances, historical intervals, scale lengths, hypothetical gaps and final board positions were independently recalculated during onboarding.

## Historical and curriculum review

The project uses the seven periods and dated events specified in the brief. Roman and medieval Mdina appear as periods. The 1750, 1800, 1833 and 1850 examples are labelled as hypothetical where used as exercises. Independent review of the historical claims is pending.

The curriculum mapping was checked against the five supplied Year 5 PDFs. Mission panels and the teacher overview link to the relevant PDF pages and describe the part of each outcome practised. Maltese reading, Social Studies, Science and English use the listed optional classroom follow-ups.

The bundled storybook illustrations depict a fictional time-travel adventure and artistic interpretations of Mdina’s history. The source register links to written references separately. A Maltese-speaking educator's language and age-appropriateness review is pending.

## Platform review

The app is static and requires no external calls. Cloud Chromium policy blocks direct navigation to file URLs. The offline archive is exercised through a local static server with all external requests blocked. Direct file launch in an unrestricted browser, classroom tablets, screen readers and installed speech voices still need device-specific testing. A simple fallback on devices that block local file navigation is to serve the extracted folder locally using the command in the README.
