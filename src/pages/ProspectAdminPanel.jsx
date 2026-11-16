import { useProspectAdminPanel } from '../hooks/useProspectAdminPanel';
import { useProspectRow } from '../hooks/useProspectRow';
import MessageBanner from '../components/ui/MessageBanner';
import trashIcon from '../svgs/trash.svg';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import ProspectEmailHistory from '../components/ProspectEmailHistory';
import Tooltip from '../components/ui/Tooltip.jsx'

const ProspectAdminPanel = () => {
  const {
    prospects,
    loading,
    email,
    setEmail,
    name,
    setName,
    selectedTemplate,
    setSelectedTemplate,
    sendingId,
    deletingId,
    deleteConfirmation,
    canSendEmail,
    handleSendEmail,
    openDeleteConfirmation,
    confirmDelete,
    cancelDelete,
    addProspect,
    availableEmailTemplates
  } = useProspectAdminPanel();
  const { toggleExpanded, isExpanded } = useProspectRow();

  const handleAddProspect = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      return;
    }
    await addProspect(email, name);
    setEmail('');
    setName('');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <MessageBanner />

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-theme-blue mb-2">Prospect Emails</h1>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-theme-blue mb-6">Add New Prospect</h2>
          <form onSubmit={handleAddProspect} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="prospect@example.com"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Name (Optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="admin-input"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-nav-blue disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding...' : 'Add Prospect'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Email Template
          </label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="admin-input"
          >
            {availableEmailTemplates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-2">
            Select which email template to send to prospects
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-2xl font-bold text-theme-blue">
              Prospects ({prospects.length})
            </h2>
          </div>

          {prospects.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-500">
              <p>No prospects yet. Add one above to get started!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="admin-th">
                      Email
                    </th>
                    <th className="admin-th">
                      Name
                    </th>
                    <th className="admin-th">
                      Last Sent
                    </th>
                    <th className="admin-th">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {prospects.map((prospect) => (
                    <>
                      <tr key={prospect.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-sm text-slate-900">
                          <button
                            onClick={() => toggleExpanded(prospect.id)}
                            className="flex items-center gap-2 hover:text-theme-blue transition-colors"
                          >
                            <span className={`inline-block transition-transform ${isExpanded(prospect.id) ? 'rotate-90' : ''}`}>
                              ▶
                            </span>
                            {prospect.email}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {prospect.name || '—'}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {prospect.email_sends && prospect.email_sends.length > 0
                            ? prospect.email_sends[prospect.email_sends.length - 1].sent_at
                            : '—'}
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                          {canSendEmail(prospect) ? (
                            <>
                              <button
                                onClick={() => handleSendEmail(prospect.id)}
                                disabled={loading || sendingId === prospect.id}
                                className="btn-nav-blue text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {sendingId === prospect.id ? 'Sending...' : 'Send Email'}
                              </button>
                              <Tooltip label="Delete prospect" position="top">
                                  <button
                                onClick={() => openDeleteConfirmation(prospect.id, prospect.email)}
                                disabled={loading || deletingId === prospect.id}
                                className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete prospect"
                              >
                                <img src={trashIcon} alt="Delete" className="h-4 w-4" />
                              </button>
                              </Tooltip>
                            </>
                          ) : (
                            <span className="text-xs text-slate-500">—</span>
                          )}
                        </td>
                      </tr>
                      {isExpanded(prospect.id) && (
                        <tr className="bg-slate-50">
                          <td colSpan="4" className="px-0 py-0">
                            <ProspectEmailHistory emailSends={prospect.email_sends} />
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm sm:text-sm text-slate-600">
            💡 <strong>Tip:</strong> Toggle prospect line to see email history with date sent.      
          </p>
        </div>
      </div>

      {deleteConfirmation && (
        <DeleteConfirmationModal
          email={deleteConfirmation.prospectEmail}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
          isDeleting={deletingId === deleteConfirmation.prospectId}
        />
      )}
    </div>
  );
};

export default ProspectAdminPanel;
