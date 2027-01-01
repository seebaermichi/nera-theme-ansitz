# Changelog

All notable changes to `@nera-static/theme-ansitz` are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and the theme follows [semantic versioning](https://semver.org/) over its contract (see the README).

## [2.1.0] - 2027-01-01

### Changed

-   The peer range of the optional `@nera-static/plugin-images` is `^1.1.1` (was `^1.0.3`), the first version without `cheerio`, whose current release depends on a vulnerable `domutils`. It requires Node.js 22.12 or later, like the theme. No change to views, styles, classes or `config/theme.yaml`.

## [2.0.1] - 2026-12-27

### Fixed

-   Screen readers no longer read out the arrow (`↗`) of a link that already says in words that it opens a new tab, that is, a link with the hidden `new_tab_hint` of `@nera-static/plugin-link-attributes` 3.2.0 or later. The arrow stays visible. Links without the hint, such as the footer's social media links, keep the arrow in their accessible name as before.

## [2.0.0] - 2026-12-02

The theme on the conventions every Nera theme shares, and on the current majors of the plugins it styles. Its look, markup, public classes, tokens and `config/theme.yaml` keys are unchanged.

### Changed

-   **BREAKING**: the object that holds the theme's internal helpers is `neraTheme` (was `themeAnsitz`), the name every Nera theme uses. It is not part of the contract, but a layout or partial your site copied from the theme and that calls `themeAnsitz.…` fails the build until it says `neraTheme.…` (see Migration).
-   **BREAKING**: the stylesheet's own custom properties carry the theme's prefix `--ansitz-`: `--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--accent-text`, `--border`, `--focus`, `--font-body`, `--font-heading`, `--font-mono`, `--base`, `--measure`, `--width`, `--radius`, `--space`, `--soft`, `--prose`, `--quiet`, `--sheet`, `--film`, `--sprocket`, `--shade` and `--gutter` are now `--ansitz-bg`, `--ansitz-surface`, … `--ansitz-gutter`. They are internal, but a site's `custom.css` that read or set one of them (for example `color: var(--accent)`) no longer reaches the theme's value until it uses the new name (see Migration). They can no longer collide with a site's own properties of the same name. The public `--theme-*` tokens are unchanged.
-   **BREAKING**: the optional peers are `@nera-static/plugin-search` `^3.0.0` (was `^2.3.1`) and `@nera-static/plugin-social-media-links` `^3.0.0` (was `^2.3.0`). Their markup and classes are the same as before, so the theme styles them unchanged; a site still on an older major of one of them gets a peer conflict from npm until it updates that plugin.
-   `pageLang(page)` trims the page's and the site's `lang` and falls back to `en`, and `<html lang>` is now `pageLang({ meta })`: the page's trimmed `lang`, else the site's, else `en`, as before for every site that sets a `lang`. A page in a site without any `lang` used to get `undefined` from `pageLang`; it now counts as English, and such a site sees it: the home's hero, wall, highlight strip and series, the archive and the language switch count its pages as English; dates are formatted in English instead of the build machine's locale (`19. November 2026` becomes `November 19, 2026`, the archive's `19. Nov.` becomes `Nov 19`); the brand link points to the English home page (`/index.html`) instead of `/`; and the footer's legal links and the home's "Read more" link to the author now render where `footer_links` or `author.href` give a `{ en: … }` map (a plain path rendered before too).
-   The README's "Search" section follows plugin-search 3.0.0: `npx nera-search` publishes the template only, the `scripts-extra.pug` override loads `/_nera/search.js`, where every build puts the plugin's script, and the page type passes the translated "no results" text as `data-search-empty`. The README's sections follow the outline every Nera theme uses ("Search" after "External links in a new tab").
-   `CHANGELOG.md` is in the package.
-   Internal: `npm run lint` runs `nera-stan`, the tests use the theme suites of `@nera-static/test-utils`, and `npm test` runs the suite once (`npm run test:watch` watches). Two rules of the narrow-screen block that repeated `.home-series h2` are merged, with the same declarations. No published file names an internal spec section any more.

### Added

-   `theme.css` styles `search__empty`, the "no results" message `@nera-static/plugin-search`'s client shows when a query matches nothing: muted text (`color.muted` on `color.bg`, 7.8:1) under the input. It sets no `display`, so the client's `hidden` attribute stays in charge, and takes no space while it is empty. Its text is the page's `data-search-empty`, `No results` when the attribute is missing.

### Migration from v1.x

1.  Search your site's `theme/views/` for the old name and rename it:

    ```bash
    grep -rn 'themeAnsitz' theme/views
    ```

    ```pug
    //- before
    each href in themeAnsitz.extraCss()
    //- after
    each href in neraTheme.extraCss()
    ```

    A site that only fills the seams and never copied a theme file has nothing to change.

2.  Search your own CSS for the theme's old property names and add the prefix:

    ```bash
    grep -rnE -- '--(bg|surface|text|muted|accent|accent-text|border|focus|font-body|font-heading|font-mono|base|measure|width|radius|space|soft|prose|quiet|sheet|film|sprocket|shade|gutter)([^a-z0-9-]|$)' theme/assets
    ```

    It finds both a property your CSS reads and one it sets:

    ```css
    /* before */
    :root { --accent: #006400; }
    .note { border-color: var(--accent); }
    /* after */
    :root { --ansitz-accent: #006400; }
    .note { border-color: var(--ansitz-accent); }
    ```

    Better still, read the public token (`var(--theme-color-accent)`), which no theme renames. To change a colour, font or size, set its token in `config/theme.yaml` as before.

3.  Update the plugins the theme styles, if your site uses them, to the majors it now names, and follow each plugin's own migration:

    ```bash
    npm install @nera-static/plugin-search@^3.0.0 @nera-static/plugin-social-media-links@^3.0.0
    ```

    With plugin-search 3, delete `theme/assets/js/search.js` and load `/_nera/search.js` in your `scripts-extra.pug` instead of `/js/search.js` (the README's "Search" section shows the override). To translate the "no results" message, add `data-search-empty=t('No results')` to the input of your search page type and `No results` to your translations.

## [1.1.0] - 2026-11-25

### Added

-   `@nera-static/plugin-search` `^2.3.1` as an optional peer, styled when present: the input on the surface colour with an underline and the visible focus outline, the matches as rows like the archive's (serif title, muted snippet, the matched term in the accent colour), an empty results list that takes no space. Classes `search`, `search__input`, `search__results`, `search__item`, `search__link`, `search__description`, `search__highlight`, every rule scoped under `.search`. The theme adds no seam, key or script: the README's new "Search" section shows the site's page type, the `scripts-extra.pug` override that loads `search.js` on the search page only, `config/search.yaml`, `config/plugin-order.yaml` (plugin-search last, so the tag pages are in the index) and the menu item.

## [1.0.2] - 2026-11-25

### Fixed

-   An archive row of a post without a picture no longer keeps an empty picture column: its title starts at the row's edge with the date on the right, and below 900 px it takes the whole row. CSS only (`.post-archive__item:not(:has(> div))`); rows with a picture are unchanged.
-   A post without a picture in the home's highlight strip or featured series no longer collapses to an invisible, zero-height link: its frame keeps its shape (highlight 3:2, the series' first part 16:10, the small parts 1:1) on the surface colour and shows the post's title. CSS only (`li:not(:has(img))`); frames with a picture are unchanged.

## [1.0.1] - 2026-11-24

### Changed

-   README: how to steer where a picture is cut — the frames the theme fills (hero about 1.85:1, cards 3:2, 4:5 and 1:1) and a crop of the original with plugin-images' `ratio` and `focus` on the frontmatter `image`, chosen so the hero and the post's card both keep the subject.

## [1.0.0] - 2026-11-24

### Added

-   The "Ansitz" blog theme for photographers, a dark gallery where the pictures lead: `views/`, `assets/css/theme.css`, `config/theme.yaml` and self-hosted webfonts, presentation only — no JavaScript, no third-party request.
-   Page types `pages/home.pug` (the newest post with a picture as the hero, the page body as the statement, the next posts as a wall of cards in alternating formats, the highlight strip as a contact sheet, the featured series, the about block), `pages/post.pug` (header on the post's picture with location and exposure data, author line, facts as a row of figures after the text, tags, series list, prev/next), `pages/archive.pug` (posts by year with a count, rows with picture, title and location), `pages/tag.pug` and `pages/default.pug` — the same page types as `@nera-static/theme-stack` and `@nera-static/theme-blog`.
-   The shell `layouts/layout.pug` with the blocks `head`, `header`, `main`, `footer` and `scripts`, and the partials `head.pug`, `tokens.pug`, `helpers.pug`, `header.pug`, `lang-switch.pug`, `footer.pug`, `scripts.pug`, `page-header.pug`, `post-card.pug`, `home-highlight.pug`, `home-series.pug` and `home-about.pug`.
-   The seams `head-extra.pug`, `feed-link.pug`, `nav-main.pug`, `footer-extra.pug`, `scripts-extra.pug`, `hero-media.pug`, `post-media.pug`, `card-media.pug`, `post-tags.pug`, `post-pagination.pug`, `tag-overview.pug` and `tag-cloud.pug`.
-   Tokens: the sixteen of the Nera themes. Keys `blog.home_posts`, `blog.featured_series`, `blog.highlight_tag`, `author.name`, `author.bio`, `author.href`. Frontmatter `image`, `image_alt`, `location`, `image_note`, `tags`, `series`, `series_part`, `facts`.
-   `t()` keys: `Skip to content`, `Main navigation`, `Language`, `Legal`, `Recent posts`, `All posts`, `Published`, `Updated`, `Series`, `Part`, `About the author`, `Read more`, `posts`.
-   Fonts: Instrument Serif (upright and italic), Instrument Sans (variable) and JetBrains Mono (variable), Latin and Latin Extended, from the `@fontsource` and `@fontsource-variable` packages 5.3.0, under the SIL Open Font License 1.1, in `assets/fonts/ansitz/` with their licence texts.
-   Links that open a new tab are marked with an arrow (`↗`, in CSS on `a[target="_blank"]`), so the change of context is visible (WCAG 3.2.5). The theme sets no `target` itself: a site opens external links in a new tab with `@nera-static/plugin-link-attributes` (links in page content) and `open_in_new_tab: true` in plugin-social-media-links (footer). Such a site turns off `nera check`'s opt-in rule `a11y-target-blank`, which reports every `target="_blank"`; the README shows the setup.
-   Optional peers, styled when present: `@nera-static/plugin-images` `^1.0.3`, `plugin-navigation` `^3.1.0`, `plugin-page-pagination` `^2.4.0`, `plugin-social-media-links` `^2.3.0`, `plugin-tags` `^3.4.1`.
