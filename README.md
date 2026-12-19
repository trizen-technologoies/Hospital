# Ellery

A demo hospital website that Trizen Technologies uses to pitch private hospitals and clinics. Ellery is a fictional private hospital in Marylebone, London.

There are three pages:

- **`index.html`**: the hospital's website.
- **`centre.html`**: a page for each centre of excellence, at `centre.html?c=heart`, `neuro`, `cancer`, `ortho`, `maternity` or `critical`.
- **`owner.html`**: the patient services side. It shows the booking a visitor just made on the website.

## Run it

```
npm install
npm run dev       # work on the site at http://localhost:5178
npm run build     # create the finished site in dist/
npm run preview   # view the finished site at http://localhost:4178
npm run media     # rebuild public/media from the photos in media/images
```

## How the opening works

For now, the opening is made from three of the photos, while the film is being made: the hospital at dawn, the atrium, and Mr Osei in a consultation. It follows the scroll. The dawn photo pushes in towards the glass doors, a warm light passes as you go through, and the atrium and then the consultation dissolve in, each settling from a slight zoom. Scroll back up and it runs backwards. Then the page rises over the last photo like a sheet.

- **The words:** each line holds for a stretch of the scroll (`COPY` in `src/hero/hero.js`): "Care, unhurried." on the doors, "Seen by a consultant within 48 hours." in the atrium, and "One consultant, start to finish." in the consultation, with the buttons to book or find a consultant.
- **The loader:** two panes of frosted glass with slim bronze frames. The name settles between them while the photos load, then they slide apart onto the first photo, whose middle is the same glass entrance.
- Along the bottom, the three steps (Arrive, Welcome, Consult) light up in turn, and a line shows how far through you are. The pointer makes the photos drift slightly, as if the camera breathes.

With reduced motion turned on, each photo simply replaces the last.

### Adding the film

When `media/source/v1-opening.mp4` is final:

1. Bring the film steps across from the Strop demo's `scripts/prepare_media.py`: the Gemini sparkle removal and the export of one WebP picture per frame, in three sizes, with `film.json`.
2. Bring across `src/hero/frames.js`, the player that draws whichever frame matches the scroll.
3. In `src/hero/hero.js`, replace the three photos with the player, keep `COPY`, and pace it with a `PACE` table as in Strop.

## The rest of the site

- **Right now at Ellery:** the time in London, the live wait in urgent care (it drifts through the day, quiet first thing and busiest after work), and each centre's next free consultant appointment. **Book** carries that exact appointment into the booking. The wait and the diaries are made up but steady: the same five minutes always show the same wait.
- **Centres of excellence:** six centres as an index. On a computer, one large photo changes to whichever centre the pointer is on; on a phone, each centre carries its own photo. Each row shows the next free appointment and opens that centre's page.
- **Consultants:** a card for each of the six, with their next free time. The search matches names, conditions and treatments, so "knee" finds Mr Hadley and "migraine" finds Dr Mehra. **Profile** opens a drawer with their biography, clinic days, languages, fee and next four free times; any of those carries straight into the booking.
- **Your stay:** five steps from the first appointment to aftercare. On a computer the section pins and the steps travel sideways with the scroll.
- **Prices:** fixed self-pay prices for eight packages. Pick a line and the price rolls to the new figure digit by digit, with what it includes and a monthly figure. **Book** carries the package's centre into the booking.
- **Reviews:** a rating and three patient quotes.
- **Book:** what it's for, who and how (in person or by video), when (from the consultant's clinic diary), then insurance or self-pay and contact details. Choosing the care moves on by itself. Confirming shows the text the patient would get on a phone, offers the appointment as a calendar file, and keeps it in this browser (`localStorage`) for the patient services side.
- **Visit:** whether urgent care and the clinics are open now, the hours with today marked, getting there, and a real map.
- **The ending:** "Here when you need us." over the hospital at dusk, then "Imagine this for your hospital" and a link to Trizen.

A booking link can come from anywhere: `index.html?book=heart` (a centre), `index.html?book=osei` (a consultant), or `index.html?book=osei&day=2026-12-21&time=570` (a particular time, in minutes after midnight). It skips the opening and lands on the booking with the choice made. The centre pages use these.

## The centre pages

Each one is drawn from the same data as the website: the centre's photo full screen with its name, an introduction and three figures, what it treats and the tests and treatments it offers, its lead consultant with their next free times (each a link into the booking), its fixed prices, three steps to a plan, and the other five centres.

## The patient services side

A one-click sign-in for Amira, who runs patient services, then:

- **Requests:** this week's bookings and enquiries, with the visitor's own at the top. It opens by itself, and its automatic steps tick off live: the confirmation text, the consultant's clinic list, the insurance cover check (or the self-pay fee), the health questionnaire, the cover authorisation, the directions or video link, and the reminder. The rest are made up, to show where patients come from (a GP referral, a call at 11.14pm answered by an AI receptionist with its transcript, a second opinion asked for on WhatsApp, a quote from the prices page, a follow-up booked by text, an insurer's portal) and what happens to each.
- **Clinic lists:** each consultant's clinic, half an hour at a time, with the visitor's appointment highlighted.

If nobody has booked in this browser yet, it shows an example booking and says so. Nothing is sent and nothing leaves the browser.

## Personalising for a prospect

Add `?for=Name&town=Town` to the link, for example `index.html?for=St%20Anne%27s&town=Leeds`. The ending then reads "Imagine this for St Anne's", the Trizen line reads "A concept for St Anne's · Leeds", and the patient services side carries it too. The name lasts for the visit and is only ever written as plain text.

## The map

The map is a real street map from [OpenFreeMap](https://openfreemap.org), built on OpenStreetMap data. It needs no account or key, and commercial use is allowed as long as the credit in the map's corner stays visible.

- Its light style is recoloured in Ellery's stone and sage by `src/sections/map.js`, with Marylebone's buildings in 3D.
- MapLibre and the map data load only as the Visit section comes near. When the map comes into view, the camera glides from Oxford Circus to the hospital.
- If the map can't load (offline, or no WebGL), the drawn map underneath stays.
- The pin and the glide's starting point are `location` and `approach` in `src/data/hospital.js`. The address in this demo is made up; the pin sits by Cavendish Square. For a real client, set them to their address and nearest station.

## Where things live

| Path | What it holds |
| --- | --- |
| `index.html`, `centre.html`, `owner.html` | All the page content |
| `src/styles/base.css` | Colours, fonts and shared parts, with the colours and fonts at the top |
| `src/styles/site.css`, `centre.css`, `owner.css` | Each page's layout |
| `src/data/hospital.js` | Name, address, hours, centres, consultants, prices, reviews, map pin |
| `src/data/diary.js` | The consultants' clinic diaries, keeping the booking in the browser, the text message, the calendar file |
| `src/data/live.js` | The urgent care wait, and each centre's next free appointment |
| `src/data/time.js` | The time in London, and what's open |
| `src/hero/` | The opening |
| `src/sections/` | The live board, centres, consultants, your stay, prices, booking, visit and map |
| `src/ui/` | The loader, the bar along the top, the pointer ring, the scroll entrances, personalising |
| `src/centre.js` | The centre pages |
| `src/owner/` | The patient services side: the made-up requests and the dashboard |
| `media/images/` | The photos, exactly as they came from ChatGPT |
| `media/frames/` | 16:9 crops used as start and end frames in Google Flow (not used by the site) |
| `media/source/` | The opening film, when it's final (not used by the site yet) |
| `media/PROMPTS.md` | The prompts the photos and films were made from |
| `public/media/` | Web-ready media, generated from `media/images` |
| `scripts/prepare_media.py` | Builds `public/media/` from the photos |

## Changing media

Replace a photo in `media/images/` (same file name), then run `npm run media`. This needs Python with numpy, Pillow and scipy. It rebuilds everything in `public/media` (the favicon sits outside it), so never edit that folder by hand.

What it does: it gives every photo the same light grade, so photos made one at a time look like one shoot, saves each in a large and a small size, and cuts small square portraits of the six consultants for the booking, the live board and the patient services side.

Photos to replace when there's time:

- The radiographer in `c2-neuro`, the nurse in `c3-cancer` and the midwife in `c5-maternity` came back as the same woman. In ChatGPT, edit `c2` ("Change only the radiographer into a man in his thirties, Black British, short hair, same navy scrubs and pose; keep everything else exactly the same") and `c5` ("Change only the midwife into a woman in her mid-fifties, white British, short grey-blonde hair, same navy scrubs and pose; keep everything else exactly the same"). Save them over the originals and run `npm run media`.
- In `c4-ortho`, a bright star of light glows where the robot's instruments meet the drapes. Edit it out the same way ("Remove the glowing light where the instruments meet the drapes; keep everything else exactly the same"), before using the photo as the start frame of the robot film.

## Re-skinning for a client

Change:

- the colours and fonts at the top of `src/styles/base.css`
- the hospital's details in `src/data/hospital.js`, including the centres, consultants, prices and where the map's pin goes
- the name in `index.html`, `centre.html` and `owner.html`
- the photos
