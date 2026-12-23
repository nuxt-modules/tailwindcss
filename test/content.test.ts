import { describe, test, expect } from 'vitest'
import { $fetch } from '@nuxt/test-utils'
import { r, setupNuxtTailwind } from './utils'

describe('tailwindcss module strict content scanning', async () => {
  await setupNuxtTailwind({
    quiet: true,
    cssPath: r('tailwind.css'),
    experimental: { strictScanContentPaths: true },
  })

  const getStyles = async () => {
    const html = await $fetch<string>('/')
    const inlineStyles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1])
    const linkedStyles = await Promise.all(
      [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map(m => $fetch<string>(m[1]!)),
    )
    return [...inlineStyles, ...linkedStyles].join('\n')
  }

  test.each([
    ['pages/index.vue', '.bg-gray-50'],
    ['pages/[request-id]/index.vue', '.tracking-\\[0\\.1034em\\]'],
    ['pages/blog/[[slug]].vue', '.tracking-\\[0\\.0002em\\]'],
    ['pages/docs/[...slug].vue', '.tracking-\\[0\\.0964em\\]'],
  ])('scans %s', async (_file, selector) => {
    expect(await getStyles()).toContain(selector)
  })
})
