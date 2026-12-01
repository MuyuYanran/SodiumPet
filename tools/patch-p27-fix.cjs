const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/panel/Panel.tsx'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 60).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

rep(
  "import { useEffect, useMemo, useState } from 'react'",
  "import { useEffect, useMemo, useRef, useState } from 'react'"
)
rep(
  `function ChipsRow({ children }: { children: React.ReactNode }): React.ReactElement {
  const ref = React.useRef<HTMLDivElement>(null)
  const [more, setMore] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = (): void => setMore(el.scrollWidth > el.clientWidth + 4)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  })`,
  `function ChipsRow({ children }: { children: React.ReactNode }): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = (): void => setMore(el.scrollWidth > el.clientWidth + 4)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  })`
)

fs.writeFileSync(p, c, 'utf8')
console.log('ChipsRow hooks fixed')
