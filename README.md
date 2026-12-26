# LearnNow

LearnNow is a front-end e-learning app inspired by platforms such as Coursera and Udemy. Students can browse courses, view course details, watch lessons, take timestamped notes and pass quizzes to unlock the next lecture.

It has no backend. Course data is mock data, and user data is stored in the browser.

## Features

**Browsing**
- Home page with featured and trending courses
- Course search, category, price and rating filters
- Sorting by popularity, newest, price (low to high) and rating
- Debounced search, infinite scroll and skeleton loading cards
- Filters and search kept in the URL, so results can be shared or refreshed

**Course details**
- Price, level, duration and instructor
- Outcomes, tools, skills and weekly curriculum
- Enroll and add-to-cart actions

**Learning**
- Video player with seek, volume, fullscreen and playback speed (0.5x to 2x)
- Notes tied to video timestamps: add, edit, delete and jump to the moment
- Timed quizzes (60 seconds, 70% to pass) with score summary, answer review and retake
- Sequential lecture locking, with an "Unlock All" option

**General**
- Dark and light mode, following the system setting on first visit
- Animations with Framer Motion
- Route-level code splitting with `React.lazy` and `Suspense`

## Tech stack

| Area | Tool |
| --- | --- |
| Framework | React 18, Vite 5 |
| Language | TypeScript |
| Styling | Tailwind CSS 3 |
| Routing | React Router 6 |
| Global state | Zustand (persisted) |
| Data fetching | TanStack Query 5 |
| Animation | Framer Motion |
| Icons | Lucide React |

## Getting started

You need Node.js 18 or newer and npm.

```bash
git clone https://github.com/Arvaa11/E-Learning-App--LearnNow.git
cd E-Learning-App--LearnNow/learnnow
npm install
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Type-checks and builds into `dist/` |

## Routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/courses` | Course listing |
| `/courses/:courseId` | Course details |
| `/learn`, `/learn/:lessonId`, `/learn/video/:videoId` | Lesson player |

Unknown paths redirect to `/courses`.

## Project structure

```
learnnow/
├── public/courses/   # Course and hero images
└── src/
    ├── api/          # Mock courses, image and video paths
    ├── components/   # Header, Footer, CourseCard
    ├── pages/        # Home, Courses, CourseDetail, CourseLearn
    ├── store/        # Zustand store
    ├── types/        # Shared TypeScript types
    ├── App.tsx       # Routes and providers
    └── main.tsx      # Entry point
```

## Adding your own content

- **Courses:** edit `src/api/coursesApi.ts`.
- **Images:** put files in `public/courses/` and set their paths in `src/api/courseImages.ts`.
- **Videos:** create `public/videos/`, add your `.mp4` files and match the names in `src/api/courseImages.ts`. The video files are not included in this repository.

## Current limitations

- No login, payments or server
- No cart page yet
- The language switch does not translate the interface
- Progress and notes stay in one browser

## Author

[Arvaa11](https://github.com/Arvaa11)
