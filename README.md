# Nova Maps

Live app: **[Nova Maps](https://nova-mapskoushiktummepalli.vercel.app/)**

Nova Maps is a browser map app with location search, directions, traffic, EV charging, map styles, and the [MrBunnyAI](https://mrbunnyai-koushiktummepalli.vercel.app/) chat widget. Part of the suite alongside [MrBunnyAI](https://mrbunnyai-koushiktummepalli.vercel.app/) and [Nova Translate](https://nova-translate-koushiktummepalli.vercel.app/).

## Vercel

The Vercel site uses `index.html` as its entry point. The front end is plain HTML with two small Vercel API functions. Import this repository into Vercel with the project root set to the repository root and the framework preset set to **Other**; leave the build and install commands blank. `StarDanceVNovaMaps.html` and the old `mrbunny_widget.html` address redirect to the root page.

## Optional map services

Nova Maps uses DM Sans to match Nova Translate. The base map and location search use public map services. OpenStreetMap is the no-key fallback. CARTO's current raster basemaps require a basemap key; create one at [CARTO Basemaps](https://carto.com/basemaps/apikey/), restrict it to the Nova Maps domain, then add it in Vercel as `CARTO_API_KEY`. The `/api/map-config` endpoint exposes that key to the map client, so the CARTO key must be domain-restricted. Turn-by-turn directions, live traffic, and charging-station search need their provider API keys. Never put private provider keys in the HTML.

MrBunny chat goes through the existing authenticated MrBunny AI server API. Nova Maps sends the signed-in user's Firebase token to its same-origin proxy; the proxy forwards the request to MrBunny AI. The OpenRouter key stays on MrBunny's server and is never sent to Nova Maps' browser. Google sign-in is required to use the chat.

## MrBunny AI logo

`MrBunnyAI.png` is the official logo asset used by the chat button and avatar.

## Google sign-in and saved places

Nova Maps uses the existing `mrbunnyai` Firebase project. Google sign-in is handled by Firebase Authentication. Each signed-in user can save searched places and sync map style and distance units through Firestore. Data is stored under that user's own Firebase UID.

Before Google sign-in and Firestore sync can work on the deployed site:

1. In Firebase Console, add the exact Vercel domain under **Authentication → Settings → Authorized domains**.
2. Publish the repository's `firestore.rules` to the existing `mrbunnyai` Firestore database. These rules preserve the existing MrBunny chat and backpack permissions and add isolated Nova Maps data access.

The browser Firebase config contains a public Firebase web API key; access is protected by Firebase Authentication and Firestore rules. Never put provider secrets such as OpenRouter or TomTom keys in this HTML.
