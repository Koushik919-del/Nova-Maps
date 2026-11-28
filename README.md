# Nova Maps

Nova Maps is a browser map app with location search, directions, traffic, EV charging, map styles, and the MrBunny AI chat widget.

## Vercel

The Vercel site uses `index.html` as its entry point. Import this repository into Vercel with the project root set to the repository root and the framework preset set to **Other**. Leave the build and install commands blank; this is a static HTML app. `StarDanceVNovaMaps.html` redirects to the root page for older links.

The Python files are the earlier Streamlit edition. Vercel's static deployment does not run them.

## Optional map services

The base map and location search use public map services. Turn-by-turn directions, live traffic, and charging-station search need their provider API keys. The HTML contains placeholders, not working credentials. Do not paste private API keys into public client-side files; use restricted keys or a server-side proxy before enabling those services.

## MrBunny AI logo

`MrBunnyAI.png` is the official logo asset used by the chat button and avatar.

## Google sign-in and saved places

Nova Maps uses the existing `mrbunnyai` Firebase project. Google sign-in is handled by Firebase Authentication. Each signed-in user can save searched places and sync map style and distance units through Firestore. Data is stored under that user's own Firebase UID.

Before those features can work on the deployed site:

1. In Firebase Console, add the exact Vercel domain under **Authentication → Settings → Authorized domains**.
2. Publish the repository's `firestore.rules` to the existing `mrbunnyai` Firestore database. These rules preserve the existing MrBunny chat and backpack permissions and add isolated Nova Maps data access.

The browser Firebase config contains a public Firebase web API key; access is protected by Firebase Authentication and Firestore rules. Never put provider secrets such as OpenRouter or TomTom keys in this HTML.
