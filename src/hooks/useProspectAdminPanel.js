import { useState } from 'react';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  sent: 'bg-green-100 text-green-800',
  bounced: 'bg-red-100 text-red-800',
  unsubscribed: 'bg-gray-100 text-gray-800',
  default: 'bg-slate-100 text-slate-800'
};

const AVAILABLE_TEMPLATES = [
  { id: 'beta_invite', name: 'Beta Invite' },
  { id: 'beta_invite_correction', name: 'Beta Invite Correction' }
];

export function useProspectAdminPanel(deleteProspect) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('beta_invite');
  const [sendingId, setSendingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);

  const getStatusColor = (status) => STATUS_COLORS[status] || STATUS_COLORS.default;

  const canSendInvite = (prospect) => 
    prospect.status === 'pending' || 
    prospect.status === 'bounced' || 
    prospect.status === 'sent';

  const handleSendInvitation = async (sendInvitation, prospectId) => {
    setSendingId(prospectId);
    await sendInvitation(prospectId, selectedTemplate);
    setSendingId(null);
  };

  const openDeleteConfirmation = (prospectId, prospectEmail) => {
    setDeleteConfirmation({ prospectId, prospectEmail });
  };

  const confirmDelete = async () => {
    if (deleteConfirmation) {
      setDeletingId(deleteConfirmation.prospectId);
      await deleteProspect(deleteConfirmation.prospectId, deleteConfirmation.prospectEmail);
      setDeletingId(null);
      setDeleteConfirmation(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmation(null);
  };

  return {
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
    availableTemplates: AVAILABLE_TEMPLATES
  };
}
