# Attendance preview rehearsal

The Stageshow static-card example supplied the cropped workspace, highlighted row, and overlapping detail card. This version uses Atten-Dance's sample semester and keeps the attendance percentages visible beside the safe-skips result. The compact layout shows fewer course rows so the result has room below the visible labels.

Chrome captures covered 1440px and 390px in light and dark mode. The 390px Stageshow capture used reduced motion. The preview is a still, so there is no playback sequence to verify.

The final light-mode film checks ended with “rehearsal passed” at 1440px and 390px. The local film server served the existing icon bundle directly because Vite's import analysis returned a 500. The production preview loaded and was tested separately.

Independent review caught the compact card sharing the browser's right edge. The card now sits one gutter inside the window. A short mask softens the lower crop, and the selected course and its percentage were checked again after switching to dark mode.

The production preview was checked in Chrome. Other browser engines and live account creation were outside this review.
