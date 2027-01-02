# What WeChat keeps and what it removes

WeChat cleans an article's HTML without saying so. These rules come from the original project's tests: drafts sent,
read back and compared tag by tag (October and November 2026). On 1 January 2027 articles made with this template were
sent to a real account's drafts and came back whole, and the page grew step by step to its full height in WeChat's
preview page; what they used is marked ✓. Playback inside the phone app was not tested, and WeChat can change its rules:
the draft on a phone has the last word. The kit keeps to them; read this before you write raw SVG.

## Kept

| What | Notes |
| --- | --- |
| `svg`, `g`, `path`, `rect`, `circle`, `line`, `text`, `tspan` | with presentation attributes and an inline `style`; `fill` and `font-family` on a `g` hold for what is in it ✓ |
| `<animate>` | on `opacity`, `stroke-dashoffset`, `width`, `height`, `d` ✓, and `x`, `y`, `fill` |
| `<animateTransform>` | `translate`, `scale` ✓, and `rotate` |
| `<animateMotion>` | with `path`, `keyPoints`, `keyTimes`, `keySplines` ✓ |
| `<set>` | ✓ |
| `begin` as seconds, `click`, `click+0.5s`, a list (`click;6s`), and `touchstart` | `click` ✓; an element reacts only to a touch on itself or on what is inside it |
| `values`, `keyTimes`, `calcMode`, `keySplines`, `repeatCount`, `fill="freeze"` | names come back in lower case, which browsers put right, and `'` as `&#39;`: no loss ✓ |
| static `transform`, `matrix(…)` included | |
| `<image href>` | ✓ only with the picture on WeChat's own server, which sending takes care of |

## Removed or refused, and the way round

| Not this | Do this |
| --- | --- |
| `id`, and all that points at one (`begin="a.end"`, `url(#…)`, `href="#…"`) | every time is written in seconds; the kit works them out |
| tap one thing to move another | lay a cover over the answer and let the cover react: `tap()` |
| `fill-opacity` animated | animate `opacity`; typed text is one `<text>` a character |
| `xlink:href` | `href` |
| gradients | two or three flat shapes of neighbouring tones |
| filters (blur, glow, shadow) | a wide pale stroke under the line, a flat darker shape as shadow, or a picture |
| `mask`, `clipPath`, `pattern`, `use`, `foreignObject` | cover with a shape in the ground's colour; repeat the shape from code |
| `<style>`, `class`, scripts, `onclick` | attributes on the element |
| web fonts | the system stack; draw a word as a path only when it is a logo the person gave |
| pictures by outside address or as `data:` | a PNG or JPEG file in the page's folder, at most 1 MB each |
| sound | none: an audio element gets the whole article refused |

## Limits

- The article's HTML stays under 1 MB, pictures not counted, and its visible text under 50,000 characters. Six to eight
  drawn screens take 50 to 300 KB.
- The clock starts when the reader opens the article. Nothing can wait for scrolling and nothing can scroll:
  the page only grows, so each screen's seconds have to match the time it takes to read it.
- A reader's phone has its own fonts. Chinese characters are as wide everywhere, Latin letters are not: leave 5% beside
  a Latin word, and never build a word from single letters.
