import ReactMarkdown from "react-markdown";
import privacyPolicy from "./privacyPolicy.md?raw";
import termsOfService from "./termsOfService.md?raw";

const articleClassName = [
  "prose prose-slate max-w-none w-full",
  "sm:prose-sm md:prose-base",
  "prose-headings:mt-7 prose-headings:mb-3 prose-headings:font-semibold prose-headings:tracking-[-0.02em]",
  "prose-h1:text-[1.75rem] prose-h1:leading-tight prose-h1:text-slate-900 prose-h1:font-bold",
  "prose-h2:text-[1.35rem] prose-h2:leading-snug prose-h2:text-slate-800",
  "prose-h3:text-[1.1rem] prose-h3:leading-snug prose-h3:text-slate-800",
  "prose-p:my-2 prose-p:text-[13px] sm:prose-p:text-[14px] lg:prose-p:text-[15px] prose-p:leading-6 sm:prose-p:leading-7 prose-p:text-slate-700",
  "prose-strong:text-slate-900 prose-em:text-slate-600 prose-a:text-blue-600 prose-a:no-underline hover:prose-a:text-blue-700",
  "prose-ul:my-4 prose-ul:space-y-2 prose-ol:my-4 prose-ol:space-y-2",
  "prose-li:my-1 prose-li:text-[13px] sm:prose-li:text-[14px] lg:prose-li:text-[15px] prose-li:leading-6 sm:prose-li:leading-7 prose-li:text-slate-700",
  "prose-blockquote:border-l-slate-300 prose-blockquote:text-slate-600",
].join(" ");

function PolicyMarkdown({ content }) {
  return (
    <div className="min-h-screen bg-slate-100 px-3 py-6 sm:px-5 sm:py-8 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-5xl rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8 xl:p-10">
        <article className={articleClassName}>
          <ReactMarkdown>{content}</ReactMarkdown>
        </article>
      </div>
    </div>
  );
}

export function PrivacyPolicy() {
  return <PolicyMarkdown content={privacyPolicy} />;
}

export function ServiceTerms() {
  return <PolicyMarkdown content={termsOfService} />;
}
