import Link from "next/link";
import { EmptyState, Reader, ReaderTop } from "@/components/reader-shell";

export default function NotFound() {
  return (
    <Reader>
      <ReaderTop name="Projects Showcase" tagline="Rendered from one data file" links={[{ href: "/", label: "Index" }]} />
      <main id="main" className="rs-main">
        <EmptyState
          title="Page not found"
          action={<Link className="rs-button" href="/">Back to the index</Link>}
        >
          This page does not exist. The index lists the sample records.
        </EmptyState>
      </main>
    </Reader>
  );
}
