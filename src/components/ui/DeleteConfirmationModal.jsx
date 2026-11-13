const DeleteConfirmationModal = ({ email, onConfirm, onCancel, isDeleting }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg border border-slate-500 shadow-sm max-w-fit w-full p-4">
        <h2 className="text-sm sm:text-xl font-bold text-theme-blue mb-2">Delete Prospect?</h2>
        <p className="text-theme-blue font-semibold mb-6">
          Are you sure you want to delete <strong>{email}</strong>? <br/> This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg border border-theme-blue text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
