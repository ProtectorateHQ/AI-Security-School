# AI Security School

[AI Security School](https://aisecurityschool.emisar.dev/) is a free video series for beginners by [Protectorate](https://www.youtube.com/@ProtectorateHQ).

GitHub Pages serves `/docs` on `main`. All pages are static HTML. The lesson list, previews, transcript and source links work without JavaScript. The script adds a video dialog, a grid view and in-page chapter playback.

## Preview

Run `python3 -m http.server 8080 --directory docs --bind 127.0.0.1` and open [the local site](http://127.0.0.1:8080/). YouTube playback needs an HTTP referrer.

## Publish a lesson

1. Copy `docs/prompt-injection/index.html` into a new folder with a short, descriptive name. Update the player, title, description, canonical and social URLs, artwork, chapter times, transcript and sources. Use the actual YouTube upload timestamp and duration for the video structured data.
2. In `docs/index.html`, replace that lesson’s preview with a link using lesson 01 as a template. Keep the number and illustration. Add its URL to the course’s `hasPart` list and to `docs/sitemap.xml`.
3. Test both layouts on a phone and desktop. Check the player, chapter links and transcript. Push to `main` and verify the published page after the Pages deployment finishes.

The illustrations draw on the Failure Modes films and Protectorate’s original YouTube artwork. Font licenses are included under `docs/assets/fonts`.
