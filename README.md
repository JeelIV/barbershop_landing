# ChairThread landing page

Sells the barbershop booking website, front-desk admin panel and staff app. Laravel 13, Filament 5, Vite, GSAP, Lenis, SQLite.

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
| Text, prices, plans, questions, contact, iPhone switch, screenshots | Admin panel |
| Section layout | `resources/views/sections/` |
| Design | `resources/css/app.css` |
| Animation and demos | `resources/js/app.js` |
| Demo request form | `app/Http/Controllers/LeadController.php` |

## Going live

- Server needs PHP 8.3 or newer. Point the domain at `public/`.
- `public/build` is not in git: run `npm run build` and upload it.
- In `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://...`, SMTP mail settings, a new `ADMIN_PASSWORD`.
- Then: `composer install --no-dev --optimize-autoloader`, `php artisan migrate --force`, `php artisan db:seed --force`, `php artisan storage:link`, `php artisan optimize`.
- After every update run `php artisan cache:clear`.
- Back up `database/database.sqlite` and `storage/app/public`.

Plan and progress: [docs/PLAN.md](docs/PLAN.md), [docs/TRACKER.md](docs/TRACKER.md).
