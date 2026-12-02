// §S15 "Distinct" (replacing §S7's): the three blog themes'
// `tokens.font.heading` defaults differ from each other and from theme-blog's.
// Umwege is not built yet; its heading family is that of §S11.2.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadYaml } from '@nera-static/test-utils'
import { OTHER_HEADING_FONTS } from './contract.js'
import { ROOT } from './variants.js'

const heading = loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens.font.heading
const first = (stack) => stack.split(',')[0].trim().replace(/^'|'$/g, '')

describe('Distinct', () => {
    it('names Instrument Serif first', () => {
        expect(first(heading)).toBe('Instrument Serif')
    })

    it('differs from theme-blog\'s heading font and from Stack\'s and Umwege\'s families', () => {
        expect(heading).not.toBe(OTHER_HEADING_FONTS.blog)
        expect(first(heading)).not.toBe(first(OTHER_HEADING_FONTS.blog))
        expect(first(heading)).not.toBe(OTHER_HEADING_FONTS.stack)
        expect(first(heading)).not.toBe(OTHER_HEADING_FONTS.umwege)
    })
})
