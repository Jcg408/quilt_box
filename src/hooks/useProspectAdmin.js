import { useState, useEffect } from 'react';
import { useMessage } from './useMessage';

export function useProspectAdmin() {
  const [prospects, setProspects] = useState([]);
  const [csrfToken, setCsrfToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const { setError, setSuccess } = useMessage();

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

  const addProspect = async (email, name) => {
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
        body: JSON.stringify({ email, name })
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

  const sendInvitation = async (prospectId, templateName = 'beta_invite') => {
    if (!csrfToken) {
      setError('CSRF token not loaded');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/v1/prospects/${prospectId}/send_invitation`, {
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
        throw new Error(errorData.error || 'Failed to send invitation');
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

  const deleteProspect = async (prospectId, email) => {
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

  return {
    prospects,
    csrfToken,
    loading,
    addProspect,
    sendInvitation,
    deleteProspect,
    fetchProspects
  };
}
