// §S15 "Contrast": the eight default pairs of §S2.7 (Ansitz adds no colour token)
// of §S13, computed from config/theme.yaml, each reach 4.5:1 (WCAG 2.2
// relative luminance) and match the ratios §S13 records.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrast, loadYaml } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

const { color } = loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens

// [fg, bg, ratio recorded in §S13]
const PAIRS = [
    ['text', 'bg', 16.4],
    ['text', 'surface', 15.0],
    ['muted', 'bg', 7.8],
    ['muted', 'surface', 7.1],
    ['accent', 'bg', 9.8],
    ['accent', 'surface', 9.0],
    ['accent_text', 'accent', 9.8],
    ['focus', 'bg', 9.8],
]

describe('Contrast', () => {
    for (const [fg, bg, recorded] of PAIRS) {
        it(`${fg} on ${bg} reaches 4.5:1 (§S13: ${recorded})`, () => {
            const ratio = contrast(color[fg], color[bg])
            expect(ratio).toBeGreaterThanOrEqual(4.5)
            expect(Math.abs(ratio - recorded)).toBeLessThan(0.15)
        })
    }
})
