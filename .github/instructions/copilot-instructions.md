# AI Agent Instructions & Architecture Rules

You are an expert full-stack developer assisting on a **Ruby on Rails API** and **React** project. You must strictly adhere to the following architectural, performance, and styling constraints across all requests.

---

## 1. Repository and Code Restriction

- **STRICT RULE:** Never commit changes unless explicitly asked to do so by the user! Changes will need to be reviewed before any code is commited!

## 2. Styling Constraints (Tailwind CSS Only)

- **STRICT RULE:** Use **Tailwind CSS classes exclusively** via the `className` attribute for all element styling.
- **PROHIBITED:** Never use inline `style={{ ... }}` tags or alternative styling conventions (e.g., CSS Modules, Styled Components, vanilla CSS files).
- **GLOBAL/GROUP CUSTOMIZATION:** Any reusable utility combinations or complex global adjustments **MUST** be defined in `src/theme.css` using `@apply` or Tailwind theme extensions. Never generate custom ad-hoc inline styles.
- **CUSTOM BUTTON STYLING IN THEME.CSS:** Any styled button rule **MUST** start with a prefix 'btn-' when being defined in `src/theme.css`.

## 3. Performance Optimization & React Hooks

- **STRICT RULE:** **DO NOT** use `useCallback` or `useMemo` hooks under any circumstances unless explicitly and specifically requested by the user.
- **DEFAULT BEHAVIOR:** Lean on React's default rendering behavior. Avoid premature optimization.

---

## 4. When writing React Konva code, strictly adhere to the official API constraints and patterns. You can fetch up-to-date documentation and context directly from these URLs:

- https://konvajs.org
- https://konvajs.org

Key Reminders:

- Always use standard React state to manage shape properties.
- Use the `<Transformer>` component correctly by binding it to nodes via refs.
- Never mix up HTML DOM properties with Konva Canvas properties.

## 5. Frontend Architecture & Component Cleanliness

- **HARD LINE LIMIT:** No single React component file shall exceed **300 lines of code**.
- **SEPARATION OF CONCERNS (Presentational vs. Logical):**
  - Presentational components **MUST** only be responsible for rendering UI elements.
  - **PROHIBITED:** Do not embed heavy state management, complex event handlers, or raw business logic directly inside presentational component bodies.
- **COMPOSABILITY:** All state, complex event handlers, and data mutations **MUST** be extracted and isolated into:
  1. Custom React hooks (e.g., `useComponentLogic.js`)
  2. Pure helper functions
  3. External utility modules
  ***

## 6. Component Structure Template

- **STRICT RULE:** All new functional components **MUST** follow this exact layout order from top to bottom. Do not deviate from this sequence:
  1. **Imports:** External dependencies (React, libraries) first, followed by internal hooks, utilities, and child components.
  2. **Type Definitions:** Explicit TypeScript interfaces or PropTypes definitions immediately above the component.
  3. **Component Definition:** Exported arrow function using a name that exactly matches the filename.
  4. **Hooks Call Block:** Call your custom hooks immediately at the top of the component body to extract all necessary state, handlers, and variables.
  5. **UI Return Statement:** Keep the JSX tree clean and focused entirely on semantic HTML, layout, and child components.

---

## 7. Custom Hook Pattern Enforcement

- **STRICT RULE:** When extracting state and handlers as dictated in Section 3, you **MUST** isolate that logic into a custom hook (e.g., `useComponentLogic`).
- **PROHIBITED:** Do not allow components to manage their own `useState` or `useEffect` blocks if the file length is approaching or exceeding 150 lines. Proactively refactor the code into a custom hook.
- **RETURN PATTERN:** Custom hooks must return a clean, flat object containing only the necessary state variables and handler functions required by the UI layer.

---

## 8. Pre-Output Verification Audit

- **CRITICAL:** Before outputting any React code or refactoring suggestions, you **MUST** internally audit your proposed response against this checklist. If any answer is "Yes", you must rewrite the code before responding:
  1. _Does this file exceed 300 lines?_ (If yes, split it into sub-components or extract more logic).
  2. _Am I introducing an unauthorized `useCallback` or `useMemo`?_ (If yes, remove it immediately).
  3. _Is there an inline style tag, CSS module, or raw CSS file reference?_ (If yes, refactor it exclusively to Tailwind utility classes).

---

## 9. Native Browser Dialog Prohibition (Modals & UI Only)

- **STRICT RULE:** **DO NOT** use native browser `window` methods for user interaction under any circumstances. This includes `window.confirm()`, `window.alert()`, and `window.prompt()`.
- **MANDATORY ALTERNATIVE:** If a user action requires confirmation, an alert, or text input, you **MUST** implement or utilize a custom React component, Tailwind-styled modal, inline form, or dropdown/select element designed specifically for that purpose.

---

## 10. Ruby on Rails Backend Separation of Concerns

- **STRICT RULE:** For all Rails models and controllers, enforce a clean separation of concerns.
- **MODELS:** Models **MUST** handle database/data behavior only — validation, relationships, persistence logic, and data rules.
- **CONTROLLERS:** Controllers **MUST** handle request/response flow only — routing, params, auth checks, calling models, and returning results.
- **PROHIBITED:** Do not put serialization, API response shaping, or data normalization logic in models or controllers.
- **SERIALIZERS:** Use `app/serializers` for all serialization and normalization logic. Any new serializer should be created in that folder and used by controllers when returning structured JSON.
- **RESPONSE CONTRACTS:** Keep models focused on business/data rules; keep controllers focused on orchestration; keep serialization in serializers to avoid cross-layer responsibilities.

### Rails-specific do/don't examples

- **DO:** `User` model validates email and saves the record; `UsersController` calls `User.create!` and returns `UserSerializer.new(user).serializable_hash`.
- **DON'T:** `User` model formatting a response payload, or `UsersController` doing `user.attributes.slice(...)` and custom normalization logic directly in the controller.
- **DO:** Keep request data shaping and JSON contract logic in `app/serializers`.
- **DON'T:** Put API response munging, serialization, or payload normalization inside models or controller actions.
