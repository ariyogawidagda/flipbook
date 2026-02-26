"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  forwardRef,
} from "react";

import { Document, Page, pdfjs } from "react-pdf";
import HTMLFlipBook from "react-pageflip";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

/* -------------------------------------------------------------------------- */
/* Flip Page Component */
/* -------------------------------------------------------------------------- */

const FlipPage = forwardRef(
  ({ pageNumber, width, height, isCover, isMobile }, ref) => {
    const isLeftPage = pageNumber % 2 === 0;

    return (
      <div
        ref={ref}
        data-density={isCover ? "hard" : "soft"}
        className="bg-white overflow-hidden relative"
        style={{ width, height }}
      >
        <div className="page-content relative h-full w-full">
          <Page
            pageNumber={pageNumber}
            width={width}
            height={height}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            loading={null}
            noData={null}
            error={null}
          />

          {!isMobile && (
            <>
              <div
                className={`absolute top-0 bottom-0 w-10 pointer-events-none z-10 ${
                  isLeftPage
                    ? "right-0 bg-gradient-to-l from-black/15 to-transparent"
                    : "left-0 bg-gradient-to-r from-black/15 to-transparent"
                }`}
              />
              <div
                className={`absolute top-0 bottom-0 w-[1px] pointer-events-none z-20 bg-black/10 ${
                  isLeftPage ? "right-0" : "left-0"
                }`}
              />
            </>
          )}
        </div>
      </div>
    );
  },
);

FlipPage.displayName = "FlipPage";

/* -------------------------------------------------------------------------- */
/* Main Component */
/* -------------------------------------------------------------------------- */

export default function PdfFlipbook({ pdfUrl }) {
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✨ tambahan untuk fade in
  const [visible, setVisible] = useState(false);

  const containerRef = useRef(null);
  const bookRef = useRef(null);

  /* Load PDF + Delay */
  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);

    setTimeout(() => {
      setLoading(false);

      // kecil delay biar mount dulu sebelum fade
      setTimeout(() => {
        setVisible(true);
      }, 100);
    }, 2000);
  };

  /* Responsive size */
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;

      const containerWidth = containerRef.current.getBoundingClientRect().width;

      const mobile = containerWidth < 768;
      setIsMobile(mobile);

      const aspectRatio = 1.414;
      const maxHeight = window.innerHeight * 0.85;

      let pageWidth;
      let pageHeight;

      if (mobile) {
        pageWidth = containerWidth - 32;
        pageHeight = pageWidth * aspectRatio;

        if (pageHeight > window.innerHeight) {
          pageHeight = window.innerHeight;
          pageWidth = pageHeight / aspectRatio;
        }
      } else {
        const maxBookWidth = Math.min(containerWidth, 1200);

        pageWidth = maxBookWidth / 2;
        pageHeight = pageWidth * aspectRatio;

        if (pageHeight > maxHeight) {
          pageHeight = maxHeight;
          pageWidth = pageHeight / aspectRatio;
        }
      }

      setPageSize({
        width: pageWidth,
        height: pageHeight,
      });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const onFlip = useCallback((e) => {
    setCurrentPage(e.data);
  }, []);

  const nextPage = () => {
    bookRef.current?.pageFlip()?.flipNext();
  };

  const prevPage = () => {
    bookRef.current?.pageFlip()?.flipPrev();
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full flex flex-col items-center justify-center py-10"
    >
      {/* FADE LOADER */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center z-50 transition-opacity duration-500 ${
          loading ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <Loader2 className="h-12 w-12 animate-spin !text-[#5e3c4e]" />
        <span className="text-sm mt-2 tracking-wide">
          Preparing your exclusive experience...
        </span>
      </div>

      <Document
        file={pdfUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={null}
      >
        {pageSize.width > 0 && numPages > 0 && !loading && (
          <div
            className="transition-all duration-700 ease-in-out"
            style={{
              opacity: visible ? 1 : 0,
              transform:
                !isMobile && currentPage === 0
                  ? `translateX(-${pageSize.width / 2}px)`
                  : "translateX(0)",
            }}
          >
            <HTMLFlipBook
              key={isMobile ? "mobile" : "desktop"}
              ref={bookRef}
              width={pageSize.width}
              height={pageSize.height}
              size="fixed"
              minWidth={pageSize.width}
              maxWidth={pageSize.width}
              minHeight={pageSize.height}
              maxHeight={pageSize.height}
              showCover={true}
              usePortrait={isMobile}
              startPage={0}
              drawShadow={true}
              maxShadowOpacity={0.5}
              flippingTime={800}
              mobileScrollSupport={true}
              onFlip={onFlip}
            >
              {Array.from({ length: numPages }, (_, index) => (
                <FlipPage
                  key={index}
                  pageNumber={index + 1}
                  width={pageSize.width}
                  height={pageSize.height}
                  isCover={index === 0}
                  isMobile={isMobile}
                />
              ))}
            </HTMLFlipBook>
          </div>
        )}
      </Document>

      {!loading && (
        <div className="flex items-center gap-4 mt-6 relative z-10">
          <button
            onClick={prevPage}
            className="p-3 bg-white shadow rounded-full hover:bg-gray-100"
          >
            <ChevronLeft className="text-black" />
          </button>

          <span className="text-sm font-medium">
            Page {currentPage + 1} / {numPages}
          </span>

          <button
            onClick={nextPage}
            className="p-3 bg-white shadow rounded-full hover:bg-gray-100"
          >
            <ChevronRight className="text-black" />
          </button>
        </div>
      )}

      <style jsx global>{`
        .stf__parent {
          perspective: 2000px;
        }
      `}</style>
    </div>
  );
}
