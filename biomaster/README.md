# BioMaster — BENJVMIN243 TECH

Personal Biochemistry Semester 2 learning platform.

## Included
- Five starter learning units: enzyme fundamentals, enzyme kinetics and inhibition, carbohydrate metabolism, cholesterol metabolism, and eicosanoids.
- Lesson objectives and concise study notes.
- Multiple-choice knowledge checks with automatic marking and explanations.
- Lesson completion, assessment history, average score, and JSON progress export.
- Local course-note search tutor.
- Responsive dashboard and unit navigation.

## Run locally
```bash
cd biomaster
npm install
npm run dev
```

## Deploy on Vercel
Import this GitHub repository into Vercel and set **Root Directory** to `biomaster`. Framework preset: Next.js. Build command: `next build`.

## Data and source limitations
The current build stores progress in browser localStorage. It does not yet provide authenticated cloud sync. The study notes and question sets are starter material and are not a verified extraction of every uploaded lecture document. The tutor is a local keyword-based course-note search, not a generative AI service.

Optional environment variable names are listed in `.env.example`. Never commit real credentials.
