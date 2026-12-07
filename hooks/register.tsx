import { atom, read, update } from 'claude-code'
import type { Register, SessionContextUsage } from 'claude-code'

import type { Usage } from '../types'

const usage = atom({ plugin: 'context-bar', key: 'usage' } as const, null)

const COLOR = '#d97757'
// Approximate CSS pixels per layout cell
const CELL_PX = 8
const HEIGHT = 18
// Width kept free for the compact button
const BUTTON_PX = 48

const toUsage = (c: SessionContextUsage): Usage | null => {
  const b = c.breakdown

  if (!b) {
    return null
  }

  return {
    percent: b.percentage,
    used: b.totalTokens,
    max: b.rawMaxTokens,
  }
}

const draw = (u: Usage, width: number) => {
  // One row: percent, thin bar, used / total
  const left = 44
  const track = width - left - 92
  const filled = Math.min(track, Math.max(4, (u.percent / 100) * track))
  // Darker orange from 75%, red from 90%
  const color = u.percent >= 90 ? '#d93025' : u.percent >= 75 ? '#b4501f' : COLOR
  const font = 'font-family="Segoe UI, sans-serif"'
  const k = (n: number) => Math.round(n / 1000)
  // Quarter marks: thin cuts inside the bar
  const ticks = [0.25, 0.5, 0.75]
    .map(p => `<rect x="${left + p * track - 1}" y="6" width="2" height="6" class="cut"/>`)
    .join('')

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}">` +
    `<style>.cut{fill:#fff}.track{fill:#e2e2e2}.pct{fill:#2b2b2b}@media(prefers-color-scheme:dark){.cut{fill:#262624}.track{fill:#45443f}.pct{fill:#ececec}}</style>` +
    `<text x="0" y="13" ${font} font-size="13" font-weight="600" class="pct">${u.percent}%</text>` +
    `<rect x="${left}" y="6" width="${track}" height="6" rx="3" class="track"/>` +
    `<rect x="${left}" y="6" width="${filled}" height="6" rx="3" fill="${color}"/>` +
    ticks +
    `<text x="${width}" y="13" ${font} font-size="11" fill="#9a9a9a" text-anchor="end">${k(u.used)}k / ${k(u.max)}k</text></svg>`
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const now = toUsage((await $.session.usage({ breakdown: 'summary' })).context)
    await update($, usage, () => now)

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const now = toUsage((await $.session.usage({ breakdown: 'summary' })).context)
    await update($, usage, () => now)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const now = await read($, usage)

    // A value stored by an older version may lack used
    if (now === null || now.used === undefined || e.surface !== 'desktop' || e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Button, Svg } = $.ui.resolve(e)

    const compact = async () => {
      const yes = 'Compact'
      const answer = await $.ui
        .ask('Compact this conversation?', { options: [yes, 'Cancel'], header: 'Compact' })
        .catch(() => null)

      if (answer !== yes) {
        return
      }

      await $.command.run({ command: 'compact' })
      const after = toUsage((await $.session.usage({ breakdown: 'summary' })).context)
      await update($, usage, () => after)
    }

    return (
      <Box flexDirection="row" alignItems="center" gap={1} width="100%">
        <Box flexGrow={1} flexShrink={1} width={0} overflow="hidden">
          <Svg source={draw(now, Math.max(280, e.props.bodyColumns * CELL_PX - BUTTON_PX))} alt={`Context ${now.percent}% used`} />
        </Box>
        <Box flexShrink={0}>
          <Button key="compact" plain dimColor label='⇥⇤' onPress={() => void compact()} />
        </Box>
      </Box>
    )
  })
}
