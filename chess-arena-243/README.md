# CHESS ARENA 243

Rainbow-themed chess arena, deployed as a static web app.

## Included in this beta
- Supabase anonymous guest session and email/password + Google OAuth UI.
- Live public lobby, private room creation and room-code joining.
- Real-time game state and chat updates using Supabase Realtime.
- Chess.js legal move validation for standard chess.
- Spectator-only view for public active matches.
- Local practice mode against a random-move bot.
- Tournament creation and registration.
- Bullet, blitz and rapid time-control selections.
- Chess960 and team-chess entry points are visible as experimental/early-stage modes.

## Deploy
Connect the repository to Vercel and set the project root directory to `chess-arena-243`. It is a static site; no build command is required.

## Supabase
This beta uses the existing Supabase project `biomaster` with dedicated `ca243_*` tables and row-level security. Apply `supabase-schema.sql` if provisioning a fresh project; the current connected project already received the migration.

Enable **Authentication → Sign In / Providers → Anonymous Sign-ins** to allow guest sessions. Configure Google OAuth in Supabase Auth if Google login is required. Set the production Site URL and redirect URLs in Auth URL Configuration.

The browser uses only the publishable key. Never expose a Supabase secret/service-role key.

## Known beta limitations
- Move legality is checked client-side with chess.js. A production competitive release must move authoritative validation to a trusted server/Edge Function and add anti-cheat controls.
- Clocks are client-rendered in this beta and need server-authoritative deadlines before rated play.
- Team 2v2, full Chess960 castling semantics, pairing/matchmaking queue, tournament brackets, draw/resign adjudication, spectator counts and persistent ratings remain roadmap items.
- Anonymous Supabase accounts are temporary; users should register to retain identity.

## Security
All application tables use RLS. Public spectators can read public matches; private games are limited to participants. This is an MVP, not yet a rated or prize-money platform.
