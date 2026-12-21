# WORLDVIEW — Live Aircraft Tracking (Prototype)

A Cloudflare Pages project that displays live ADS-B aircraft positions on a MapLibre map.

## Deploy to Cloudflare Pages

This project is designed for Git integration because it includes a Pages Function.

1. Connect this GitHub repository to Cloudflare Pages.
2. Framework preset: **None**. Build command: leave empty. Build output directory: `.`.
3. Deploy. Cloudflare Pages will publish the static files and the `/api/aircraft` Function together.

## Local development

Install Wrangler and run:

```bash
npx wrangler pages dev .
```

## Data and limitations

- Live aircraft positions are supplied by **adsb.lol** through its public ADS-B API.
- The API is queried for aircraft within up to 250 nautical miles of the map center. Pan the map to scan another region.
- The Pages Function proxies the API and caches nearby requests briefly.
- The public no-key API has usage limits. Check current provider limits before publishing widely.
- ADS-B coverage is incomplete and some aircraft may not appear or may have missing fields.
- ADS-B data is published under ODbL 1.0. Review the provider's current license and attribution/share-alike requirements before public or commercial use.
- Map tiles are provided by CARTO; map data attribution is displayed on the map.

## Next milestones

1. Add a proper global multi-region scan strategy and provider quota controls.
2. Add aircraft detail enrichment (aircraft model, airline, route and airport data).
3. Add flight trails and 3D globe mode.
4. Add settings, saved aircraft and alerts.
