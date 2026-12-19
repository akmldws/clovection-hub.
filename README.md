# Clovection Hub — Frontend MVP Preview

A responsive, interactive frontend foundation for Clovection Hub, a digital manufacturing marketplace.

## Run locally

Open `index.html` in a modern browser. No build tools are required for this preview.

## Included in this first build
- Responsive landing page and navigation
- Product catalogue with live search and category filters
- Sample product cards and manufacturer showcase
- How-it-works and partner call-to-action sections
- Interactive registration/login preview modal
- Industrial Premium visual system (Dark Navy, Steel, Silver, White)

## Important status
This is **Build 01: frontend foundation / interactive preview**, not a production-ready marketplace yet. Login, database persistence, vendor onboarding, RFQ submission, quotations, order management, payment gateway, notifications, and admin operations still need backend implementation and testing. Sample products and manufacturers are demonstration content, not real verified vendors or live offers.

## Planned production stack
- Next.js + TypeScript
- Tailwind CSS / component system
- PostgreSQL
- Supabase Auth and Storage (subject to account setup)
- Licensed Indonesian payment provider (after legal and commercial setup)

## Deployment prerequisites
A domain and hosting account, database project, environment secrets, and payment-provider account (if payment integration is enabled) must be supplied/created by the project owner. Never place secret keys in frontend code.
