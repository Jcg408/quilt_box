import { useEffect, useState } from 'react';

export default function EmailTemplatePreview() {
  const [templateContent, setTemplateContent] = useState('');

  useEffect(() => {
    fetch('/email-templates/beta-invite.html')
      .then((response) => response.text())
      .then((html) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const bodyContent = doc.body.innerHTML;
        setTemplateContent(bodyContent);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-theme-blue mb-2">Email Template Preview</h1>
          <p className="text-slate-600">
            This is how your QuiltBox Beta invitation email will appear to recipients.
          </p>
        </div>

        <div
          className="bg-white rounded-lg shadow-lg overflow-hidden"
          dangerouslySetInnerHTML={{ __html: templateContent }}
        />

        <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold text-theme-blue mb-4">How to Send This Email</h2>
          <ol className="space-y-3 text-sm text-slate-700">
            <li className="flex gap-3">
              <span className="font-bold text-theme-blue flex-shrink-0">1.</span>
              <span>Open the HTML file from <code className="bg-slate-100 px-2 py-1 rounded">public/email-templates/beta-invite.html</code></span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-theme-blue flex-shrink-0">2.</span>
              <span>Right-click and select "View Source" or open with your text editor</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-theme-blue flex-shrink-0">3.</span>
              <span>Copy all the HTML code</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-theme-blue flex-shrink-0">4.</span>
              <span>In your email client (Gmail, Outlook, etc.), create a new email to send from <code className="bg-slate-100 px-2 py-1 rounded">info@quiltbox.space</code></span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-theme-blue flex-shrink-0">5.</span>
              <span>Click on the "Edit HTML" or "Source Code" button (varies by email client)</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-theme-blue flex-shrink-0">6.</span>
              <span>Paste the HTML code and send</span>
            </li>
          </ol>
          <p className="mt-4 text-xs text-slate-500 italic">
            Tip: The email is fully responsive and will look great on mobile, tablet, and desktop!
          </p>
        </div>
      </div>
    </div>
  );
}
