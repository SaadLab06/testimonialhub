# Placeholder Data

This file lists all placeholder/fake data used in the project that should be replaced with real data before going to production.

## Landing Page Testimonials
**File:** `components/landing/TestimonialsSection.tsx`
**What:** 6 fake testimonials with names, companies, titles, and quotes
**Replace with:** Real customer testimonials or remove section until you have real ones

| Name | Company | Title |
|------|---------|-------|
| Sarah Chen | TechFlow | Head of Marketing |
| Marcus Rodriguez | DesignLab | Founder |
| Emily Watson | CloudScale | VP of Growth |
| David Kim | StartupOS | CEO |
| Lisa Park | ContentPro | Marketing Director |
| James Mitchell | AgencyHub | Managing Partner |

## Pricing
**Files:** `components/landing/PricingSection.tsx`
**What:** Pro tier price ($29/mo) and Agency tier price ($99/mo)
**Replace with:** Actual Stripe prices once payment is set up

## Social Proof Numbers
**Files:** `components/landing/HeroSection.tsx`, `components/landing/CtaSection.tsx`
**What:** "Trusted by 500+ businesses" claim
**Replace with:** Real user count or remove until meaningful

## Footer Links
**File:** `components/landing/Footer.tsx`
**What:** All navigation links (About, Blog, Careers, Contact, Privacy, Terms, Cookie Policy, social media)
**Replace with:** Real page URLs once created

## Embed Script Domain
**File:** `public/embed.js`
**What:** The script auto-detects its URL from `document.currentScript.src`. For production, optionally set `window.__TESTIMONIAL_HUB_URL__` before loading the script.
**Replace with:** Your production domain if needed

## Stripe Integration
**Files:** `lib/stripe.ts`, `app/dashboard/billing/page.tsx`
**What:** Stripe is imported but not connected. Billing page is a placeholder.
**Replace with:** Full Stripe checkout, portal, and webhook integration

## Environment Variables
**File:** `.env.example`
**What:** All API keys and secrets are placeholders
**Replace with:** Real credentials from Supabase, Stripe, and Resend dashboards
