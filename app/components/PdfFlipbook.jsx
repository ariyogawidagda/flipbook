"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  forwardRef,
} from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Document, Page, pdfjs } from "react-pdf";
import HTMLFlipBook from "react-pageflip";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

/* -------------------------------------------------------------------------- */
/* Flip Page Component */
/* -------------------------------------------------------------------------- */

const FlipPage = forwardRef(
  ({ pageNumber, width, height, isCover, isMobile, dpr }, ref) => {
    const isLeftPage = pageNumber % 2 === 0;

    return (
      <div
        ref={ref}
        data-density={isCover ? "hard" : "soft"}
        className="bg-white overflow-hidden relative"
        style={{ width, height }}
      >
        <div className="relative h-full w-full">
          <Page
            pageNumber={pageNumber}
            width={width}
            scale={1.5}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            className="shadow-lg"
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
  const [visible, setVisible] = useState(false);
  const [dpr, setDpr] = useState(1);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setDpr(window.devicePixelRatio || 1);
    }
  }, []);

  const containerRef = useRef(null);
  const bookRef = useRef(null);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setTimeout(() => {
      setLoading(false);
      setTimeout(() => setVisible(true), 200);
    }, 800);
  };

  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;

      const containerWidth = containerRef.current.getBoundingClientRect().width;

      const aspectRatio = 1.414;
      const maxHeight = window.innerHeight * 0.85;

      let pageWidth;
      let pageHeight;

      const mobile = containerWidth < 768;
      const tablet = containerWidth >= 768 && containerWidth <= 1024;

      setIsMobile(mobile);

      if (mobile) {
        pageWidth = containerWidth - 32;
        pageHeight = pageWidth * aspectRatio;
      } else {
        const maxBookWidth = tablet
          ? Math.min(containerWidth, 900)
          : Math.min(containerWidth, 1200);

        pageWidth = maxBookWidth / 2;
        pageHeight = pageWidth * aspectRatio;
      }

      if (pageHeight > maxHeight) {
        pageHeight = maxHeight;
        pageWidth = pageHeight / aspectRatio;
      }

      setPageSize({ 
        width: Math.floor(pageWidth / 2) * 2, 
        height: Math.floor(pageHeight / 2) * 2 
      });
      setDpr(window.devicePixelRatio || 1);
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

  const transformRef = useRef(null);

  return (
    <div
      ref={containerRef}
      className="relative w-full flex flex-col items-center justify-center py-10 overflow-hidden min-h-screen"
    >
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-50">
          <Loader2 className="h-12 w-12 animate-spin text-[#5e3c4e]" />
          <span className="text-sm mt-2 tracking-wide">
            Preparing your exclusive experience...
          </span>
        </div>
      )}

      <Document
        file={pdfUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={null}
      >
        {pageSize.width > 0 && numPages > 0 && !loading && (
          <div
            className="transition-all duration-500 ease-in-out"
            style={{
              opacity: visible ? 1 : 0,
              transform: ` ${
                !isMobile && currentPage === 0
                  ? `translateX(-${Math.round(pageSize.width / 2)}px)`
                  : "translateX(0)"
              }`,
              transformOrigin: "center center",
            }}
          >
            <TransformWrapper
              ref={transformRef}
              initialScale={1}
              minScale={1}
              maxScale={3}
              wheel={{ step: 0.1 }}
              pinch={{ step: 5 }}
              doubleClick={{ disabled: true }}
              panning={{ velocityDisabled: true }}
            >
              {({ zoomIn, zoomOut, setTransform, resetTransform }) => (
                <>
                  <TransformComponent>
                    <div
                      className="transition-all duration-500 ease-in-out"
                      style={{
                        opacity: visible ? 1 : 0,
                      }}
                    >
                      <HTMLFlipBook
                        ref={bookRef}
                        width={pageSize.width}
                        height={pageSize.height}
                        size="fixed"
                        showCover
                        usePortrait={isMobile}
                        onFlip={onFlip}
                        mobileScrollSupport={false}
                        useMouseEvents={false}
                      >
                        {Array.from({ length: numPages }, (_, index) => (
                          <FlipPage
                            key={index}
                            pageNumber={index + 1}
                            width={pageSize.width}
                            height={pageSize.height}
                            isCover={index === 0}
                            isMobile={isMobile}
                            dpr={dpr}
                          />
                        ))}
                      </HTMLFlipBook>
                      <div className="flex flex-wrap items-center gap-10 mt-6  justify-end relative z-50 max-md:gap-5 ">
                        <div className="flex items-center gap-4 ">
                          <button
                            onClick={() => transformRef.current?.zoomIn()}
                            className="p-3 bg-white shadow rounded-full text-[#5e3c4e]"
                          >
                            <ZoomIn />
                          </button>

                          <button
                            onClick={() => transformRef.current?.zoomOut()}
                            className="p-3 bg-white shadow rounded-full text-[#5e3c4e]"
                          >
                            <ZoomOut />
                          </button>
                        </div>

                        <div className="flex items-center gap-4 ">
                          <button
                            onClick={prevPage}
                            className="p-3 bg-white shadow rounded-full text-[#5e3c4e]"
                          >
                            <ChevronLeft />
                          </button>

                          <span className="text-sm font-medium">
                            Page {currentPage + 1} / {numPages}
                          </span>

                          <button
                            onClick={nextPage}
                            className="p-3 bg-white shadow rounded-full text-[#5e3c4e]"
                          >
                            <ChevronRight />
                          </button>
                        </div>
                      </div>
                    </div>
                  </TransformComponent>
                </>
              )}
            </TransformWrapper>
          </div>
        )}
      </Document>

      <style jsx global>{`
        .stf__parent {
          perspective: 2000px;
        }
        .react-pdf__Page__canvas {
          max-width: 100%;
          height: auto !important;
          -webkit-font-smoothing: antialiased;
          transform: translateZ(0); /* Light-weight GPU hint */
        }
      `}</style>
    </div>
  );
}
