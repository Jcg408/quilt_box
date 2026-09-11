import { useState, useEffect, useRef } from "react";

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
      {/* Info Button Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Show shape customization tips"
        aria-expanded={isOpen}
        className={`w-5 h-5 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          isOpen 
            ? "bg-blue-100 text-blue-600" 
            : "bg-slate-100 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
        }`}
      >
        <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="w-3.5 h-3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
        </svg>
      </button>

      {/* Popover Panel Content */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-2 w-72 p-4 bg-white border border-slate-200 rounded-xl shadow-xl z-50 text-sm animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Decorative Arrow Pointing Up */}
          <div className="absolute -top-1.5 left-7 w-3 h-3 bg-white border-t border-l border-slate-200 rotate-45"></div>
          
          {/* Card Body */}
          <div className="relative z-10">
            <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
              <span>💡</span> Shape Customization
            </div>
            <p className="text-slate-600 leading-relaxed mb-2">
              Looking to alter dimensions or layer paths? Jump over to the full framework reference.
            </p>
            <a 
              href="#customization-section" 
              onClick={() => setIsOpen(false)}
              className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-0.5 hover:underline"
            >
              Go to Customization Section &rarr;
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
