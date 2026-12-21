# Tried & True / Recs

`/recs/` loads `/assets/data/recs.json`.

Schema:

```json
{
  "affiliateTag": "justaminute06-20",
  "disclosure": "Some Amazon links support Just a Minute at no extra cost to you.",
  "categories": ["Home", "Kids", "Kitchen", "Self-care", "Books", "On the go"],
  "items": [
    {
      "title": "Product name",
      "category": "Kitchen",
      "blurb": "Why it earned a place in Tried & True.",
      "url": "https://www.amazon.com/dp/ASIN",
      "cta": "View on Amazon"
    }
  ]
}
```

- `affiliateTag` is optional; the page defaults to `justaminute06-20`.
- `disclosure` is optional; if present, it replaces the note under the intro.
- `categories` drives the filter chips. Each item `category` should match one of these.
- `items` may be empty.
- Item fields: `title`, `category`, `blurb`, `url`. `cta` is optional and defaults to “View on Amazon”.
- Amazon URLs automatically receive `tag=justaminute06-20`.

`/tried-and-true/` redirects here.
