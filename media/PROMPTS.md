# Media prompts for the hospital demo

Every prompt below is complete on its own: copy the whole block into ChatGPT or Google Flow.
Save each result under the file name given, so the build can find it:

- photos go in `media/images/`
- films go in `media/source/`

## Before you start

- **Work in this order** (later items copy the look of earlier ones):
  1. `p1-cardiac` (this consultant also appears in the film and the consultation room)
  2. `h0-dawn` (this building is the film's first frame and the closing shot)
  3. the opening film (`v1-opening`)
  4. everything else, in any order
- **Make 2 to 4 versions of each** and keep the best. Reject any with warped hands, bent door frames, garbled faces, or readable text.
- **Photos:** landscape, at the largest size offered (3:2 in ChatGPT, 16:9 in Flow). Only the six consultant portraits are upright (2:3).
- **Films:** 16:9, downloaded at 1080p (4K if Flow offers it). Flow's small sparkle in the corner is removed by the media script, as on the barber and café sites. The sound Flow adds is not used.
- **Attaching a picture:** where a prompt says "Attach …", add that image to the prompt (ChatGPT: upload it with the message; Flow: add it as an ingredient or start frame).
- **No text anywhere:** the hospital's name is added by the website, so pictures stay free of signs and lettering.

---

## 1. Consultant portraits (6 photos, upright 2:3)

Make `p1-cardiac` first. For the other five, attach `p1-cardiac.png` as well, so every portrait shares its light, background and framing.

### P1 · Cardiac surgeon · `p1-cardiac.png`
```
Portrait for a London hospital's consultant directory, vertical 2:3. A consultant cardiac surgeon: a man in his early fifties, Black British, close-cropped greying hair and a neat grey beard, wearing a navy open-collar shirt with the sleeves rolled to the elbows. Waist-up, three-quarter angle, looking into the camera with a calm, warm, confident expression and a slight natural smile. UK "bare below the elbows": no wristwatch, no tie, no jewellery except a plain wedding band; a lanyard with a blank card. Background: a softly blurred, bright hospital corridor with warm-white walls, pale oak and a hint of a sage-green plant. Soft window light from the left. Leave space above the head.
Style: photorealistic editorial portrait photography for a premium private hospital. Full-frame camera, 85mm lens, shallow depth of field, gentle film-like colour grade, natural skin texture, high detail. No text, no lettering, no logos, no watermarks.
Avoid: stock-photo grin, harsh flash, blue fluorescent light, stethoscope round the neck, distorted hands.
```

### P2 · Neurologist · `p2-neuro.png`
```
Attach p1-cardiac.png. Match its lighting, background, framing, lens and colour grade exactly, but a different person. Portrait for a London hospital's consultant directory, vertical 2:3. A consultant neurologist: a woman in her mid-forties of South Asian heritage, dark hair neatly tied back, small gold stud earrings, wearing a charcoal short-sleeved knit top. Waist-up, three-quarter angle, looking into the camera with a calm, warm, confident expression and a slight natural smile. UK "bare below the elbows": no wristwatch, no rings except a plain band; a lanyard with a blank card. Leave space above the head.
Style: photorealistic editorial portrait photography for a premium private hospital, natural skin texture, high detail. No text, no lettering, no logos, no watermarks.
Avoid: stock-photo grin, harsh flash, distorted hands.
```

### P3 · Oncologist · `p3-cancer.png`
```
Attach p1-cardiac.png. Match its lighting, background, framing, lens and colour grade exactly, but a different person. Portrait for a London hospital's consultant directory, vertical 2:3. A consultant oncologist: a woman in her late fifties, white British, silver chin-length bob, wearing a light-blue linen blouse with the sleeves pushed to the elbows. Waist-up, three-quarter angle, looking into the camera with a kind, reassuring, confident expression and a slight natural smile. UK "bare below the elbows": no wristwatch, no jewellery except a plain band; a lanyard with a blank card. Leave space above the head.
Style: photorealistic editorial portrait photography for a premium private hospital, natural skin texture, high detail. No text, no lettering, no logos, no watermarks.
Avoid: stock-photo grin, harsh flash, distorted hands.
```

### P4 · Orthopaedic surgeon · `p4-ortho.png`
```
Attach p1-cardiac.png. Match its lighting, background, framing, lens and colour grade exactly, but a different person. Portrait for a London hospital's consultant directory, vertical 2:3. A consultant orthopaedic surgeon: a man in his early forties, white British, short brown hair and a trimmed beard, athletic build, wearing sage-green surgical scrubs. Waist-up, three-quarter angle, looking into the camera with a calm, confident expression and a slight natural smile. No wristwatch, no jewellery; a lanyard with a blank card. Leave space above the head.
Style: photorealistic editorial portrait photography for a premium private hospital, natural skin texture, high detail. No text, no lettering, no logos, no watermarks.
Avoid: stock-photo grin, surgical cap or mask, harsh flash, distorted hands.
```

### P5 · Obstetrician · `p5-maternity.png`
```
Attach p1-cardiac.png. Match its lighting, background, framing, lens and colour grade exactly, but a different person. Portrait for a London hospital's consultant directory, vertical 2:3. A consultant obstetrician: a woman in her early forties, Black British, natural curly hair pulled back, wearing navy surgical scrubs. Waist-up, three-quarter angle, looking into the camera with a warm, confident expression and a gentle natural smile. No wristwatch, no jewellery except a plain band; a lanyard with a blank card. Leave space above the head.
Style: photorealistic editorial portrait photography for a premium private hospital, natural skin texture, high detail. No text, no lettering, no logos, no watermarks.
Avoid: stock-photo grin, harsh flash, distorted hands.
```

### P6 · Intensive care consultant · `p6-critical.png`
```
Attach p1-cardiac.png. Match its lighting, background, framing, lens and colour grade exactly, but a different person. Portrait for a London hospital's consultant directory, vertical 2:3. A consultant in intensive care medicine: a man in his mid-fifties of East Asian heritage, short black hair greying at the temples, thin-rimmed glasses, wearing light-blue surgical scrubs. Waist-up, three-quarter angle, looking into the camera with a calm, steady, kind expression and a slight natural smile. No wristwatch, no jewellery; a lanyard with a blank card. Leave space above the head.
Style: photorealistic editorial portrait photography for a premium private hospital, natural skin texture, high detail. No text, no lettering, no logos, no watermarks.
Avoid: stock-photo grin, harsh flash, distorted hands.
```

---

## 2. The hospital (5 photos, landscape)

### H0 · Exterior at dawn (the film's first frame) · `h0-dawn.png`
Make this in Flow if you can (16:9), so the film can start from it.
```
Exterior of a modern private hospital in central London at dawn, seen from across a quiet street at eye level, centred on the entrance. A calm, elegant low-rise building of pale limestone with tall floor-to-ceiling glass and slim dark-bronze window frames; a frameless glass entrance in the middle, with warm light glowing from a bright atrium inside. A few young plane trees, wet pavement reflecting a soft pink-and-gold sunrise sky. No cars, no people. Symmetrical composition with open sky above the building.
Style: photorealistic architectural photography for a premium private hospital. Soft natural light, gentle film-like colour grade, full-frame camera, 35mm lens, high detail. No text, no lettering, no signs, no logos, no watermarks.
Avoid: NHS-style signage, ambulances, scaffolding, harsh contrast.
```

### H1 · The atrium · `h1-atrium.png`
```
Inside the double-height atrium of a premium private hospital in London in the morning. Pale oak floors, warm-white walls, a tall living wall of ferns and plants, sunlight falling in long soft beams through a glass roof. A curved reception desk in pale oak and white stone, with one receptionist in a navy top talking with a visitor; two or three people sit far off on low sage-green upholstered chairs. Wide, eye-level, calm, full of space and light.
Style: photorealistic editorial photography for a premium private hospital. Warm-white, pale oak, matte white and brushed steel, touches of muted sage green and deep navy. Calm, uncluttered, quietly luxurious, not cold or clinical. Real people with natural, unposed expressions. Full-frame camera, 24mm lens, gentle film-like colour grade, high detail. No text, no lettering, no signs, no logos, no watermarks.
Avoid: blue fluorescent light, queues, clutter, distorted hands.
```

### H2 · Consultation room · `h2-consultation.png`
```
Attach p1-cardiac.png: the consultant in this picture is that same man, wearing the same navy shirt. A consultation room in a premium London hospital. He sits across a pale oak desk from a patient couple in their sixties, listening closely, and gestures gently toward a white anatomical heart model on the desk. Behind him a tall window with soft daylight and a blurred city view, a white examination couch, and a monitor showing only a soft abstract glow. Warm, reassuring, unhurried. Medium-wide shot from the side; nobody looks at the camera.
Style: photorealistic editorial photography for a premium private hospital. Warm-white walls, pale oak, touches of muted sage green and deep navy. Full-frame camera, 35mm lens, shallow depth of field, gentle film-like colour grade, high detail. No text, no lettering, no logos, no watermarks.
Avoid: stethoscope round the neck, paperwork piles, distorted hands.
```

### H3 · Private patient room · `h3-room.png`
```
A private patient room in a premium London hospital, mid-morning. A modern hospital bed made with crisp white linen and a sage-green throw, a pale oak wall panel, an armchair for visitors, fresh flowers, and a large window with a soft view over London rooftops. A woman in her seventies sits up in bed, smiling and talking with her adult daughter, who sits beside her. Bright, hopeful, homely but clearly a hospital. Wide shot from the doorway.
Style: photorealistic editorial photography for a premium private hospital. Soft natural light, warm-white walls, pale oak, touches of muted sage green and deep navy. Real people with natural, unposed expressions. Full-frame camera, 28mm lens, gentle film-like colour grade, high detail. No text, no lettering, no logos, no watermarks.
Avoid: drips or tubes in close-up, clutter, distorted hands.
```

### H4 · Exterior at dusk (the closing shot) · `h4-dusk.png`
```
Attach h0-dawn.png. The same hospital building from exactly the same viewpoint and framing, now at dusk in the blue hour: a deep blue sky with a last warm glow on the horizon, every window lit warmly from inside, the atrium glowing through the glass entrance, wet pavement reflecting the lights, two or three people walking past with slight motion blur. Calm, welcoming, cinematic.
Style: photorealistic architectural photography for a premium private hospital. Gentle film-like colour grade, full-frame camera, 35mm lens, high detail. No text, no lettering, no signs, no logos, no watermarks.
Avoid: changing the building's shape, ambulances, harsh contrast.
```

---

## 3. Centres of excellence (6 photos, landscape)

These also become the large pictures at the top of each department page.

### C1 · Heart · `c1-heart.png`
```
A modern cardiac catheterisation lab in a premium London hospital. A large white C-arm imaging system curves over the patient table; a team of three in navy and sage-green scrubs, surgical caps and masks work calmly around the patient, one watching a bank of ceiling-mounted monitors that show only soft abstract glows. Clean white light balanced by a warm glow from the control-room window. Precise, calm, high-tech, reassuring. Wide shot.
Style: photorealistic editorial photography for a premium private hospital. Matte white and brushed steel, touches of muted sage green and deep navy. Full-frame camera, 24mm lens, gentle film-like colour grade, high detail. No text, no numbers, no logos, no watermarks.
Avoid: blood, visible incisions, needles in close-up, distorted hands.
```

### C2 · Brain and spine · `c2-neuro.png`
```
A bright MRI suite in a premium London hospital. A sleek white MRI scanner with a softly lit bore; a patient lies on the table under a light blanket while a radiographer in navy scrubs gently places a head coil and speaks to them kindly. Warm wood panelling on one wall and a backlit ceiling panel showing a soft sky image to calm patients. Clean, quiet, advanced but human. Wide shot from a slightly low angle.
Style: photorealistic editorial photography for a premium private hospital. Warm-white, pale oak, matte white, touches of muted sage green and deep navy. Full-frame camera, 24mm lens, gentle film-like colour grade, high detail. No text, no lettering, no logos, no watermarks.
Avoid: metal objects near the scanner, harsh blue light, distorted hands.
```

### C3 · Cancer care · `c3-cancer.png`
```
A cancer day-treatment lounge in a premium London hospital, designed like a calm hotel lounge: spacious reclining treatment chairs in sage-green upholstery beside tall windows overlooking a garden, pale oak floors, plants, soft daylight. A woman in her fifties wearing a soft headscarf reads a book in a recliner with an infusion stand beside her, while a nurse in navy checks the drip and smiles at her. Dignified, peaceful, hopeful. Medium-wide shot.
Style: photorealistic editorial photography for a premium private hospital. Soft natural light, warm-white walls, pale oak, muted sage green and deep navy. Real people with natural, unposed expressions. Full-frame camera, 35mm lens, shallow depth of field, gentle film-like colour grade, high detail. No text, no lettering, no logos, no watermarks.
Avoid: needles in close-up, sad or distressed faces, clutter, distorted hands.
```

### C4 · Bones and joints · `c4-ortho.png`
```
A modern operating theatre in a premium London hospital, with a robotic surgical system: slender white robotic arms poised over a patient under sterile drapes, a surgical team in sage-green scrubs, caps and masks, and a surgeon seated at a console in the background. Large ceiling surgical lights, clean white and steel surfaces, monitors showing only soft abstract glows. Precise, calm, cutting-edge. Wide shot.
Style: photorealistic editorial photography for a premium private hospital. Matte white and brushed steel, touches of muted sage green and deep navy. Full-frame camera, 24mm lens, gentle film-like colour grade, high detail. No text, no numbers, no logos, no brand names, no watermarks.
Avoid: blood, visible incisions, distorted hands.
```

### C5 · Mother and baby · `c5-maternity.png`
```
A private maternity suite in a premium London hospital in the morning. A new mother in a soft hospital gown sits up in a bed with white linen, holding her newborn wrapped in a white blanket and gazing down at the baby; a midwife in navy scrubs leans in to adjust the blanket, and the partner sits close beside the bed. Warm sunlight from a large window, pale oak, a sage-green armchair, flowers. Tender, joyful, peaceful. Medium shot.
Style: photorealistic editorial photography for a premium private hospital. Soft natural light, warm-white walls, pale oak, muted sage green and deep navy. Real people with natural, unposed expressions. Full-frame camera, 35mm lens, shallow depth of field, gentle film-like colour grade, high detail. No text, no lettering, no logos, no watermarks.
Avoid: medical equipment in the foreground, distorted hands or baby features.
```

### C6 · Critical care and transplant · `c6-critical.png`
```
A calm, modern intensive care unit in a premium London hospital. A patient rests in a high-tech bed surrounded by neatly arranged equipment and monitors showing only soft abstract glows, while two consultants and a nurse in light-blue and navy scrubs stand at the bedside discussing the care plan on a tablet. Large windows with daylight, glass partitions, clean white and pale oak surfaces. Serious but reassuring, expert and caring. Wide shot.
Style: photorealistic editorial photography for a premium private hospital. Matte white, brushed steel, pale oak, touches of muted sage green and deep navy. Full-frame camera, 24mm lens, gentle film-like colour grade, high detail. No text, no numbers, no logos, no watermarks.
Avoid: blood, tubes in close-up, tangled cables, distorted hands.
```

---

## 4. The opening film (required) · `v1-opening.mp4`

Two 8-second clips joined into one continuous shot, about 16 seconds.

1. In Flow, choose **Frames to Video** and set `h0-dawn.png` as the **start frame**. Use prompt A.
2. Add the best result to a **scene**, press **+**, choose **Extend**, and use prompt B. If your Flow lets you add an ingredient while extending, attach `p1-cardiac.png` so the consultant matches.
3. Export the joined scene and save it as `media/source/v1-opening.mp4`.

The film is scrubbed by the scroll, both forwards and backwards. Pick the version with the **steadiest camera and the slowest, most even movement**.

### Prompt A · the doors open
```
Cinematic, photorealistic, one continuous shot. Dawn in central London, outside a modern private hospital of pale limestone and tall floor-to-ceiling glass, wet pavement reflecting a soft pink-and-gold sunrise. The camera starts across the quiet street and moves forward in one slow, perfectly steady dolly toward the frameless glass entrance. As it approaches, the glass doors slide open smoothly on their own, revealing a bright, warm atrium with pale oak and warm-white walls. The camera glides through the open doors into the atrium without stopping. Constant slow speed, no shake, no cuts, no zoom. Almost no people: one member of staff in navy walks slowly in the far background. Soft natural light, gentle film-like colour grade, 35mm lens. No text, no signs, no logos.
```

### Prompt B · the welcome
```
Continue the same shot with no cut. The camera keeps gliding slowly forward through the bright double-height atrium: pale oak floors, warm-white walls, a living wall of plants, morning sunlight falling in long soft beams through a glass roof. It drifts past a calm pale-oak reception desk and curves gently toward a tall window, where a consultant (a man in his early fifties, Black British, close-cropped greying hair, neat grey beard, navy open-collar shirt with sleeves rolled to the elbows) greets a patient, a woman in her sixties, with a warm handshake and a kind smile. The camera eases to a gentle stop on a medium shot of the two of them by the window, the London skyline soft in the background. Steady and unhurried, no cuts, no zoom, same light and colour grade. No text, no signs, no logos.
```

---

## 5. Optional films (can come later)

### V2 · The robot at work · `v2-robot.mp4` · 16:9
Frames to Video, start frame `c4-ortho.png`.
```
Cinematic, photorealistic, one continuous shot in a modern operating theatre. The camera glides slowly and steadily sideways past white robotic surgical arms as they make tiny, precise movements over a patient under sterile drapes; the surgical team in sage-green scrubs works calmly; in the background a surgeon at the console moves the controls. Constant slow speed, no cuts, no shake, no zoom. Clean white theatre light, gentle film-like colour grade. No text, no numbers, no logos, no blood.
```

### V3 · Patient story: after heart surgery · `v3-story-heart.mp4` · vertical 9:16
```
Vertical 9:16, cinematic and photorealistic, documentary feel. A man in his late sixties walks slowly through a sunlit garden with his granddaughter, both laughing, months after his heart surgery. Morning light, softly blurred background, the camera tracks slowly alongside them at walking pace. Natural and warm; nobody looks into the camera. No text, no logos.
```

### V4 · Patient story: back on her feet · `v4-story-knee.mp4` · vertical 9:16
```
Vertical 9:16, cinematic and photorealistic, documentary feel. A woman in her late thirties stretches, then sets off on a slow, easy jog along the Thames path at sunrise, London bridges soft in the background; the camera follows gently. Confident, light and hopeful. Plain running clothes with no logos. No text.
```

---

## Checklist

| File | What | Where | Needed |
| --- | --- | --- | --- |
| `p1-cardiac.png` … `p6-critical.png` | 6 consultant portraits | `media/images/` | Yes |
| `h0-dawn.png` … `h4-dusk.png` | 5 hospital photos | `media/images/` | Yes |
| `c1-heart.png` … `c6-critical.png` | 6 centre photos | `media/images/` | Yes |
| `v1-opening.mp4` | The opening film | `media/source/` | Yes |
| `v2-robot.mp4` | Robot clip | `media/source/` | Optional |
| `v3-story-heart.mp4`, `v4-story-knee.mp4` | Patient stories | `media/source/` | Optional |
