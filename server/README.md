# JoshLens booking backend (optional)

The public site (repo root) is static and sends bookings through Formspree.
This folder is an optional Express backend with an admin page for storing bookings yourself.

    cd server
    npm install
    ADMIN_PASSWORD=... SESSION_SECRET=... node server.js

It is kept out of the repo root so Vercel serves the static site instead of trying to run this server.
