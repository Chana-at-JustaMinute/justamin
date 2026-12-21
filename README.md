# Just a Minute

Static GitHub Pages site for [justamin.com](https://justamin.com).

## Core pages

- `/` homepage
- `/recs/` Tried & True storefront (`/tried-and-true/` redirects here)
- `/musings/` Motherhood Musings mount
- `/sponsor/` Sponsor / media kit mount (`/advertise/` redirects here)
- `/archive/`, `/contact/`, `/subscribe/`
- `/chanuka/` 100 Chanuka games and 16 printables
- `/crossword/` Family Chanuka Crossword Maker

## Editing recs

Update `assets/data/recs.json`. Amazon URLs automatically get `tag=justaminute06-20`.

## Verify

```bash
python3 scripts/verify_site.py
```
