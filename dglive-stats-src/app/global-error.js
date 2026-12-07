'use client';

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <head>
        <meta name="referrer" content="no-referrer" />
        <meta name="robots" content="noindex,nofollow" />
        <title>DGLive stats</title>
        <script src="/dglive-stats/frame-buster.js"></script>
      </head>
      <body>
        <p>Something went wrong.</p>
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
