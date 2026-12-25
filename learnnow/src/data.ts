export interface Course { id: string; title: string; cat: string; sub: string; level: string; rating: number; learners: number; old: number; price: number; weeks: number; icon: string; added: number }
type Row = [string, string, string, string, number, number, number, number, string]
const rows: Row[] = [
  ['Generative AI foundations','AI','Generative AI','Beginner',4.8,12400,60,24,'✨'],
  ['Prompt design in practice','AI','Generative AI','Beginner',4.6,8300,40,18,'💬'],
  ['Machine learning basics','AI','Machine learning','Intermediate',4.7,15200,80,35,'🤖'],
  ['Deep learning projects','AI','Machine learning','Advanced',4.5,6100,90,42,'🧠'],
  ['Computer vision','AI','Vision and language','Intermediate',4.4,4200,70,30,'👁️'],
  ['Natural language processing','AI','Vision and language','Advanced',4.6,3900,75,33,'🗣️'],
  ['React web apps','Development','Web','Beginner',4.9,21000,70,29,'⚛️'],
  ['TypeScript at work','Development','Web','Intermediate',4.7,9800,50,24,'🧩'],
  ['Python data analysis','Data','Analysis','Beginner',4.8,18500,65,27,'📊'],
  ['SQL with real questions','Data','Databases','Beginner',4.6,11200,45,18,'🗄️'],
  ['Digital marketing','Business','Marketing','Beginner',4.5,7600,40,19,'📣'],
  ['Leadership and communication','Business','Life skills','Beginner',4.7,5400,35,15,'🤝'],
  ['UI and UX design','Design','Product design','Beginner',4.8,13100,60,26,'🎨'],
  ['Cloud fundamentals','Cloud','Cloud basics','Beginner',4.6,6900,55,28,'☁️'],
  ['Cybersecurity essentials','Cybersecurity','Security basics','Beginner',4.7,10400,65,32,'🔐'],
  ['English for work','Languages','English','Beginner',4.8,16700,35,16,'🌍'],
  ['Nutrition and healthy living','Health','Nutrition','Beginner',4.7,5800,40,20,'🥗'],
]
// Sample data: replace with a real API.
export const courses: Course[] = rows.map(([title,cat,sub,level,rating,learners,old,price,icon], i) => ({
  id: String(i + 1), title, cat, sub, level, rating, learners, old, price, icon, weeks: 4 + (i % 3), added: i }))
export const cats = ['AI','Development','Data','Business','Design','Cloud','Cybersecurity','Languages','Health']
export interface Query { q: string; cat: string; sort: string; max: number; min: number }
export async function fetchCourses({ q, cat, sort, max, min }: Query, page: number) {
  await new Promise((r) => setTimeout(r, 500))
  const list = courses.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()) && (!cat || c.cat === cat) && c.price <= max && c.rating >= min && (sort !== 'beginner' || c.level === 'Beginner'))
  list.sort((a, b) => sort === 'new' ? b.added - a.added : sort === 'low' ? a.price - b.price : sort === 'rating' ? b.rating - a.rating : b.learners - a.learners)
  return { items: list.slice(page * 6, page * 6 + 6), next: (page + 1) * 6 < list.length ? page + 1 : undefined }
}
