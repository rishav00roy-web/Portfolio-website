import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nothing here" };

/* Plain links on purpose: the pages they lead to are files, not Next.js routes. */
export default function NotFound() {
  return (
    <main className="hero">
      <h1>Nothing here</h1>
      <div className="hero-foot">
        <p className="intro">That page has moved or never existed. The desk is still where it was.</p>
        <p className="acts">
          <a className="key" href="/">
            Back to the desk
          </a>
          <a className="key dark" href="/work/index.html">
            All case studies
          </a>
        </p>
      </div>
    </main>
  );
}
