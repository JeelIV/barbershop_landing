# ChairThread landing page

Sells the barbershop booking website, front-desk admin panel and staff app. Laravel 13, Filament 5, Vite, Three.js, Lenis, SQLite. The page is a scrolling 3D journey through one day in the shop ([storyboard](docs/STORYBOARD.md)): six problems, a cost calculator, then one booking from the customer's phone to the owner's report. Before and After table, pricing, questions and the demo form follow.

## Local

| | |
|---|---|
| Page | http://chairthread.test |
| Admin | http://chairthread.test/admin (login: `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`) |

```bash
npm run dev          # live reload while editing CSS or JS
npm run build        # production assets
./vendor/bin/pest    # tests
php artisan db:seed  # adds missing starter content, never overwrites edits
php artisan cache:clear   # only needed after changing the database by hand
```

## Where things are

| Change | Where |
|---|---|
| Journey headings and text, "what it costs" and "fixes" lines, Before and After rows, prices, plans, questions, contact, iPhone switch, screenshots | Admin panel (a journey stop can also be hidden there) |
| Stop layout and the product screens | `resources/views/journey/` |
| Sections under the journey | `resources/views/sections/` |
| Design | `resources/css/app.css` |
| Labels and pointing lines | `resources/js/story.js` |
| One scroll, swipe or arrow key = one point | `resources/js/steps.js` |
| What the screens do | `resources/js/screens.js` |
| Camera for each stop, 3D shop | `resources/js/world/` (`journey.js` for the camera) |
| Missed-booking calculator | `resources/views/journey/stop.blade.php`, `resources/js/forms.js` |
| Demo request form | `app/Http/Controllers/LeadController.php` |

## Going live

- Server needs PHP 8.3 or newer. Point the domain at `public/`.
- `public/build` is not in git: run `npm run build` and upload it.
- On the server, copy `.env.example` to `.env`. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://...`, SMTP mail settings, `ADMIN_EMAIL` and a new `ADMIN_PASSWORD`.
- Then: `composer install --no-dev --optimize-autoloader`, `php artisan key:generate` (first time only), `php artisan migrate --force`, `php artisan db:seed --force`, `php artisan storage:link`, `php artisan optimize`.
- After every update run `php artisan cache:clear`.
- Back up `database/database.sqlite` and `storage/app/public`.

Plan and progress: [docs/PLAN.md](docs/PLAN.md), [docs/TRACKER.md](docs/TRACKER.md).
