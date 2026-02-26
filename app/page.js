"use client";

import dynamic from "next/dynamic";

const PdfFlipbook = dynamic(() => import("./components/PdfFlipbook"), {
  ssr: false,
});

export default function Home() {
  // Using a sample PDF from a public URL for demonstration
  const samplePdf = "/experience.pdf";

  return (
    <main className="min-h-screen bg-slate-50  px-4 flex flex-col items-center justify-center relative">
      <div className="absolute inset-0">
        <img
          src="https://equipoiseresort.com/img/gallery/all/1.webp"
          alt=""
          className="w-full h-full object-center object-cover"
        />
        <div className="absolute inset-0 bg-black/80" />
      </div>
      <section className="w-full overflow-hidden">
        <PdfFlipbook pdfUrl={samplePdf} />
      </section>
    </main>
  );
}
