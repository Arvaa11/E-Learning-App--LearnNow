import { useParams } from 'react-router-dom'
import { courses } from './data'
import { useStore } from './store'
import { CourseCard, Head, box, btn, card, dk, grid } from './ui'

const topics = ['Core ideas','Guided practice','Real project','Review and quiz','Portfolio work','Final assessment']

export default function Detail() {
  const { id } = useParams()
  const { cart, add } = useStore()
  const c = courses.find((x) => x.id === id)
  if (!c) return <p className={box}>Course not found.</p>
  const learn = [['What you will learn', `The main ideas of ${c.sub.toLowerCase()}.`], ['What is included', 'Video lessons, exercises, quizzes and a certificate.'], ['Tools you will use', c.cat === 'Business' ? 'Documents, spreadsheets and planning boards.' : 'A code editor, notebooks and Git.'], ['Skills you will gain', `Applying ${c.title.toLowerCase()} to real tasks.`]]
  return <>
    <section className={`${dk} p-10 md:p-16`}><h1 className="text-4xl md:text-6xl">{c.title}</h1></section>
    <div className={box}>
      <div className={`${card} grid md:grid-cols-2`}>
        <div className="grid min-h-60 place-items-center bg-leaf text-8xl">{c.icon}</div>
        <div className="space-y-3 p-8">
          <p>A practical {c.level.toLowerCase()} course in {c.sub.toLowerCase()} with a project at the end.</p>
          <p><s>${c.old}</s> <b className="text-3xl">${c.price}</b></p>
          <p>{c.weeks} weeks, about 4 hours a week. ★ {c.rating}</p>
          <p>Self-paced, project based, certificate on completion.</p>
          <button className={btn} onClick={() => add(c.id)}>{cart.includes(c.id) ? 'In your cart' : 'Add to cart'}</button>
        </div>
      </div>
    </div>
    <section className={box}><Head>What this course gives you</Head><div className="grid gap-5 md:grid-cols-2">{learn.map(([h, t]) => <div key={h} className={`${card} p-6`}><h3 className="text-xl">{h}</h3><p>{t}</p></div>)}</div></section>
    <section className={box}>
      <Head>Course content</Head>
      {Array.from({ length: c.weeks }, (_, w) => <details key={`${c.id}-${w}`} className="border-b border-leaf/30 py-4">
        <summary className="cursor-pointer text-xl">Week {w + 1}: {topics[w]} (4 hours, 4 lectures)</summary>
        <ul className="mt-3 space-y-1">{['Video lesson','Worked example','Practice task','Quiz'].map((d, i) => <li key={d}>Day {i + 1}: {d}, 1 hour</li>)}</ul>
      </details>)}
    </section>
    <section className={box}><Head>Related courses</Head><div className={grid}>{courses.filter((x) => x.cat === c.cat && x.id !== c.id).slice(0, 3).map((x) => <CourseCard key={x.id} c={x} />)}</div></section>
  </>
}
