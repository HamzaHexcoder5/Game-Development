# Game-Development

Design, asset, and application workspace for **NOIRVALE** — a premium Arabic gaming platform and its flagship Jackaroo card game.

## Repository Structure

| Path | Description |
| --- | --- |
| `jackaroo-home/` | Expo / React Native application (iOS, Android, Web) with the Jackaroo game engine and UI |
| `assets/` | Cover art and shared branding assets |
| `vibe_images/` | Generated concept art, game art, avatars, and store artwork |
| `vectorizer/`, `vectorizer_Hero/` | Vectorized SVG icons and hero graphics |
| `jackaroo_home_ui_kit/` | Home screen UI asset kit (images, SVG, theme tokens, HTML preview) |
| `jackaroo_ipad_tablet_ui_kit/` | iPad / tablet UI kit with responsive backgrounds |
| `jackaroo_mobile_iphone_ui_kit/` | iPhone / mobile UI kit with responsive backgrounds |
| `jackaroo_royal_3d_assets_pack/` | Royal 3D asset pack (table, marbles, cards, avatars) |
| `noirvale_ipad_tablet_ui_kit/` | NOIRVALE iPad / tablet UI kit |
| `noirvale_ipad_tablet-background_ui_kit/` | NOIRVALE tablet background kit |
| `noirvale_ipad_tablet_responsive_kit/` | NOIRVALE responsive tablet background kit |
| `noirvale_mobile_iphone_ui_kit/` | NOIRVALE iPhone / mobile UI kit |
| `noirvale_mobile_iphone-background_ui_kit/` | NOIRVALE mobile background kit |
| `pdf_shots/` | Screenshot sources and PDF generation script for the client preview |
| `*.pdf`, `*.docx` | Project proposal and client preview documents |

## Running the App

```bash
cd jackaroo-home
npm install
npm start        # Expo dev server
npm run web      # Run on web
npm run lint     # Lint
npm run test:engine  # Jackaroo engine tests
```

## License

See `jackaroo-home/LICENSE`.
