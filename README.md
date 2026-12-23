# Stride

A static, mobile-friendly 12-week beginner program using bodyweight, a wall for support, and level walking indoors or on a treadmill. The calendar runs from December 23, 2026 through March 16, 2027. It includes 58 active days. Both January 29 and January 30 are rest days.

## Put the site on GitHub Pages

1. Sign in to [GitHub](https://github.com/new) and create an empty repository named `stride`. A public repository works with GitHub Free. The source, workouts, meal ideas and wedding dates will be public. The template has no personal logs or account credentials.
2. In the empty repository select **uploading an existing file**. If the repository already contains files, use **Add file → Upload files**.
3. On a computer, open the extracted `site` folder. Drag its **contents** into GitHub, including the entire `assets` folder. Make sure `index.html` is at the repository root. Do not upload the outer folder, the Git bundle, your downloaded Excel exports or your backups. The two hidden dotfiles are optional for this browser upload.
4. Commit the files to `main`. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**. Select **Save**.
5. When publication finishes, use **Visit site**. The usual address is `https://YOUR-USERNAME.github.io/stride/`. Check **Actions** if the build fails. Open the site on your phone, then use the browser’s **Add to Home screen** option if available.
6. If you have logs from a local copy, download a backup there first. On the new site choose **Progress → Restore backup** and select the JSON file. Keep your original backup until you see the expected entries.

GitHub provides [Pages setup instructions](https://docs.github.com/en/pages/quickstart) and [branch publishing details](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). No build step, database, scripts on a server or API keys are needed.

## Run locally

Open `index.html` in a current browser, or serve the checkout with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/). Local-file storage and download behavior vary by browser. A stable HTTPS address works best for daily use. No exercise data is transmitted to a fitness service. A demo opens YouTube only when selected. The Day 1 film, exercise diagrams, instructions, recipes, typefaces and workbook template are included.

## Use the plan

- **Today** selects the workout by local calendar date. Tap **Start workout** to check energy and pain, then log each movement. Tap its picture for a form diagram and external video. The plus button opens a single exercise for logging. The timer is optional.
- For two sets of eight, enter 16 if you completed everything, 11 if you managed eight and three, or 0 to skip. For movements per side, use the lower side’s total. A blank is an unlogged item. Edit a saved exercise with the pencil. Use **Finish session** to record your actual time, overall effort and notes. Mark unlogged exercises as skipped only if you intend to.
- **Plan** shows 12 weeks starting on Wednesdays. Future days are previews. Previous days are editable. After the last day the log remains available. If you have missed a session, leave it or log it as skipped. Do not double up to catch up.
- A hard, skipped or incomplete session generally reduces the next active day’s main work by about 20%. An incomplete movement can have a larger reduction when repeated within ten days. A comfortable, fully logged effort can unlock a small increase. Taper and recovery limits take priority. The original schedule remains visible in the blank workbook.
- **Pain** pauses training. Rest and seek appropriate medical advice. Correct a mistaken report at the original entry. Reassess on a later day with **Review pause** before returning, only when comfortable and medically safe. The app cannot evaluate an injury.
- **Meals** rotates seven days of four Indian vegetarian recipes. Check packaged ingredients for onion, garlic, egg and animal ingredients. The guide includes portion assumptions, protein estimates, swaps and storage guidance. Use the ingredient checklist to prepare a day ahead.
- **Progress** shows sessions, minutes, optional measurements and movement history. **Export Excel** builds a fresh report from the current log. Excel edits stay in that file. Use **Download backup** for a complete transfer, including habits and meals.

## Privacy and safety

The app uses browser local storage. Another device, browser, site address, or private window can have a separate log. No automatic cross-device sync is included. Back up weekly and before clearing browser data. Restore replaces the existing Stride data for that site. Backups include private notes and are unencrypted. Do not commit them. Other people with access to the same browser profile may see entries. Sites under the same GitHub Pages hostname share a storage origin, so host only trusted projects there.

Read the training guide before starting. Check current or recurring knee or back problems with a clinician or physical therapist. Stop for pain. Use 0% incline, the treadmill safety clip and a comfortable pace. Stop the belt before operating a phone. The Day 1 film uses baseline targets, on-screen instructions, timers and chimes. Take longer rests or use lower targets when needed. It is separate from the automatic log. No weight loss, visible abs or other clinical outcomes are guaranteed.

## Project files

- `plan.js` holds the calendar, exercise cues and baseline progression. `coach.js` calculates adapted targets and symptom pauses.
- `app.js` and `styles.css` implement navigation, the workout sequence, records, backup and recovery.
- `motion.js` contains original SVG movement diagrams. `videos.js` maps exercises to third-party demos. YouTube availability can vary. Use the direct link where an embed is unavailable.
- `meals.js` holds recipes, ingredient quantities and nutrition references.
- `template.js` contains the blank workbook as XML parts. `export.js` packages the workbook entirely in the browser. If changing the date range, names or order of movements, regenerate the workbook template and update the report mapping together.
- `assets/` contains the illustration, icon, font, video and licenses. DM Sans is distributed under the SIL Open Font License. Lucide icons include their license notice.
- Run `node tests/check.cjs` to check the dates, schedule, meal exclusions, movement library and examples of the progression rules. Node.js 18 or later suffices for the tests. No packages are required for the website.

