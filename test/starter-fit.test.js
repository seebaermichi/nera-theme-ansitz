// §S15 "Starter fit", with the page contents of §S11.7 (Ansitz): the home
// shows the newest post with a picture as the hero and the next
// `blog.home_posts` posts as cards, the first as post-card--featured; the
// archive groups by year with a count; a tag page has one <h1>; a post shows
// its tags, its series with the current part marked, its facts and the
// prev/next of plugin-page-pagination; a post without a picture renders no
// empty media element.
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, inject, it } from 'vitest'
import { attr, countTags, elementByClass, page, pages, stripTags, tags } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

const builds = inject('builds')
const pub = builds.default.public
const datetimes = (html) => tags(html, 'time').map((a) => attr(a, 'datetime'))
const isDescending = (list) => list.every((value, i) => i === 0 || list[i - 1] >= value)
const sections = (html, className) => html.split(`<section class="${className}">`).slice(1).map((s) => s.split('</section>')[0])
// theme.css without comments, split at the one breakpoint; rule() joins the
// bodies of every rule whose selector list names `selector` exactly
const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
const desktopCss = css.slice(0, css.indexOf('@media (max-width: 900px)'))
const phoneCss = css.slice(css.indexOf('@media (max-width: 900px)'))
const rule = (text, selector) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, prelude]) => prelude.split(',').map((x) => x.trim()).includes(selector))
    .map(([, , body]) => body).join('\n')

describe('Starter fit: home', () => {
    it('shows the newest post with a picture as the hero: its title as the one <h1>, description, Read more, place and exposure', () => {
        const html = page(pub, 'index.html')
        const hero = elementByClass(html, 'section', 'home-hero')
        expect(hero).toMatch(new RegExp(/^\s*<div class="home-hero__image">\s*/.source
            + /<picture>[\s\S]*alt="A brown bear lying in the snow[^"]*"[^>]*loading="eager"/.source))
        expect(hero).toMatch(new RegExp(/<h1 class="home-hero__title">/.source
            + /<a href="\/posts\/bear-blizzard\.html">The bear who slept through the blizzard<\/a><\/h1>/.source))
        expect(hero).toMatch(/<p class="home-hero__lead">Sixty-one hours in a plywood hide/)
        expect(hero).toMatch(/<a class="button button--primary" href="\/posts\/bear-blizzard\.html">Read more<\/a>/)
        expect(hero).toMatch(new RegExp(/<div class="home-hero__aside"><b>Kuhmo, Finland<\/b>/.source
            + /<span>600 mm, f\/4, 1\/1000 s, ISO 800<\/span><\/div>/.source))
        expect(countTags(html, 'h1')).toBe(1)
    })

    it('shows the page body as the statement', () => {
        const statement = elementByClass(page(pub, 'index.html'), 'div', 'home-statement')
        expect(statement).toMatch(/^\s*<p><em>Ansitz<\/em> is the German word for a hunter's hide\./)
        expect(countTags(statement, 'p')).toBe(2)
    })

    for (const [lang, home, dates] of [
        ['en', 'index.html', ['2026-10-09', '2026-09-12', '2026-08-21', '2026-06-03', '2026-04-17', '2026-02-06', '2025-11-20']],
        ['de', 'de/index.html', ['2026-10-09', '2026-09-12', '2026-08-21', '2026-06-03', '2026-04-17', '2026-02-06', '2025-11-20']],
    ]) {
        it(`${lang}: lists the next seven posts after the hero's, newest first, the first featured`, () => {
            const [wall] = sections(page(pub, home), 'post-list')
            expect(datetimes(wall)).toEqual(dates)
            expect(isDescending(dates)).toBe(true)
            expect(countTags(wall, 'article')).toBe(7)
            expect(wall.match(/post-card--featured/g)).toEqual(['post-card--featured'])
            expect(wall).toMatch(new RegExp(/^\s*<h2 class="post-list__title">[^<]+<\/h2>[\s\S]*?/.source
                + /<li class="post-list__item">\s*<article class="post-card post-card--featured">/.source))
            const hrefs = tags(wall, 'a').filter((a) => /post-card__link/.test(a)).map((a) => attr(a, 'href'))
            expect(hrefs.every((href) => href.startsWith(lang === 'de' ? '/de/posts/' : '/posts/'))).toBe(true)
            expect(hrefs.some((href) => href.endsWith('/bear-blizzard.html'))).toBe(false)
        })
    }

    it('gives each card its picture, title, location and date', () => {
        const [wall] = sections(page(pub, 'index.html'), 'post-list')
        const first = wall.split('<li class="post-list__item">')[1]
        expect(first).toMatch(new RegExp(/<div class="post-card__media">\s*<picture>[\s\S]*/.source
            + /<img class="post-card__image"[^>]*alt="A Ural owl on a mossy stump/.source))
        expect(first).toMatch(new RegExp(/<h3 class="post-card__title">/.source
            + /<a class="post-card__link" href="\/posts\/owl-waited-longer\.html">/.source
            + /The owl that waited longer than I did<\/a><\/h3>/.source))
        expect(first).toMatch(new RegExp(/<p class="post-card__meta">/.source
            + /<span class="post-card__location">Bavarian Forest, Germany<\/span>/.source
            + /<time class="post-card__date" datetime="2026-10-09">October 9, 2026<\/time><\/p>/.source))
        expect(first).not.toContain('post-card__excerpt')
    })

    it('shows a card without a picture with its description and no media element', () => {
        const [wall] = sections(page(builds.allposts.public, 'index.html'), 'post-list')
        const card = wall.split('<li class="post-list__item">').find((item) => item.includes('winter-hide-checklist'))
        expect(card).not.toContain('post-card__media')
        expect(card).toMatch(/<p class="post-card__excerpt">No pictures this time/)
    })

    it('headings are t() keys: Recent posts; the more link is All posts', () => {
        const [wall] = sections(page(pub, 'index.html'), 'post-list')
        expect(wall).toContain('<h2 class="post-list__title">Recent posts</h2>')
        expect(wall).toMatch(/<a class="post-list__more" href="\/archive\.html">All posts<\/a>/)
        expect(page(pub, 'index.html')).not.toContain('Latest post')
    })

    it('shows the highlight strip: the tag as heading, six frames of the newest posts with it', () => {
        const strip = elementByClass(page(pub, 'index.html'), 'section', 'home-highlight')
        expect(strip).toMatch(/^\s*<h2>Frames<\/h2>/)
        expect(tags(strip, 'a').map((a) => attr(a, 'href'))).toEqual([
            '/posts/frame-parakeet.html',
            '/posts/frame-warbler.html',
            '/posts/frame-ladybird-leaf.html',
            '/posts/frame-bee-thistle.html',
            '/posts/horses-do-swim.html',
            '/posts/frame-ladybird-stem.html',
        ])
        expect(countTags(strip, 'picture')).toBe(6)
        expect(strip).toContain('<span>Horses do swim</span>')
        expect(strip).not.toMatch(/\/tags\//)
    })

    it('shows the featured series: label, name, Read more to part one, the first four parts as pictures', () => {
        const series = elementByClass(page(pub, 'index.html'), 'section', 'home-series')
        expect(series).toMatch(new RegExp(/<p>Series<\/p>\s*<h2>North, without colour<\/h2>\s*/.source
            + /<a class="button" href="\/posts\/kirkjufell-rain\.html">Read more<\/a>/.source))
        expect(tags(series, 'a').slice(1).map((a) => attr(a, 'href'))).toEqual([
            '/posts/kirkjufell-rain.html',
            '/posts/lake-without-wind.html',
            '/posts/water-falling.html',
            '/posts/mountain-in-cloud.html',
        ])
        expect(countTags(series, 'picture')).toBe(4)
    })

    it('keeps the frame of a highlight or series post without a picture and shows its title there', () => {
        const frames = {
            '.home-highlight li:not(:has(img)) a span': '3 / 2',
            '.home-series li:first-child:not(:has(img)) a span': '16 / 10',
            '.home-series li:nth-child(n + 2):not(:has(img)) a span': '1',
        }
        for (const [selector, ratio] of Object.entries(frames)) {
            const body = rule(desktopCss, selector)
            expect(body, selector).toMatch(new RegExp(`aspect-ratio: ${ratio.replace(/[/+]/g, '\\$&')};`))
        }
        // the title is unhidden, on the surface, in the text colour
        for (const selector of ['.home-highlight li:not(:has(img)) a span', '.home-series li:not(:has(img)) a span']) {
            const body = rule(desktopCss, selector)
            expect(body, selector).toMatch(/position: static;/)
            expect(body, selector).toMatch(/clip-path: none;/)
            expect(body, selector).toMatch(/white-space: normal;/)
            expect(body, selector).toMatch(/width: auto;/)
            expect(body, selector).toMatch(/height: auto;/)
            expect(body, selector).toMatch(/background: var\(--ansitz-surface\);/)
            expect(body, selector).toMatch(/color: var\(--ansitz-text\);/)
        }
        // frames with a picture keep the title hidden behind it
        expect(rule(desktopCss, '.home-highlight a span')).toMatch(/clip-path: inset\(50%\);/)
        expect(rule(desktopCss, '.home-series li a span')).toMatch(/clip-path: inset\(50%\);/)
    })

    it('shows the about block: initials, label, name, bio, Read more to author.href', () => {
        const about = elementByClass(page(pub, 'index.html'), 'section', 'home-about')
        expect(about).toMatch(/<span class="home-about__mark" aria-hidden="true">IO<\/span>/)
        expect(about).toMatch(/<p>About the author<\/p>\s*<h2>Ines Okafor<\/h2>\s*<p>I photograph animals/)
        expect(about).toMatch(/<a class="button" href="\/about\.html">Read more<\/a>/)
        expect(elementByClass(page(pub, 'de/index.html'), 'section', 'home-about')).toMatch(/href="\/de\/ueber-mich\.html">Weiterlesen</)
    })

    it('renders no tag cloud on the home (§S11.7: Ansitz has none there)', () => {
        expect(page(pub, 'index.html')).not.toContain('tag-cloud')
    })

    it('leaves out the strip, series and about blocks without their keys, and honours home_posts', () => {
        const html = page(builds.overrides.public, 'index.html')
        expect(html).not.toContain('home-highlight')
        expect(html).not.toContain('home-series')
        expect(html).not.toContain('home-about')
        expect(datetimes(html)).toEqual(['2026-10-09', '2026-09-12'])
    })

    it('without plugins keeps the hero and the strip readable: the frames still carry their titles', () => {
        const html = page(builds.noplugins.public, 'index.html')
        expect(elementByClass(html, 'div', 'home-hero__image').trim()).toBe('')
        expect(stripTags(elementByClass(html, 'section', 'home-highlight'))).toContain('Horses do swim')
    })
})

describe('Starter fit: post', () => {
    const html = page(pub, 'posts/bear-blizzard.html')

    it('shows the author line with published and updated, the title, and location and image_note on the right', () => {
        const header = elementByClass(html, 'header', 'post__header')
        expect(header).toMatch(new RegExp(/<span class="post-author__mark" aria-hidden="true">IO<\/span>/.source
            + /<span class="post__author post-author__name">Ines Okafor<\/span>/.source))
        expect(header).toMatch(/Published <time class="post__date" datetime="2026-11-14">November 14, 2026<\/time>/)
        expect(header).toMatch(/Updated <time class="post__updated" datetime="2026-11-16">November 16, 2026<\/time>/)
        expect(header).toMatch(/<h1 class="post__title">The bear who slept through the blizzard<\/h1>/)
        expect(header).toMatch(new RegExp(/<p class="post__location">Kuhmo, Finland<\/p>\s*/.source
            + /<p class="post__image-note">600 mm, f\/4, 1\/1000 s, ISO 800<\/p>/.source))
        expect(header).not.toContain('post__series')
    })

    it('renders the picture through post-media, eagerly, right after the header', () => {
        expect(html).toMatch(new RegExp(/<\/header>\s*<div class="post__media">\s*<picture>[\s\S]*?/.source
            + /<img class="post__image" [^>]*alt="A brown bear lying in the snow[^"]*"[^>]*loading="eager"/.source))
    })

    it('renders no media element for a post without a picture', () => {
        const plain = page(pub, 'posts/winter-hide-checklist.html')
        expect(plain).not.toContain('post__media')
        expect(plain).not.toMatch(/<picture|<img/)
        const pictured = pages(pub).filter(({ file }) => /posts\//.test(file) && !/winter-hide-checklist/.test(file))
        for (const { file, html: built } of pictured) {
            expect(built, file).toContain('<div class="post__media">')
        }
    })

    it('shows its facts as a row of figures after the text', () => {
        const facts = elementByClass(html, 'dl', 'post-facts')
        expect(tags(facts, 'dt').length).toBe(4)
        expect(stripTags(facts)).toBe('Time in the hide 61 h Coldest hour −19 °C Frames taken 2,300 Frames kept 4')
        expect(html.indexOf('class="post-facts"')).toBeGreaterThan(html.indexOf('class="post__body"'))
    })

    it('lays out the body figure and the paired pictures of plugin-images', () => {
        const body = elementByClass(html, 'div', 'post__body')
        expect(body).toMatch(new RegExp(/<figure class="nera-image">[\s\S]*/.source
            + /<figcaption class="nera-image__caption">The view on the second morning\./.source))
        expect(body).toMatch(/<p>\s*<picture>[\s\S]*?<\/picture>\s*<picture>[\s\S]*?<\/picture>\s*<\/p>/)
        expect(body).toMatch(/<blockquote>\s*<p>He put his head on his paws/)
    })

    it('shows its tags through the post-tags seam', () => {
        const postTags = elementByClass(html, 'div', 'post__tags')
        expect(postTags).toMatch(/<section class="tag-links">/)
        expect(tags(postTags, 'a').map((a) => attr(a, 'href'))).toEqual(['/tags/bears.html', '/tags/finland.html', '/tags/winter.html', '/tags/hides.html'])
    })

    it('shows the series line and lists the parts of its series, the current one marked', () => {
        const part = page(pub, 'posts/lake-without-wind.html')
        expect(elementByClass(part, 'header', 'post__header')).toContain('<p class="post__series">Series: North, without colour · Part 2</p>')
        const series = elementByClass(part, 'nav', 'post-series')
        expect(part).toMatch(/<nav class="post-series" aria-label="Series">/)
        expect(series).toContain('<h2 class="post-series__title">North, without colour</h2>')
        const items = series.split('<li ').slice(1)
        expect(items.length).toBe(4)
        expect(items[0]).toMatch(/^class="post-series__item"><span>01<\/span><a href="\/posts\/kirkjufell-rain\.html">/)
        expect(items[1]).toMatch(new RegExp(/^class="post-series__item post-series__item--current"><span>02/.source
            + /<\/span><a href="\/posts\/lake-without-wind\.html" aria-current="page">/.source))
        expect(page(pub, 'de/posts/lake-without-wind.html')).toContain('<p class="post__series">Serie: North, without colour · Teil 2</p>')
    })

    it('renders no series block or line and no facts for a post without them', () => {
        const plain = page(pub, 'posts/owl-waited-longer.html')
        expect(plain).not.toContain('post__series')
        expect(plain).not.toContain('post-series')
        expect(plain).not.toContain('post-facts')
    })

    it('shows previous / next from plugin-page-pagination, with the older post first', () => {
        const pagination = elementByClass(page(pub, 'posts/owl-waited-longer.html'), 'div', 'post__pagination')
        expect(pagination).toMatch(/<nav class="page-pagination" aria-label="Pagination">/)
        expect(pagination).toMatch(new RegExp(/page-pagination__link--previous" /.source
            + /href="\/posts\/small-birds-bad-light\.html">Small birds, bad light</.source))
        expect(pagination).toMatch(new RegExp(/page-pagination__link--next" /.source
            + /href="\/posts\/bear-blizzard\.html">The bear who slept through the blizzard</.source))
    })

    it('links the feed through the feed-link seam', () => {
        expect(html).toMatch(/<link rel="alternate" type="application\/atom\+xml" href="\/feed\.xml"/)
        expect(page(pub, 'de/index.html')).toMatch(/<link rel="alternate" type="application\/atom\+xml" href="\/de\/feed\.xml"/)
    })
})

describe('Starter fit: archive, tag page, default page', () => {
    for (const [lang, archive, counts, word] of [['en', 'archive.html', [7, 11, 1], 'posts'], ['de', 'de/archiv.html', [7, 11, 1], 'Geschichten']]) {
        it(`${lang}: the archive groups the posts by year, newest first, with <n> ${word}`, () => {
            const html = page(pub, archive)
            const years = sections(html, 'post-archive__year')
            expect(years.map((s) => Number(/<h2>(\d{4})/.exec(s)[1]))).toEqual([2026, 2025, 2024])
            years.forEach((section, i) => {
                const dates = datetimes(section)
                expect(dates.length).toBe(counts[i])
                for (const date of dates) expect(date.startsWith(String([2026, 2025, 2024][i]))).toBe(true)
                expect(section).toMatch(new RegExp(`<span class="post-archive__count">${counts[i]} ${word}</span>`))
            })
            expect(isDescending(datetimes(html))).toBe(true)
            expect(html).toMatch(/<section class="tag-cloud">/)
        })
    }

    it('shows each archive row with its picture, title, location and day and month', () => {
        const [year] = sections(page(pub, 'archive.html'), 'post-archive__year')
        const row = year.split('<li class="post-archive__item">')[2]
        expect(row).toMatch(/^\s*<div>\s*<picture>[\s\S]*alt="A Ural owl on a mossy stump/)
        expect(row).toMatch(new RegExp(/<p>/.source
            + /<a href="\/posts\/owl-waited-longer\.html">The owl that waited longer than I did<\/a>/.source
            + /<span>Bavarian Forest, Germany<\/span><\/p>/.source))
        expect(row).toMatch(/<time datetime="2026-10-09">Oct 9<\/time>/)
        // a post without a picture gets no empty media element
        const plain = page(pub, 'archive.html').split('<li class="post-archive__item">').find((item) => item.includes('winter-hide-checklist'))
        expect(plain).toMatch(/^\s*<p><a href/)
    })

    it('gives an archive row without a picture no empty picture column, at either width', () => {
        const plain = '.post-archive__item:not(:has(> div))'
        const desktop = rule(desktopCss, plain)
        expect(desktop).toMatch(/grid-template-columns: minmax\(0, 1fr\) auto;/)
        expect(desktop).toMatch(/grid-template-areas: 'title date';/)
        const phone = rule(phoneCss, plain)
        expect(phone).toMatch(/grid-template-columns: minmax\(0, 1fr\);/)
        expect(phone).toMatch(/grid-template-areas: 'title';/)
        // the rows with a picture keep their media column
        expect(rule(desktopCss, '.post-archive__item')).toMatch(/grid-template-areas: 'media title date';/)
        expect(rule(phoneCss, '.post-archive__item')).toMatch(/grid-template-areas: 'media title';/)
    })

    it('renders every generated tag page with exactly one <h1>, through pages/tag.pug', () => {
        const tagPages = pages(pub).filter(({ file }) => /^(de\/)?tags\//.test(file))
        expect(tagPages.length).toBeGreaterThanOrEqual(30)
        for (const { file, html } of tagPages) {
            expect(countTags(html, 'h1'), file).toBe(1)
            expect(html, file).toMatch(/<section class="tag-page">\s*<section class="tag-overview">/)
        }
        const birds = page(pub, 'tags/birds.html')
        expect(birds).toMatch(/<h1 class="tag-overview__title">Birds<\/h1>/)
        expect(countTags(birds, 'article')).toBe(7)
        expect(birds).toMatch(/<time class="tag-overview__item-date" datetime="2026-10-09">October 9, 2026<\/time>/)
        expect(page(pub, 'de/tags/frames.html')).toMatch(/<html lang="de">/)
    })

    it('renders a default page as header and body, nothing beside them', () => {
        const html = page(pub, 'about.html')
        const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(html)[1]
        expect(main).toMatch(new RegExp(/^\s*<header class="page__header">\s*<h1 class="page__title">About/.source
            + /<\/h1>\s*<p class="page__lead">Who is behind the camera/.source))
        expect(main.replace(/<header class="page__header">[\s\S]*?<\/header>/, '')).toMatch(new RegExp(/^\s*/.source
            + /<div class="page__body">[\s\S]*<\/div>\s*$/.source))
        expect(main).toMatch(/<figure class="nera-image">/)
        expect(main).not.toMatch(/<aside/)
    })
})

describe('Starter fit: the phone hero (§S13, addendum of 2026-11-23)', () => {
    it('below 900px: the home hero is 740px, the post hero 700px high', () => {
        expect(rule(phoneCss, '.home-hero')).toMatch(/min-height: 740px/)
        expect(rule(phoneCss, '.post__media')).toMatch(/min-height: 700px/)
    })

    it('the picture fills the top 58 % at 74% 50% and fades to the background at 58 %', () => {
        expect(rule(phoneCss, '.home-hero__image')).toMatch(/height: 58%/)
        expect(rule(phoneCss, '.post__media > picture')).toMatch(/height: 58%/)
        expect(rule(phoneCss, '.post__media > img')).toMatch(/height: 58%/)
        // not on the img inside the picture as well: that would be 58 % of 58 %
        expect(rule(phoneCss, '.post__media img')).not.toMatch(/height/)
        expect(rule(phoneCss, '.post__media picture')).not.toMatch(/height/)
        expect(rule(phoneCss, '.home-hero__image img')).toMatch(/object-position: 74% 50%/)
        expect(rule(phoneCss, '.post__media img')).toMatch(/object-position: 74% 50%/)
        expect(rule(phoneCss, '.home-hero::after')).toMatch(/rgb\(var\(--ansitz-shade\)\) 58%/)
        expect(rule(phoneCss, '.post__media::after')).toMatch(/rgb\(var\(--ansitz-shade\)\) 58%/)
    })
})

describe('Starter fit: external links open in a new tab', () => {
    it('opens external links in a new tab (plugin-link-attributes, social links), internal ones not', () => {
        const html = page(pub, 'about.html')
        const body = elementByClass(html, 'div', 'page__body')
        const external = tags(body, 'a').filter((a) => /^https?:/.test(attr(a, 'href')))
        expect(external.length).toBeGreaterThan(0)
        for (const a of external) {
            expect(attr(a, 'target')).toBe('_blank')
            expect(attr(a, 'rel')).toBe('noopener noreferrer')
        }
        for (const a of tags(html, 'a').filter((a) => /^\//.test(attr(a, 'href')))) expect(attr(a, 'target')).toBeUndefined()
        const footer = elementByClass(html, 'footer', 'site-footer')
        const social = tags(footer, 'a').filter((a) => /social-media-links__link/.test(a))
        expect(social.length).toBe(2)
        for (const a of social) expect(attr(a, 'target')).toBe('_blank')
        // and nothing opens a new tab without the plugins
        for (const { file, html: built } of pages(builds.noplugins.public)) expect(built, file).not.toContain('target="_blank"')
    })

    it('marks every link that opens a new tab with an arrow, in CSS only', () => {
        const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8')
        expect(css).toMatch(/a\[target='_blank'\]::after\s*\{[^}]*content: '\\00a0\\2197'/)
    })

    it('says it in words in content links only (new_tab_hint), in the page\'s language', () => {
        for (const [file, hint] of [['about.html', '(opens in new tab)'], ['de/ueber-mich.html', '(öffnet in neuem Tab)']]) {
            const external = [...page(builds.default.public, file).matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)]
                .filter(([, attrs]) => /^https?:/.test(attr(attrs, 'href')))
            const isSocial = ([, attrs]) => /social-media-links__link/.test(attrs)
            const content = external.filter((link) => !isSocial(link))
            const social = external.filter(isSocial)
            expect(content.length, file).toBeGreaterThan(0)
            for (const [, , inner] of content) {
                expect(inner.match(/<span class="nera-new-tab-hint"/g), file).toHaveLength(1)
                expect(stripTags(inner).endsWith(` ${hint}`), file).toBe(true)
            }
            expect(social.length, file).toBeGreaterThan(0)
            for (const [, , inner] of social) expect(inner, file).not.toContain('nera-new-tab-hint')
        }
    })

    it('keeps the arrow out of the name of a link with the hint, and of no other link', () => {
        const rules = [...fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')
            .matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, prelude, body]) => [prelude.trim(), body])
        const every = rules.findIndex(([selector]) => selector === 'a[target=\'_blank\']::after')
        const hinted = rules.findIndex(([selector]) => selector === 'a:has(> .nera-new-tab-hint)::after')
        // same specificity, so the later rule wins
        expect(hinted).toBeGreaterThan(every)
        expect(rules[hinted][1]).toContain('content: \'\\00a0\\2197\' / \'\';')
        // the empty alternative text appears nowhere else on the arrow
        expect(rules.filter(([, body]) => /\\2197' \//.test(body))).toHaveLength(1)
        expect(rules[every][1]).toContain('content: \'\\00a0\\2197\';')
    })
})
