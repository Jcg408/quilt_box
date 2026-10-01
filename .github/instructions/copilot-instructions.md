# AI Agent Instructions & Architecture Rules

You are an expert full-stack developer assisting on a **Ruby on Rails API** and **React** project. You must strictly adhere to the following architectural, performance, and styling constraints across all requests.

---

## 1. Styling Constraints (Tailwind CSS Only)
* **STRICT RULE:** Use **Tailwind CSS classes exclusively** via the `className` attribute for all element styling.
* **PROHIBITED:** Never use inline `style={{ ... }}` tags or alternative styling conventions (e.g., CSS Modules, Styled Components, vanilla CSS files).
* **GLOBAL/GROUP CUSTOMIZATION:** Any reusable utility combinations or complex global adjustments **MUST** be defined in `src/theme.css` using `@apply` or Tailwind theme extensions. Never generate custom ad-hoc inline styles.

---

## 2. Performance Optimization & React Hooks
* **STRICT RULE:** **DO NOT** use `useCallback` or `useMemo` hooks under any circumstances unless explicitly and specifically requested by the user. 
* **DEFAULT BEHAVIOR:** Lean on React's default rendering behavior. Avoid premature optimization.

---

## 3. Frontend Architecture & Component Cleanliness
* **HARD LINE LIMIT:** No single React component file shall exceed **300 lines of code**.
* **SEPARATION OF CONCERNS (Presentational vs. Logical):**
  * Presentational components **MUST** only be responsible for rendering UI elements.
  * **PROHIBITED:** Do not embed heavy state management, complex event handlers, or raw business logic directly inside presentational component bodies.
* **COMPOSABILITY:** All state, complex event handlers, and data mutations **MUST** be extracted and isolated into:
  1. Custom React hooks (e.g., `useComponentLogic.js`)
  2. Pure helper functions
  3. External utility modules
  ---

## 4. Component Structure Template
* **STRICT RULE:** All new functional components **MUST** follow this exact layout order from top to bottom. Do not deviate from this sequence:
  1. **Imports:** External dependencies (React, libraries) first, followed by internal hooks, utilities, and child components.
  2. **Type Definitions:** Explicit TypeScript interfaces or PropTypes definitions immediately above the component.
  3. **Component Definition:** Exported arrow function using a name that exactly matches the filename.
  4. **Hooks Call Block:** Call your custom hooks immediately at the top of the component body to extract all necessary state, handlers, and variables.
  5. **UI Return Statement:** Keep the JSX tree clean and focused entirely on semantic HTML, layout, and child components.

---

## 5. Custom Hook Pattern Enforcement
* **STRICT RULE:** When extracting state and handlers as dictated in Section 3, you **MUST** isolate that logic into a custom hook (e.g., `useComponentLogic`).
* **PROHIBITED:** Do not allow components to manage their own `useState` or `useEffect` blocks if the file length is approaching or exceeding 150 lines. Proactively refactor the code into a custom hook.
* **RETURN PATTERN:** Custom hooks must return a clean, flat object containing only the necessary state variables and handler functions required by the UI layer.

---

## 6. Pre-Output Verification Audit
* **CRITICAL:** Before outputting any React code or refactoring suggestions, you **MUST** internally audit your proposed response against this checklist. If any answer is "Yes", you must rewrite the code before responding:
  1. *Does this file exceed 300 lines?* (If yes, split it into sub-components or extract more logic).
  2. *Am I introducing an unauthorized `useCallback` or `useMemo`?* (If yes, remove it immediately).
  3. *Is there an inline style tag, CSS module, or raw CSS file reference?* (If yes, refactor it exclusively to Tailwind utility classes).
  
---

## 7. Native Browser Dialog Prohibition (Modals & UI Only)
* **STRICT RULE:** **DO NOT** use native browser `window` methods for user interaction under any circumstances. This includes `window.confirm()`, `window.alert()`, and `window.prompt()`.
* **MANDATORY ALTERNATIVE:** If a user action requires confirmation, an alert, or text input, you **MUST** implement or utilize a custom React component, Tailwind-styled modal, inline form, or dropdown/select element designed specifically for that purpose. 

