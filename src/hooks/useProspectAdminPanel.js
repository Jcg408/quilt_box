import { useState, useEffect } from 'react';
import { useMessage } from './useMessage';

const AVAILABLE_EMAIL_TEMPLATES = [
  { id: 'beta_invite', name: 'Beta Invite' },
  { id: 'beta_invite_correction', name: 'Beta Invite Correction' },
  { id: 'follow_up_feedback', name: 'Follow-up Feedback' }
];

export function useProspectAdminPanel() {
  const [prospects, setProspects] = useState([]);
  const [csrfToken, setCsrfToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const { setError, setSuccess } = useMessage();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('beta_invite');
  const [sendingId, setSendingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);

  useEffect(() => {
    fetchCsrfToken();
    fetchProspects();
  }, []);

  const fetchCsrfToken = async () => {
    try {
      const response = await fetch('/api/v1/csrf_token', {
        headers: { Accept: 'application/json' }
      });
      const data = await response.json();
      setCsrfToken(data.csrfToken);
    } catch (err) {
      setError('Failed to fetch CSRF token');
      console.error(err);
    }
  };

  const fetchProspects = async () => {
    try {
      const response = await fetch('/api/v1/prospects', {
        headers: { Accept: 'application/json' }
      });
      const data = await response.json();
      setProspects(data);
    } catch (err) {
      setError('Failed to fetch prospects');
      console.error(err);
    }
  };

  const addProspect = async (emailAddr, prospectName) => {
    if (!csrfToken) {
      setError('CSRF token not loaded');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/v1/prospects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
          Accept: 'application/json'
        },
        body: JSON.stringify({ email: emailAddr, name: prospectName })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add prospect');
      }

      const newProspect = await response.json();
      setProspects([...prospects, newProspect]);
      return newProspect;
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sendEmail = async (prospectId, templateName = 'beta_invite') => {
    if (!csrfToken) {
      setError('CSRF token not loaded');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/v1/prospects/${prospectId}/send_email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
          Accept: 'application/json'
        },
        body: JSON.stringify({ template_name: templateName })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send email');
      }

      const result = await response.json();
      const updatedProspect = result.prospect;
      
      setProspects(prospects.map(p => 
        p.id === prospectId ? updatedProspect : p
      ));
      setSuccess(updatedProspect.email);
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteProspect = async (prospectId, prospectEmail) => {
    if (!csrfToken) {
      setError('CSRF token not loaded');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/v1/prospects/${prospectId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete prospect');
      }

      setProspects(prospects.filter(p => p.id !== prospectId));
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const canSendEmail = (prospect) => 
    prospect.status === 'pending' || 
    prospect.status === 'bounced' || 
    prospect.status === 'sent';

  const handleSendEmail = async (prospectId) => {
    setSendingId(prospectId);
    await sendEmail(prospectId, selectedTemplate);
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
    sendEmail,
    deleteProspect,
    availableEmailTemplates: AVAILABLE_EMAIL_TEMPLATES
  };
}
