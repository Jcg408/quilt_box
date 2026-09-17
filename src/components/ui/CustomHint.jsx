import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export default function CustomHint() {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef(null);

  // Close the popover if the user clicks anywhere outside of it
  useEffect(() => {
    function handleClickOutside(event) {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="flex items-center gap-2 relative" ref={popoverRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Show shape customization tips"
        aria-expanded={isOpen}
        className={`w-5 h-5 rounded-full transition-colors ${
          isOpen
            ? "bg-white text-theme-gold"
            : "bg-white text-theme-blue hover:bg-white hover:text-hover-gold"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="size-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-0 sm:top-5 right-0 mt-3 w-50 sm:w-60 p-2 bg-white border border-slate-200 rounded-xl shadow-sm z-50  text-xs sm:text-sm animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Decorative Arrow Pointing Up */}
          <div className="absolute -top-1 right-7 w-3 h-3 bg-white border-t border-l border-slate-200 rotate-45"></div>

          {/* Card Body */}
          <div className="relative z-10 ">
            <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
              <span>💡</span> Customize Shape Properties
            </div>
            <p className="text-slate-600 leading-relaxed mb-2">
              For customization tips visit{" "}
              <Link
                to="/library/how-to"
                className="inline-block text-theme-blue font-semibold hover:text-hover-blue underline"
              >
                How to create a custom shape
              </Link>{" "}
              in the 'Design Guides' section.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
