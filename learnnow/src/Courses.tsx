import { useEffect, useRef, useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { cats, courses, fetchCourses } from './data'
import { Count, CourseCard, Head, box, btn, dk, grid } from './ui'

const total = courses.reduce((n, c) => n + c.learners, 0)
const avg = courses.reduce((n, c) => n + c.rating, 0) / courses.length

export default function Courses() {
  const [p, setP] = useSearchParams()
  const f = { q: p.get('q') ?? '', cat: p.get('cat') ?? '', sort: p.get('sort') ?? 'popular', max: Number(p.get('max') ?? 50), min: Number(p.get('min') ?? 0) }
  const set = (k: string, v: string) => setP((prev) => { const n = new URLSearchParams(prev); v ? n.set(k, v) : n.delete(k); return n }, { replace: true })
  const [text, setText] = useState(f.q)
  const [open, setOpen] = useState(false)
  useEffect(() => setText(f.q), [f.q])
  useEffect(() => { if (text === f.q) return; const t = setTimeout(() => set('q', text), 400); return () => clearTimeout(t) }, [text])
  const query = useInfiniteQuery({ queryKey: ['courses', f], queryFn: ({ pageParam }) => fetchCourses(f, pageParam), initialPageParam: 0, getNextPageParam: (l) => l.next })
  const { hasNextPage, isFetching, fetchNextPage } = query
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting && hasNextPage && !isFetching) fetchNextPage() })
    if (end.current) o.observe(end.current)
    return () => o.disconnect()
  }, [hasNextPage, isFetching, fetchNextPage])
  const items = query.data?.pages.flatMap((x) => x.items) ?? []
  const subs = [...new Set(courses.filter((c) => c.cat === f.cat).map((c) => c.sub))]
  const input = 'rounded-full border border-leaf/40 bg-white px-4 py-2 text-forest'
  return <>
    <section className={`${dk} grid items-center gap-8 p-8 md:grid-cols-3 md:p-14`}>
      <div className="text-center text-8xl" aria-hidden>📚📖</div>
      <div className="md:col-span-2">
        <h1 className="text-4xl md:text-5xl">Find your course and enroll while the motivation is fresh.</h1>
        <div className="mt-6 flex flex-wrap gap-8 text-lg">
          <p><b className="text-3xl"><Count to={courses.length} /></b> courses</p>
          <p><b className="text-3xl"><Count to={total} /></b> learners</p>
          <p><b className="text-3xl"><Count to={avg} digits={1} /></b> average rating</p>
        </div>
      </div>
    </section>
    <section className={box}>
      <Head>{f.cat ? `${f.cat} courses` : 'All categories'}</Head>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <input className={input} placeholder="Search courses" aria-label="Search courses" value={text} onChange={(e) => setText(e.target.value)} />
        <select className={input} aria-label="Category" value={f.cat} onChange={(e) => set('cat', e.target.value)}><option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <button className={btn} onClick={() => setOpen(true)}>⇅ Sort</button>
        {open && <div className="fixed inset-0 z-30 bg-black/50" onClick={() => setOpen(false)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
          <aside role="dialog" aria-label="Sort courses" className="ml-auto flex h-full w-72 flex-col gap-3 bg-paper p-6 text-forest shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-2xl">Sort by</h3>
            {[['popular','Popular'],['new','Newest'],['beginner','Beginner friendly'],['low','Price: low to high'],['rating','Highest rated']].map(([v, t]) => <button key={v} autoFocus={f.sort === v} aria-pressed={f.sort === v} onClick={() => { set('sort', v); setOpen(false) }} className={`border p-3 text-left ${f.sort === v ? 'bg-forest text-paper' : ''}`}>{t}</button>)}
          </aside>
        </div>}
        <select className={input} aria-label="Minimum rating" value={f.min} onChange={(e) => set('min', e.target.value)}><option value="0">Any rating</option><option value="4.5">4.5 and up</option><option value="4.7">4.7 and up</option></select>
        <label>Up to ${f.max} <input type="range" min={15} max={50} value={f.max} onChange={(e) => set('max', e.target.value)} /></label>
      </div>
      {query.isError && <p>Courses didn’t load. <button className={btn} onClick={() => query.refetch()}>Retry</button></p>}
      {query.isSuccess && !items.length && <p>No courses match. <button className={btn} onClick={() => setP({})}>Clear filters</button></p>}
      <div className={grid}>
        {items.map((c) => <CourseCard key={c.id} c={c} />)}
        {(query.isPending || query.isFetchingNextPage) && [1,2,3].map((i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-leaf/20" />)}
      </div>
      <div ref={end} className="h-4" />
      {subs.map((s) => <div key={s} className="mt-10"><Head>Top in {s}</Head><div className={grid}>{courses.filter((c) => c.sub === s).sort((a, b) => b.rating - a.rating).map((c) => <CourseCard key={c.id} c={c} />)}</div></div>)}
      <div className="mt-12"><Head>Popular instructors</Head><div className={grid}>{['Dr. Hamza, AI','Maria, Web development','Usman, Data'].map((n) => <p key={n} className="rounded-2xl border border-leaf/30 p-5">👩‍🏫 {n} (sample)</p>)}</div></div>
    </section>
  </>
}
