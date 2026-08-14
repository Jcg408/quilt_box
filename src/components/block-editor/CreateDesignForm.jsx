function CreateDesignForm({
  values,
  onChange,
  onSubmit,
  onClose,
  isSaving,
  isValid,
  validationErrors = {},
  errorMessage,
}) {
  const handleChange = (key) => (event) => {
    onChange({ ...values, [key]: event.target.value });
  };

  return (
    <div className="design-form-modal">
      <div className="design-form-backdrop" onClick={onClose} />
      <form
        className="design-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(values);
        }}
      >
        <h2>Save Design</h2>
        <div className="design-form-field">
          <label htmlFor="design-name">Name</label>
          <input
            id="design-name"
            type="text"
            value={values.name}
            onChange={handleChange("name")}
            required
            minLength={3}
            maxLength={60}
            placeholder="Enter a design name"
            aria-invalid={validationErrors.name ? "true" : "false"}
          />
          {validationErrors.name && (
            <div className="design-field-error">{validationErrors.name}</div>
          )}
        </div>

        <div className="design-form-field">
          <label htmlFor="design-description">Description</label>
          <textarea
            id="design-description"
            value={values.description}
            onChange={handleChange("description")}
            placeholder="Short summary of the design"
            rows="3"
            maxLength={255}
            aria-invalid={validationErrors.description ? "true" : "false"}
          />
          {validationErrors.description && (
            <div className="design-field-error">
              {validationErrors.description}
            </div>
          )}
        </div>

        <div className="design-form-field">
          <label htmlFor="design-notes">Notes</label>
          <textarea
            id="design-notes"
            value={values.notes}
            onChange={handleChange("notes")}
            placeholder="Optional notes for the design"
            rows="3"
            maxLength={255}
            aria-invalid={validationErrors.notes ? "true" : "false"}
          />
          {validationErrors.notes && (
            <div className="design-field-error">{validationErrors.notes}</div>
          )}
        </div>

        {(validationErrors.shapes || errorMessage || validationErrors.base) && (
          <div className="design-form-error">
            {validationErrors.shapes || validationErrors.base || errorMessage}
          </div>
        )}

        <div className="design-form-actions">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={!isValid || isSaving}>
            {isSaving ? "Saving…" : "Save Design"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateDesignForm;
