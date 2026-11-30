import React, { useState } from "react";
import "./App.css";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const GENERATE_URL =
  `${API_URL}/api/documents/generate-company-name-change`;

const initialForm = {
  oldCompanyName: "",
  newCompanyName: "",
  cin: "",
  registeredOffice: "",
  directorName: "",
  din: "",
  date: "",
  place: "",
  noticeDate: "",
  meetingDate: "",
  meetingTime: "",
  meetingPlace: ""
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  maxLength
}) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label} <span className="required">*</span>
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        required
      />
    </div>
  );
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder = ""
}) {
  return (
    <div className="field full-width">
      <label htmlFor={name}>
        {label} <span className="required">*</span>
      </label>

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows="3"
        required
      />
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [loadingFormat, setLoadingFormat] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "cin") {
      updatedValue = value.toUpperCase();
    }

    if (name === "din") {
      updatedValue = value.replace(/\D/g, "").slice(0, 8);
    }

    setForm((previous) => ({
      ...previous,
      [name]: updatedValue
    }));

    setMessage("");
    setMessageType("");
  }

  function validateForm() {
    const requiredFields = Object.keys(initialForm);

    const missingFields = requiredFields.filter(
      (field) => !String(form[field] || "").trim()
    );

    if (missingFields.length) {
      return "Please fill all required fields: " +
        missingFields.join(", ");
    }

    if (
      form.oldCompanyName.trim().toLowerCase() ===
      form.newCompanyName.trim().toLowerCase()
    ) {
      return "New company name must be different from existing company name.";
    }

    if (!/^[A-Z0-9]{21}$/.test(form.cin.trim().toUpperCase())) {
      return "CIN must contain exactly 21 alphanumeric characters.";
    }

    if (!/^\d{8}$/.test(form.din.trim())) {
      return "DIN must contain exactly 8 digits.";
    }

    return "";
  }

  async function generateDocuments(format) {
    if (loadingFormat) return;

    const validationError = validateForm();

    if (validationError) {
      setMessage(validationError);
      setMessageType("error");
      return;
    }

    setLoadingFormat(format);
    setMessage("");
    setMessageType("");

    try {
      const payload = {
        ...form,
        oldCompanyName: form.oldCompanyName.trim(),
        newCompanyName: form.newCompanyName.trim(),
        cin: form.cin.trim().toUpperCase(),
        registeredOffice: form.registeredOffice.trim(),
        directorName: form.directorName.trim(),
        din: form.din.trim(),
        place: form.place.trim(),
        meetingPlace: form.meetingPlace.trim(),
        outputFormat: format
      };

      const response = await fetch(GENERATE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
          errorData.error ||
          errorData.message ||
          "Document generation failed."
        );
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error("Generated document is empty.");
      }

      const fileURL = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileURL;
      link.download =
        format === "pdf"
          ? "Company_Name_Change_Complete.pdf"
          : "Company_Name_Change_Complete.docx";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileURL);

      setMessage(
        format === "pdf"
          ? "All four documents have been combined into one PDF and downloaded successfully!"
          : "All four documents have been combined into one Word file and downloaded successfully!"
      );

      setMessageType("success");

    } catch (error) {
      console.error("Document generation error:", error);
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");

    } finally {
      setLoadingFormat("");
    }
  }

  function resetForm() {
    if (loadingFormat) return;

    setForm({ ...initialForm });
    setMessage("");
    setMessageType("");
  }

  return (
    <main className="container">

      <header className="header">
        <div className="header-icon">📄</div>

        <p className="eyebrow">
          DOCUMENT AUTOMATION SYSTEM
        </p>

        <h1>Company Name Change</h1>

        <p className="subtitle">
          Generate all four legal documents in one Word file
          or one PDF file.
        </p>
      </header>

      <section className="panel">
        <form onSubmit={(event) => event.preventDefault()}>

          {/* COMPANY DETAILS */}
          <section className="form-section">
            <div className="section-heading">
              <span>01</span>
              <div>
                <h2>Company Details</h2>
                <p>Enter existing and proposed company information.</p>
              </div>
            </div>

            <div className="form-grid">
              <Field
                label="Existing Company Name"
                name="oldCompanyName"
                value={form.oldCompanyName}
                onChange={handleChange}
                placeholder="Enter current company name"
              />

              <Field
                label="Proposed New Company Name"
                name="newCompanyName"
                value={form.newCompanyName}
                onChange={handleChange}
                placeholder="Enter proposed company name"
              />

              <Field
                label="CIN"
                name="cin"
                value={form.cin}
                onChange={handleChange}
                placeholder="Enter 21-character CIN"
                maxLength={21}
              />

              <TextAreaField
                label="Registered Office Address"
                name="registeredOffice"
                value={form.registeredOffice}
                onChange={handleChange}
                placeholder="Enter complete registered office address"
              />
            </div>
          </section>

          {/* DIRECTOR DETAILS */}
          <section className="form-section">
            <div className="section-heading">
              <span>02</span>
              <div>
                <h2>Director Details</h2>
                <p>Enter director information.</p>
              </div>
            </div>

            <div className="form-grid">
              <Field
                label="Director Name"
                name="directorName"
                value={form.directorName}
                onChange={handleChange}
                placeholder="Enter director full name"
              />

              <Field
                label="DIN"
                name="din"
                value={form.din}
                onChange={handleChange}
                placeholder="Enter 8-digit DIN"
                maxLength={8}
              />
            </div>
          </section>

          {/* MEETING DETAILS */}
          <section className="form-section">
            <div className="section-heading">
              <span>03</span>
              <div>
                <h2>Meeting Details</h2>
                <p>Enter EGM meeting and notice information.</p>
              </div>
            </div>

            <div className="form-grid">
              <Field
                label="Meeting Date"
                name="meetingDate"
                type="date"
                value={form.meetingDate}
                onChange={handleChange}
              />

              <Field
                label="Meeting Time"
                name="meetingTime"
                type="time"
                value={form.meetingTime}
                onChange={handleChange}
              />

              <Field
                label="Meeting Place"
                name="meetingPlace"
                value={form.meetingPlace}
                onChange={handleChange}
                placeholder="Enter meeting location"
              />

              <Field
                label="Notice Date"
                name="noticeDate"
                type="date"
                value={form.noticeDate}
                onChange={handleChange}
              />
            </div>
          </section>

          {/* DECLARATION DETAILS */}
          <section className="form-section">
            <div className="section-heading">
              <span>04</span>
              <div>
                <h2>Declaration & Signing Details</h2>
                <p>Enter document date and signing place.</p>
              </div>
            </div>

            <div className="form-grid">
              <Field
                label="Document Date"
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
              />

              <Field
                label="Place"
                name="place"
                value={form.place}
                onChange={handleChange}
                placeholder="Enter signing place"
              />
            </div>
          </section>

          {/* MESSAGE */}
          {message && (
            <div
              className={`message ${messageType}`}
              role="alert"
            >
              <span>
                {messageType === "success" ? "✓" : "!"}
              </span>
              {message}
            </div>
          )}

          {/* DOWNLOAD BUTTONS */}
          <div className="actions">

            <button
              type="button"
              className="generate-btn"
              onClick={() => generateDocuments("docx")}
              disabled={Boolean(loadingFormat)}
            >
              {loadingFormat === "docx" ? (
                <>
                  <span className="spinner"></span>
                  Generating Word...
                </>
              ) : (
                <>
                  <span>📄</span>
                  Download Word
                </>
              )}
            </button>

            <button
              type="button"
              className="generate-btn pdf-btn"
              onClick={() => generateDocuments("pdf")}
              disabled={Boolean(loadingFormat)}
            >
              {loadingFormat === "pdf" ? (
                <>
                  <span className="spinner"></span>
                  Generating PDF...
                </>
              ) : (
                <>
                  <span>📕</span>
                  Download PDF
                </>
              )}
            </button>

            <button
              type="button"
              className="reset-btn"
              onClick={resetForm}
              disabled={Boolean(loadingFormat)}
            >
              Reset Form
            </button>

          </div>

          <p className="download-note">
            Declaration, EGM Notice, BOD Resolution and MOA
            will be combined into one file. Choose Word or PDF.
          </p>

        </form>
      </section>

      <footer className="footer">
        Legal Document Generator | Company Name Change Automation
      </footer>

    </main>
  );
}
