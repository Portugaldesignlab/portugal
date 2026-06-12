# PORTUGAL UNLOCKED

**Every City. Every Story. Every Journey.**

A cinematic, AI-native tourism platform — the ultimate digital atlas and travel
database of Portugal. Not a travel blog: a living archive of destinations,
gastronomy, history, architecture, nature and hidden gems, with intelligent
trip planning built in.

## Run it

No build step, no dependencies, no external assets — every visual is generated
with CSS gradients and inline SVG. Just open the page:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

(or simply open `index.html` in a browser)

## What's inside

| Layer | Description |
|---|---|
| **Hero** | Cinematic scene engine — satellite → ocean → mountains → vineyards → villages → cities → gastronomy — with live archive counters and instant search |
| **Interactive Atlas** | Hand-projected SVG map of Portugal (lat/lng → canvas) with animated viewBox zoom: national → district → city, river lines, region legend, Madeira & Azores insets |
| **City Database** | 56 cities, towns and villages across all 7 regions — population, climate, best season, history, top places, hidden gems, local foods, nearby routes, stay notes — filterable by region and travel mood |
| **Featured: Figueira de Castelo Rodrigo** | Premium editorial feature — "Portugal's Frontier Treasure": animated almond blossom, interactive frontier-table food guide, and a draggable *Then vs Now* heritage slider |
| **Gastronomy Archive** | 44 dishes, wines and rituals with origin, history, where to try, pairings and cultural notes — filters for region, budget, season, ingredient, fine-dining and local favourites, plus a "tell me what you like" taste matcher |
| **Experience Engine** | 7 travel styles × 3/7/14/30 days → generated north-to-south personalised itineraries |
| **Discovery Modes** | Hidden Portugal, Historical, By Train, By Architecture, By Food, For Designers, Through Seasons |
| **Portugal Through Time** | Interactive timeline from the Roman era to Future Portugal |
| **Atlas Concierge** | An in-page travel concierge answering from the archive (cities, cravings, seasons, surf, wine, family…) |
| **Collections** | Bookmark cities and flavours (localStorage), journal-style drawer |
| **Extras** | EN/PT language toggle, generated Atlantic soundscape (WebAudio, no audio files), dynamic light transitions, film grain, glassmorphism |

## Files

- `index.html` — structure & sections
- `styles.css` — cinematic editorial design system
- `data.js` — the archive (cities, foods, eras, styles, modes)
- `script.js` — map engine, search, filters, itinerary generator, concierge, i18n
