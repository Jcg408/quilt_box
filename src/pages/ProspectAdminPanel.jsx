import { useProspectAdmin } from '../hooks/useProspectAdmin';
import { useProspectAdminPanel } from '../hooks/useProspectAdminPanel';
import { useProspectRow } from '../hooks/useProspectRow';
import trashIcon from '../svgs/trash.svg';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import ProspectEmailHistory from '../components/ProspectEmailHistory';

const ProspectAdminPanel = () => {
  const { prospects, loading, error, successMessage, addProspect, sendInvitation, deleteProspect, clearMessages } = useProspectAdmin();
  const {
    email,
    setEmail,
    name,
    setName,
    selectedTemplate,
    setSelectedTemplate,
    sendingId,
    deletingId,
    deleteConfirmation,
    getStatusColor,
    canSendInvite,
    handleSendInvitation,
    openDeleteConfirmation,
    confirmDelete,
    cancelDelete,
    availableTemplates
  } = useProspectAdminPanel(deleteProspect);
  const { expandedProspectId, toggleExpanded, isExpanded } = useProspectRow();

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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-theme-blue mb-2">Beta Invite Admin</h1>
          <p className="text-slate-600">Manage and send beta invitations to prospects</p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex justify-between items-start">
            <div>
              <p className="text-red-800 font-semibold">Error</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
            <button
              onClick={clearMessages}
              className="text-red-600 hover:text-red-800 font-bold text-xl"
            >
              ×
            </button>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex justify-between items-start">
            <div>
              <p className="text-green-800 font-semibold">Success</p>
              <p className="text-green-700 text-sm">{successMessage}</p>
            </div>
            <button
              onClick={clearMessages}
              className="text-green-600 hover:text-green-800 font-bold text-xl"
            >
              ×
            </button>
          </div>
        )}

        {/* Add Prospect Form */}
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
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-theme-blue/20 focus:border-theme-blue"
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
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-theme-blue/20 focus:border-theme-blue"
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

        {/* Template Selector */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Email Template
          </label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-theme-blue/20 focus:border-theme-blue"
          >
            {availableTemplates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-2">
            Select which email template to send when inviting prospects
          </p>
        </div>

        {/* Prospects List */}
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
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                      Last Sent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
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
                        <td className="px-6 py-4">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(prospect.status)}`}>
                            {prospect.status.charAt(0).toUpperCase() + prospect.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {prospect.email_sends && prospect.email_sends.length > 0
                            ? prospect.email_sends[prospect.email_sends.length - 1].sent_at
                            : '—'}
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                          {canSendInvite(prospect) ? (
                            <>
                              <button
                                onClick={() => handleSendInvitation(sendInvitation, prospect.id)}
                                disabled={loading || sendingId === prospect.id}
                                className="btn-nav-blue text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {sendingId === prospect.id ? 'Sending...' : 'Send Template'}
                              </button>
                              <button
                                onClick={() => openDeleteConfirmation(prospect.id, prospect.email)}
                                disabled={loading || deletingId === prospect.id}
                                className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete prospect"
                              >
                                <img src={trashIcon} alt="Delete" className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-500">—</span>
                          )}
                        </td>
                      </tr>
                      {isExpanded(prospect.id) && (
                        <tr className="bg-slate-50">
                          <td colSpan="5" className="px-0 py-0">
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

        {/* Footer */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-slate-600">
            💡 <strong>Tip:</strong> Prospects with "Pending" status can receive invitations. 
            Once an invitation is sent, the status changes to "Sent" and you can resend if needed.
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
