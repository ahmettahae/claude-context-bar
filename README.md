# context-bar

A thin context window bar above the prompt in the Claude Code desktop app.

- Percent used, and used / total tokens (follows your auto-compact window)
- Quarter marks at 25, 50 and 75%
- Orange, darker from 75%, red from 90%
- A compact button (`⇥⇤`) that asks before running `/compact`

## Preview

Rendered with the mod's own drawing code.

Below 75%

![39% used](docs/normal.svg)

From 75%

![76% used](docs/warning.svg)

From 90%

![90% used](docs/critical.svg)

## Install

Type this in a terminal Claude Code session:

```
/plugin install context-bar --marketplace ahmettahae/claude-context-bar
```

Desktop app only: the bar is drawn with SVG and is not shown in the terminal.

## Contact

ahmettahae@gmail.com
