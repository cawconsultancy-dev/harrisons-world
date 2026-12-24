# Harrison's World

Calm, simple tablet games about planets, fruit and veg, cars, trains, farm animals, the sea, music, shapes, numbers, letters, weather, feelings, and colouring, made for one little boy.

Open it at https://cawconsultancy-dev.github.io/harrisons-world/

## What it is

- 65 short games with big pictures, one clear spoken word at a time, and lots of praise.
- A Dinner time world of calm games that need only one finger.
- A Talking world: I want, Where is teddy?, Brush your teeth, Touch your nose, farm animals, feelings, and more.
- No timers in the games, no scores, no losing. A "wrong" tap just wiggles and the right picture glows.
- Calm instrumental music throughout, with a music button on every screen.
- A grown-ups area (press and hold the person button) for sound, three recorded voices or the tablet's own voice, a slower voice, choices, a gentle finish after 10, 20, or 30 minutes (off unless switched on), which games show, sharing, and installing.

## Put it on a tablet

- iPad: open the link in Safari, tap Share, then Add to Home Screen.
- Android: open the link in Chrome, tap the menu, then Install app or Add to Home screen.
- Open it once with internet so it saves for offline use.
- Works best on iPadOS 15 or later, or an up-to-date Android tablet with Chrome.

## Privacy

No accounts, adverts, cookies, analytics, tracking, or links to other sites. The microphone is used only in Planet studio, in Birthday party, and when a grown-up records a name or word in the grown-ups area, only if the microphone is allowed when the tablet asks, and nothing it hears leaves the tablet. Photos and recordings added for My family and My words are kept in the tablet's own storage (IndexedDB) and are never uploaded, so they are not in this repository. If "This tablet" is chosen as the voice, or a name or word is added without a recording, the tablet speaks the words itself, and some tablets use the internet for that. Settings are saved only on the tablet using it. GitHub Pages, as the host, keeps visitor IP addresses in its own security logs.

## Credits and licences

- Scenes, car, train, station, building blocks, ball run, digger, truck, ice cream, teeth, alien, comet, sea animals, shapes, weather, feelings faces, the child to dress, and colouring pictures: original drawings for this app.
- 3D-style pictures of fruit, veg, animals, vehicles, and everyday things: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, MIT licence. The music note was recoloured.
- Planets: lit balls made for this app from planet maps. Sun, Mercury, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Venus: Oleg Pluton, CC BY 4.0. Moon: Ruslan Kabatsayev, from LROC data, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), so the Moon pictures here carry the same licence.
- Font: Fredoka, licensed under the SIL Open Font Licence 1.1 (see `fonts/OFL.txt`).
- 3D in Planet studio and Space rocket: [three.js](https://threejs.org), MIT licence.
- Spoken words: recorded with the Kokoro text-to-speech model (Apache 2.0 licence), in three voices: Isabella, George, and Emma. The slower copies are the same recordings, stretched to 85% speed with the pitch unchanged.
- Music: composed live by the app in the browser.

## Changing it

Run `python3 tools/build.py` before publishing. It rebuilds the offline file list and the version and checks that every word has a recording in every voice.
