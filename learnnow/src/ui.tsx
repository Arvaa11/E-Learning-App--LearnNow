import { useEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useInView } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import type { Course } from './data'
import { useStore } from './store'

export const btn = 'inline-block rounded-full bg-lime px-5 py-2.5 font-semibold text-forest hover:brightness-95'
export const box = 'mx-auto max-w-6xl px-5 py-14'
export const dk = 'bg-forest text-paper'
export const grid = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'
export const card = 'overflow-hidden rounded-2xl border border-leaf/20 bg-white text-forest shadow-lg shadow-forest/10 transition-shadow hover:shadow-2xl dark:bg-forest dark:text-paper'

export function Count({ to, digits = 0 }: { to: number; digits?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => { if (!seen) return; const a = animate(0, to, { duration: 1.2, onUpdate: setV }); return () => a.stop() }, [seen, to])
  return <span ref={ref}>{v.toLocaleString('en', { minimumFractionDigits: digits, maximumFractionDigits: digits })}</span>
}

export function CourseCard({ c }: { c: Course }) {
  const add = useStore((s) => s.add)
  const nav = useNavigate()
  return (
    <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -6 }} className={`${card} flex h-full min-h-[27rem] flex-col`}>
      <Link to={`/course/${c.id}`}>
        <div className="grid h-48 place-items-center bg-gradient-to-br from-lime via-leaf to-forest text-7xl">{c.icon}</div>
        <p className="px-5 pt-4 text-sm text-leaf dark:text-lime">{c.cat}, {c.level}, {c.weeks} weeks</p>
        <h3 className="px-5 pt-1 text-2xl">{c.title}</h3>
      </Link>
      <p className="flex flex-wrap gap-3 px-5 py-2 text-sm">
        {c.learners > 10000 && <b className="rounded bg-lime px-2 text-forest">Bestseller</b>}
        <span>★ <Count to={c.rating} digits={1} /></span><span><Count to={c.learners} /> learners</span>
      </p>
      <div className="flex items-center mt-auto justify-between border-t border-leaf/20 p-5">
        <p><s className="mr-2 opacity-60">${c.old}</s><b className="text-2xl">${c.price}</b></p>
        <button className={btn} onClick={() => { add(c.id); nav(`/course/${c.id}`) }}>Add to cart</button>
      </div>
    </motion.article>
  )
}

export const Head = ({ children }: { children: ReactNode }) => <h2 className="mb-6 text-3xl md:text-4xl">{children}</h2>
