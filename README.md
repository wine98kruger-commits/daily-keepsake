# daily-keepsake
A personal daily keepsake gift.

---

# Daily Keepsake

A personal, silent daily photo-and-message gift. The app is independent of any
other project.

## Preview
From the project root, run `node preview.cjs`, then visit
`http://localhost:8787`. Keep the real photographs under `public/photos`
using unique filenames matching the source
filenames in `public/content.json` if using PNG or WebP.

- `/?setup=true`: browse photos and tap the dog's nose. Copy the generated
  coordinate pair into that photo's `nose` entry in content.json. On photos
  without a dog, leave `nose` as `null`.
- `/?debug=true`: preview other days and replay the daily seal. Does not
  consume daily content in normal mode.
- Ordinary URL: normal gift, no setup controls.

## Content updates

All editable text and photo metadata are in `public/content.json`. Each entry
has a unique ID and an ISO 8601 timestamp with time zone. New, previously
unseen content takes priority, newest first. Equal timestamps are shuffled.
The three collections are selected independently. After unseen items are
exhausted, each collection cycles randomly without repeats within the cycle.
The choice is saved on the device and remains fixed on a given date.

For a new photo, add a file with a **new, unique filename** and a new entry to
the photos array. Use a new ID when adding a new message or sign-off. Keep
existing photo files: old entries and the day's saved assignment may refer
to them. Do not reuse old photo URLs for replacement images.

Caption, alternative text and dog-nose coordinates belong to the photo.
The supplied captions, messages and sign-offs are editable examples. All
nose coordinates start null until mapped to the actual photograph.

Save changes and redeploy the `public` folder. The recipient can receive
updates on opening the app online after the date changes (a fresh launch
also synchronizes content, but today's selection remains fixed). No account
or secret key is required to view the gift. Anyone with access to the URL can
view its content, including the JSON and photo files. Keep the Git repository
private and do not store confidential content here.

## Android/offline check

Deploy the `public` folder over HTTPS. Open the regular URL on the phone,
wait until the app has downloaded its content, and use the browser's
Add to Home Screen / Install option. Open the installed app while online
first. Then enable airplane mode, close the app and reopen it; verify both
the photo and message display. Check the following day's content with debug
mode before delivery. Offline access depends on the device retaining its
site data and having sufficient storage. If the browser clears that data,
open online again. The app cannot get new content while offline.

## Source changes

`public/index.html` contains the original seal and Polaroid design, adapted
for accessibility and offline access. `selection.js` controls the daily
content selection. `sw.js` caches the app shell and media. If changing
application code, fonts or icons, increment the shell cache version and
redeploy; content-only additions do not need a version bump. Local preview
may still serve a previous shell until the new service worker is active.

Bundled fonts (SIL OFL): Nunito, Caveat, Fraunces, Poppins, Playfair Display and Cormorant Garamond.
See the license files in `public/fonts`.

## Deployment

Fastest route: deploy the contents of the **public** directory to Netlify
manually. Do not deploy the project root or its .git folder. For a future
Git-connected deployment, netlify.toml already specifies public as the
publish directory. The public/_headers file requests no-indexing and
prevents HTTP caching of the content catalog.

Keep Git history locally. Use a private remote only if needed. Never commit
tokens or credentials. Archive the final source and remove temporary zip
files only after confirming the delivered app and backups work.


## Final release and maintenance

- Live site: https://daily-keepsake.netlify.app/
- 11 photographs, 30 messages and 3 sign-offs.
- Six dog-nose hotspots.
- Six background patterns and six daily colour palettes.
- Six fonts and five silent opening animations.
- One non-repeating dog saying per dog-photo day.

Edit public/content.json and add new photographs using unique filenames.
Assign new content unique IDs and current timestamps.
Commit and push updates to main to trigger Netlify deployment.

The GitHub repository and hosted gift are public.
Never include confidential information or credentials.
