import {formatSentAt} from "../utils/dateHelpers.js"
const ProspectEmailHistory = ({ emailSends }) => {
  if (!emailSends || emailSends.length === 0) {
    return (
      <div className="px-6 py-4 bg-slate-50 text-sm text-slate-500">
        No emails sent yet
      </div>
    );
  }
  
  return (
    <div className="px-6 py-4 bg-slate-50 space-y-3">
      <h4 className="text-sm font-semibold text-slate-700">Email History</h4>
      <div className="space-y-2">
        {emailSends.map((send, index) => (
          <div key={index} className="flex justify-between items-start p-3 bg-white rounded-md border border-slate-200">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900">{send.template_name}</p>
              <p className="text-xs text-slate-500 mt-1">{formatSentAt(send.sent_at)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProspectEmailHistory;
