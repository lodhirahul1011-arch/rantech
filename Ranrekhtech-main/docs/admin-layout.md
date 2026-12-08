# Admin layout (Step 4)

The (workspace) route group applies the authenticated sidebar/top bar to /admin and its workspace areas, while /admin/login remains unchanged. The sidebar uses the supplied brand colors and existing SVG logo. All eleven requested destinations have active navigation states. Step 6 implements Settings and Services editors; the other areas remain marked placeholders.

The top bar shows the signed-in username, the existing light/dark/system control and logout. A native modal dialog provides the mobile navigation, with focus trapping, Escape dismissal, a close button and focus restoration. Resizing to desktop closes an open drawer. The public site and login are unaffected.

Dashboard counts are fetched from MongoDB on each page request; no sample values or cache are used:
- leads: all documents; today's count uses createdAt from 00:00 to the next 00:00 in Asia/Kolkata.
- sections: visible: true and parent Page published: true.
- offers: active: true; startDate is absent/null or <= now, and endDate is absent/null or > now.
Step 5 defines these collection contracts in the Mongoose models. Empty collections return zero. Run npm run db:indexes to create the declared indexes.

Run npm run typecheck, npm run lint, npm run build, npm run test:admin-layout and npm run test:auth.
The layout test uses an isolated ephemeral MongoDB and temporary sessions. It checks seeded counts and IST boundaries, scheduled offers, empty states, navigation, mobile keyboard/focus behavior, light/dark mode, logout and login separation. Screenshots are saved to artifacts/admin-layout/.