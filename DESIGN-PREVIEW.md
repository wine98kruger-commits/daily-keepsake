# Design preview update

Extract this update into the existing Daily-Keepsake project (after the
starter ZIP). Allow replacement of public/index.html and public/sw.js.
The package adds background configuration, seal art and additional fonts.
It does not overwrite public/content.json or any photos.

Run `node preview.cjs` in the project root, then visit:

- http://localhost:8787/?design=true — independently select or shuffle all design options.
- http://localhost:8787/?setup=true — map each dog's nose.
- http://localhost:8787/?debug=true — preview future dates.
- http://localhost:8787/ — ordinary gift experience.

If the previous application is still displayed, use a hard reload and reload
again after the updated service worker activates. All design controls are
absent from the normal app. They are not a password-protected management page.

Use "Try your background images" to preview local JPG, PNG or WebP files
without uploading them. To include an image in the daily rotation, copy it
to public/backgrounds and add a record to public/backgrounds.json:

```json
{
  "backgrounds": [
    {
      "id": "garden-1",
      "name": "Garden",
      "src": "backgrounds/garden-1.jpg"
    }
  ]
}
```

Each background must have a unique ID and a unique filename. Never reuse the
same image URL for a replacement, because cached files are kept for offline use.

Your photos remain under public/photos/. Your existing content.json remains
the source of captions, messages, time stamps and dog-nose coordinates.

All six font choices are bundled locally. Licenses are included. Animations
are silent and reduced-motion preferences are respected.
