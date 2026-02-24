"use client";

import dynamic from "next/dynamic";

const PdfFlipbook = dynamic(() => import("./components/PdfFlipbook"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  ),
});

export default function Home() {
  // Using a sample PDF from a public URL for demonstration
  const samplePdf = "/experience.pdf";

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 flex flex-col items-center">
      <section className="w-full overflow-hidden">
        <PdfFlipbook pdfUrl={samplePdf} />
      </section>
    </main>
  );
}
