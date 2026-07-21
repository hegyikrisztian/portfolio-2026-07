# Portfolio (Next.js)

Personal portfolio website built with Next.js, focused on clean presentation, smooth motion, and lightweight interaction.

## Live

- **Website:** _TBD (add deployed URL here)_

## Tech Stack

- Next.js (App Router)
- React
- TypeScript
- CSS Modules
- Three.js + React Three Fiber (particle visuals)
- EmailJS (contact form)

## Features

- Hero, About, Projects, Contact sections
- Custom particle background with subtle mouse interaction
- Responsive layout and typography
- CV download links (EN/HU) from `public/cv`

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Environment Variables

Create a `.env.local` file for contact form integration:

```env
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
```

## Project Structure

```text
app/
components/
hooks/
public/
  cv/
```
