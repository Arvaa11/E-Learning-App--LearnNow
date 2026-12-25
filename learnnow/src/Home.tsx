import { Link } from 'react-router-dom'
import { cats, courses } from './data'
import { Head, CourseCard, box, btn, card, dk, grid } from './ui'
import { useState } from 'react'

const partners = ['Google','IBM','Stanford','MIT','Oxford','Harvard','Meta']
const quotes = [['Ayesha','Short lessons made it easy to study after work.'],['Bilal','The quizzes showed me exactly what to revise.'],['Sara','I finished my first project in a month.']]

export default function Home() {
  const [cat, setCat] = useState('AI')
  const top = [...courses].sort((a, b) => b.learners - a.learners).slice(0, 5)
  return <>
    <section className={`${dk} -mt-32 grid items-center gap-10 bg-gradient-to-br from-forest to-[#1F5A41] px-6 pb-20 pt-44 md:-mt-20 md:grid-cols-2 md:px-16 md:pt-32`}>
      <div>
        <h1 className="text-5xl md:text-6xl">Your future self is waiting. Start learning today.</h1>
        <p className="mt-6 text-lg">One lesson is enough to begin. Build job-ready skills with short videos, hands-on practice and quizzes that show your progress.</p>
        <p className="mb-6 mt-3 opacity-80">Learn at your own pace, on any device, and work towards a certificate you can share.</p>
        <div className="flex flex-wrap gap-3"><Link to="/courses" className={btn}>Explore courses</Link><Link to="/courses?cat=AI" className="rounded-full border border-paper px-5 py-2.5 font-semibold hover:bg-paper hover:text-forest">Start with AI</Link></div>
      </div>
      <div className="rotate-2 rounded-t-full border-8 border-lime p-3">
        <div role="img" aria-label="Student learning" className="h-80 rounded-t-full bg-cover bg-center" style={{ backgroundImage: "url('/hero.jpg'), linear-gradient(160deg,#2E6B4F,#D5F26A)" }} />
      </div>
    </section>

    <section className="overflow-hidden bg-[#E6EFE0] py-12 dark:bg-[#143024]">
      <h2 className="mb-7 px-5 text-center text-2xl">Popular university and institute courses, from names like Google and IBM</h2>
      <div className="marquee">{[...partners, ...partners].map((p, i) => <span key={i} className="border border-leaf/20 bg-white px-10 py-4 font-display text-2xl text-forest shadow-md">{p}</span>)}</div>
    </section>

    <section className={box}>
      <Head>Skills that transform your career and life</Head>
      <div className="mb-6 flex flex-wrap gap-2">{cats.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)} className={c === cat ? btn : 'rounded-full border px-5 py-2.5'}>{c}</button>)}</div>
      <div className={grid}>{courses.filter((c) => c.cat === cat).slice(0, 3).map((c) => <CourseCard key={c.id} c={c} />)}</div>
    </section>

    <section className="overflow-hidden py-10">
      <div className={box + ' !py-0'}><Head>Trending courses</Head></div>
      <div className="marquee ltr py-3">{[...top, ...top].map((c, i) => <div key={i} className="w-80"><CourseCard c={c} /></div>)}</div>
    </section>

    <section className={`${dk} p-8 md:p-12`}>
      <Head>What learners say</Head>
      <div className={grid}>{quotes.map(([n, q]) => <figure key={n} className="flex min-h-72 flex-col rounded-2xl border-t-8 border-lime bg-paper p-8 text-forest shadow-2xl transition hover:-translate-y-2"><p className="text-xl text-leaf" aria-label="5 stars">★★★★★</p><blockquote className="mt-4 text-xl">“{q}”</blockquote><figcaption className="mt-auto flex items-center gap-3 pt-6 font-semibold"><span className="grid h-12 w-12 place-items-center rounded-full bg-forest text-lime">{n[0]}</span>{n} (sample)</figcaption></figure>)}</div>
    </section>

    <section className={box}>
      <div className="grid gap-8 lg:grid-cols-3">
        <div><Head>AI skills in demand</Head><p>AI tools are becoming part of office work, software, health, education and business. Learning how they work, and where they fail, helps you use them with confidence. Pick a skill and start small.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">{courses.filter((c) => c.cat === 'AI').map((c) =>
          <Link key={c.id} to={`/topic/${c.id}`} className={`${card} border-l-4 !border-l-leaf p-6 hover:-translate-y-1`}><p className="text-4xl">{c.icon}</p><h3 className="mt-3 text-xl">{c.sub}</h3><p>{c.title}</p><p className="mt-3 text-sm opacity-70">{c.learners.toLocaleString()} learners</p></Link>)}</div>
      </div>
      <h3 className="mb-5 mt-12 text-2xl">Why AI is worth learning</h3>
      <div className="grid gap-5 md:grid-cols-2">{[['Now', 'Draft, summarise and analyse faster, and spend more time checking and improving the work.'], ['In the future', 'As jobs change, people who can direct and check AI tools are likely to be better placed for new roles.']].map(([t, x]) => <div key={t} className="bg-forest p-8 text-paper shadow-xl"><h4 className="font-display text-2xl text-lime">{t}</h4><p className="mt-2 text-lg">{x}</p></div>)}</div>
    </section>

    <section className="grid bg-lime text-forest md:grid-cols-2">
      <div role="img" aria-label="People working together" className="grid min-h-80 place-items-center bg-cover bg-center text-8xl" style={{ backgroundImage: "url('/career.jpg'), linear-gradient(160deg,#F7F6F0,#2E6B4F)" }}><span aria-hidden>💼</span></div>
      <div className="p-8 md:p-16">
        <Head>Skills that move your career forward</Head>
        <p className="text-lg">Good work needs more than tools. Clear communication, leadership and English help you win interviews, lead a team and earn trust.</p>
        <ul className="my-6 list-disc pl-5"><li>Speak and write clearly at work</li><li>Lead meetings and small teams</li><li>Present your skills with confidence</li></ul>
        <Link to="/courses?cat=Business" className="inline-block rounded-full bg-forest px-5 py-2.5 font-semibold text-paper">Build career skills</Link>
      </div>
    </section>
  </>
}
