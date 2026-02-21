# TestimonialHub

**Turn Happy Customers Into Your Best Marketing**

Collect, manage, and showcase customer testimonials that convert. Beautiful embeddable widgets for your website in minutes.

## Features

- **Easy Collection** - Share a link, collect text and video testimonials with zero friction
- **Video Testimonials** - Record video testimonials directly in the browser via MediaRecorder API
- **5 Widget Types** - Wall of Love, Carousel, Card, Badge, and Popup widgets
- **Embeddable Widgets** - One-line embed script with shadow DOM isolation
- **Public Wall of Love** - Full-page masonry testimonial showcase with theme toggle
- **Import System** - Manual entry and CSV bulk import
- **Analytics Dashboard** - Track testimonials, ratings, sources with pure CSS charts
- **Testimonial Management** - Approve, reject, feature, tag, and bulk-manage testimonials
- **Plan Limits** - Free, Pro, and Agency tiers with configurable limits
- **Dark-First Design** - "Obsidian Luxe" design system with gold accents

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| [Next.js 16](https://nextjs.org) | React framework (App Router, Server Components) |
| [React 19](https://react.dev) | UI library |
| [TypeScript](https://typescriptlang.org) | Type safety |
| [Tailwind CSS 4](https://tailwindcss.com) | Utility-first styling |
| [shadcn/ui](https://ui.shadcn.com) | Component library (21 components) |
| [Supabase](https://supabase.com) | Auth, PostgreSQL database, file storage |
| [Zod v4](https://zod.dev) | Schema validation |
| [Lucide React](https://lucide.dev) | Icon library |
| [Sonner](https://sonner.emilkowal.dev) | Toast notifications |
| [canvas-confetti](https://github.com/catdad/canvas-confetti) | Success animations |

## Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Supabase project (free tier works)

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/testimonialhub.git
   cd testimonialhub
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase credentials (see Environment Variables table below).

4. **Set up Supabase**
   - Create a new Supabase project
   - Run the database migrations (tables: profiles, projects, testimonials, widgets, widget_views, team_members)
   - Create storage buckets: `avatars`, `testimonial-videos`
   - Enable Row Level Security policies

5. **Run the development server**
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (server-side only) |
| `NEXT_PUBLIC_APP_URL` | Yes | Your app URL (e.g., `http://localhost:3000`) |
| `STRIPE_SECRET_KEY` | No | Stripe secret key (billing not yet implemented) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | No | Stripe webhook signing secret |
| `RESEND_API_KEY` | No | Resend API key for transactional emails |

## Project Structure

```
testimonialhub/
├── app/
│   ├── (auth)/              # Login & signup pages
│   ├── api/                 # API routes (submit, upload, widgets)
│   ├── collect/[slug]/      # Public testimonial collection form
│   ├── dashboard/           # Authenticated dashboard
│   │   ├── projects/        # Project CRUD
│   │   │   └── [projectId]/ # Project detail pages
│   │   │       ├── analytics/
│   │   │       ├── collect/
│   │   │       ├── import/
│   │   │       ├── settings/
│   │   │       ├── testimonials/
│   │   │       └── widgets/
│   │   ├── billing/
│   │   └── settings/
│   ├── embed/[widgetId]/    # Widget preview/iframe page
│   ├── wall/[slug]/         # Public Wall of Love
│   └── page.tsx             # Landing page
├── components/
│   ├── dashboard/           # Dashboard components
│   ├── forms/               # Form components (StarRating, VideoRecorder, CollectionForm)
│   ├── landing/             # Landing page sections
│   ├── layout/              # Sidebar, Header, MobileNav
│   ├── public/              # Public-facing components (WallOfLove)
│   ├── shared/              # Shared components (Logo, UpgradePrompt)
│   ├── ui/                  # shadcn/ui primitives
│   └── widgets/             # Widget renderers (Wall, Carousel, Card, Badge, Popup)
├── lib/
│   ├── supabase/            # Supabase clients (server, client, admin)
│   ├── plan-limits.ts       # Plan tier configuration
│   ├── types.ts             # TypeScript interfaces
│   └── utils.ts             # Utility functions
├── public/
│   └── embed.js             # Embeddable widget script
├── .env.example
├── PLACEHOLDERS.md          # List of all placeholder data
├── CHANGELOG.md
└── LICENSE
```

## Usage

### Collecting Testimonials
1. Create a project in the dashboard
2. Share your collection link (`/collect/your-project-slug`)
3. Customers submit text or video testimonials

### Embedding Widgets
```html
<div data-testimonial-hub-widget="YOUR_WIDGET_ID"></div>
<script src="https://yourdomain.com/embed.js" async></script>
```

### Importing Testimonials
- **Manual**: Add testimonials one by one via the import form
- **CSV**: Upload a CSV with columns: name, email, title, company, rating, content, source_url, tags

## Roadmap

- [ ] Stripe billing integration (checkout, customer portal, webhooks)
- [ ] Email notifications via Resend (new testimonial alerts)
- [ ] Social media import (Twitter, LinkedIn, Google Reviews)
- [ ] AI-powered sentiment analysis and summaries
- [ ] Custom domains for collection pages
- [ ] Team collaboration and role-based access
- [ ] A/B testing for widget configurations
- [ ] API keys for programmatic access

## License

[MIT](LICENSE)
