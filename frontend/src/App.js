
// import React, { useState } from "react";
// import "./App.css";

// const API_URL =
//   process.env.REACT_APP_API_URL || "http://localhost:5000";

// const initial = {
//   documentType: "declaration",

//   companyName: "",
//   cin: "",
//   registeredOffice: "",
//   directorName: "",
//   din: "",

//   date: "",
//   place: "",

//   proposedCompanyName: "",
//   meetingDate: "",
//   meetingTime: "",
//   meetingPlace: "",
//   noticeDate: ""
// };

// function Field({
//   label,
//   name,
//   value,
//   onChange,
//   type = "text",
//   required = true
// }) {
//   return (
//     <label className="field">
//       <span>
//         {label}
//         {required && " *"}
//       </span>

//       <input
//         name={name}
//         type={type}
//         value={value}
//         onChange={onChange}
//         required={required}
//       />
//     </label>
//   );
// }

// export default function App() {
//   const [form, setForm] = useState(initial);
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState("");
//   const [messageType, setMessageType] = useState("");

//   const isDeclaration = form.documentType === "declaration";

//   /* UPDATE FORM */

//   const update = (event) => {
//     const { name, value } = event.target;

//     setForm((current) => ({
//       ...current,
//       [name]: value
//     }));
//   };

//   /* GENERATE WORD OR PDF */

//   async function submit(event, format) {
//     event.preventDefault();

//     if (loading) return;

//     setLoading(true);
//     setMessage("");
//     setMessageType("");

//     try {
//       const payload = {
//         ...form,
//         outputFormat: format
//       };

//       const response = await fetch(
//         `${API_URL}/api/documents/generate`,
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json"
//           },
//           body: JSON.stringify(payload)
//         }
//       );

//       if (!response.ok) {
//         const error = await response.json().catch(() => ({}));

//         const details = error.missingFields
//           ? ` Missing fields: ${error.missingFields.join(", ")}`
//           : error.error
//           ? ` ${error.error}`
//           : "";

//         throw new Error(
//           (error.message || "Document generation failed.") +
//           details
//         );
//       }

//       const blob = await response.blob();

//       if (!blob.size) {
//         throw new Error("Generated file is empty.");
//       }

//       const filename =
//         form.documentType === "declaration"
//           ? `Declaration.${format}`
//           : `EGM_Notice.${format}`;

//       const fileURL = window.URL.createObjectURL(blob);

//       const link = document.createElement("a");

//       link.href = fileURL;
//       link.download = filename;

//       document.body.appendChild(link);
//       link.click();
//       link.remove();

//       window.URL.revokeObjectURL(fileURL);

//       setMessage(
//         `${filename} generated and downloaded successfully.`
//       );

//       setMessageType("success");

//     } catch (error) {
//       setMessage(error.message || "Something went wrong.");
//       setMessageType("error");

//     } finally {
//       setLoading(false);
//     }
//   }

//   /* RESET FORM */

//   function resetForm() {
//     setForm(initial);
//     setMessage("");
//     setMessageType("");
//   }

//   return (
//     <main className="container">

//       {/* HEADER */}

//       <header className="header">
//         <p className="eyebrow">
//           DOCUMENT AUTOMATION SYSTEM
//         </p>

//         <h1>Legal Document Generator</h1>

//         <p>
//           Enter company, director and meeting details
//           to generate legal documents.
//         </p>
//       </header>

//       {/* MAIN FORM */}

//       <form className="panel">

//         {/* DOCUMENT TYPE */}

//         <h2>Document Settings</h2>

//         <label className="field">
//           <span>Document Type *</span>

//           <select
//             name="documentType"
//             value={form.documentType}
//             onChange={update}
//           >
//             <option value="declaration">
//               Declaration Document
//             </option>

//             <option value="egm">
//               EGM Notice Document
//             </option>
//           </select>
//         </label>

//         {/* COMPANY DETAILS */}

//         <h2>Company Details</h2>

//         <div className="grid">

//           <Field
//             label="Company Name / Current Company Name"
//             name="companyName"
//             value={form.companyName}
//             onChange={update}
//           />

//           <Field
//             label="CIN"
//             name="cin"
//             value={form.cin}
//             onChange={update}
//           />

//           <Field
//             label="Registered Office"
//             name="registeredOffice"
//             value={form.registeredOffice}
//             onChange={update}
//           />

//           <Field
//             label="Director Name"
//             name="directorName"
//             value={form.directorName}
//             onChange={update}
//           />

//           <Field
//             label="DIN"
//             name="din"
//             value={form.din}
//             onChange={update}
//           />

//         </div>

//         {/* DECLARATION DETAILS */}

//         {isDeclaration ? (
//           <>
//             <h2>Declaration Details</h2>

//             <div className="grid">

//               <Field
//                 label="Date"
//                 name="date"
//                 type="date"
//                 value={form.date}
//                 onChange={update}
//               />

//               <Field
//                 label="Place"
//                 name="place"
//                 value={form.place}
//                 onChange={update}
//               />

//             </div>
//           </>
//         ) : (

//           /* EGM DETAILS */

//           <>
//             <h2>EGM Details</h2>

//             <div className="grid">

//               <Field
//                 label="Proposed New Company Name"
//                 name="proposedCompanyName"
//                 value={form.proposedCompanyName}
//                 onChange={update}
//               />

//               <Field
//                 label="Meeting Date"
//                 name="meetingDate"
//                 type="date"
//                 value={form.meetingDate}
//                 onChange={update}
//               />

//               <Field
//                 label="Meeting Time"
//                 name="meetingTime"
//                 type="time"
//                 value={form.meetingTime}
//                 onChange={update}
//               />

//               <Field
//                 label="Meeting Place"
//                 name="meetingPlace"
//                 value={form.meetingPlace}
//                 onChange={update}
//               />

//               <Field
//                 label="Notice Date"
//                 name="noticeDate"
//                 type="date"
//                 value={form.noticeDate}
//                 onChange={update}
//               />

//             </div>
//           </>
//         )}

//         {/* DOWNLOAD BUTTONS */}

//         <h2>Generate Document</h2>

//         <div className="actions">

//           <button
//             type="button"
//             className="word-btn"
//             disabled={loading}
//             onClick={(event) => submit(event, "docx")}
//           >
//             {loading ? (
//               "Generating..."
//             ) : (
//               <>
//                 <span>📘</span> Download Word
//               </>
//             )}
//           </button>

//           <button
//             type="button"
//             className="pdf-btn"
//             disabled={loading}
//             onClick={(event) => submit(event, "pdf")}
//           >
//             {loading ? (
//               "Generating..."
//             ) : (
//               <>
//                 <span>📕</span> Download PDF
//               </>
//             )}
//           </button>

//           <button
//             type="button"
//             className="reset-btn"
//             disabled={loading}
//             onClick={resetForm}
//           >
//             Reset
//           </button>

//         </div>

//         {/* SUCCESS / ERROR MESSAGE */}

//         {message && (
//           <p
//             className={`message ${messageType}`}
//             role="status"
//           >
//             {message}
//           </p>
//         )}

//       </form>

//       {/* FOOTER */}

//       <footer>
//         <p>
//           Legal Document Generator | Word and PDF Download
//         </p>
//       </footer>

//     </main>
//   );
// }

import React, { useState } from "react";
import "./App.css";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const initialForm = {
  documentType: "declaration",
  companyName: "",
  cin: "",
  registeredOffice: "",
  directorName: "",
  din: "",
  date: "",
  place: "",
  proposedCompanyName: "",
  meetingDate: "",
  meetingTime: "",
  meetingPlace: "",
  noticeDate: ""
};

function Field({ label, name, value, onChange, type = "text" }) {
  return (
    <label className="field">
      <span>{label} *</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required
      />
    </label>
  );
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const isDeclaration = form.documentType === "declaration";

  function update(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));

    setMessage("");
  }

  async function generateDocument(format) {
    if (loading) return;

    const requiredFields = [
      "companyName",
      "cin",
      "registeredOffice",
      "directorName",
      "din",
      ...(isDeclaration
        ? ["date", "place"]
        : [
            "proposedCompanyName",
            "meetingDate",
            "meetingTime",
            "meetingPlace",
            "noticeDate"
          ])
    ];

    const missing = requiredFields.filter(
      (field) => !String(form[field] || "").trim()
    );

    if (missing.length > 0) {
      setMessage(
        "Please fill all required fields: " + missing.join(", ")
      );
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const payload = {
        ...form,
        outputFormat: format
      };

      const response = await fetch(
        `${API_URL}/api/documents/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        throw new Error(
          error.message || error.error || "Document generation failed."
        );
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error("Generated file is empty.");
      }

      const filename =
        form.documentType === "declaration"
          ? `Declaration.${format}`
          : `EGM_Notice.${format}`;

      const fileURL = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileURL;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 1000);

      setMessage(`${filename} downloaded successfully.`);
      setMessageType("success");

    } catch (error) {
      setMessage(error.message);
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setMessage("");
    setMessageType("");
  }

  return (
    <main className="container">
      <header className="header">
        <p className="eyebrow">DOCUMENT AUTOMATION SYSTEM</p>
        <h1>Legal Document Generator</h1>
        <p>
          Generate Declaration and EGM Notice documents in Word and PDF.
        </p>
      </header>

      <section className="panel">
        <h2>Document Settings</h2>

        <label className="field">
          <span>Document Type *</span>
          <select
            name="documentType"
            value={form.documentType}
            onChange={update}
          >
            <option value="declaration">Declaration Document</option>
            <option value="egm">EGM Notice Document</option>
          </select>
        </label>

        <h2>
          {isDeclaration ? "Company Details" : "Company Details"}
        </h2>

        <div className="grid">
          <Field
            label={isDeclaration ? "Company Name" : "Current Company Name"}
            name="companyName"
            value={form.companyName}
            onChange={update}
          />

          <Field
            label="CIN"
            name="cin"
            value={form.cin}
            onChange={update}
          />

          <Field
            label="Registered Office"
            name="registeredOffice"
            value={form.registeredOffice}
            onChange={update}
          />

          <Field
            label="Director Name"
            name="directorName"
            value={form.directorName}
            onChange={update}
          />

          <Field
            label="DIN"
            name="din"
            value={form.din}
            onChange={update}
          />
        </div>

        {isDeclaration ? (
          <>
            <h2>Declaration Details</h2>

            <div className="grid">
              <Field
                label="Date"
                name="date"
                type="date"
                value={form.date}
                onChange={update}
              />

              <Field
                label="Place"
                name="place"
                value={form.place}
                onChange={update}
              />
            </div>
          </>
        ) : (
          <>
            <h2>EGM Details</h2>

            <div className="grid">
              <Field
                label="Proposed New Company Name"
                name="proposedCompanyName"
                value={form.proposedCompanyName}
                onChange={update}
              />

              <Field
                label="Meeting Date"
                name="meetingDate"
                type="date"
                value={form.meetingDate}
                onChange={update}
              />

              <Field
                label="Meeting Time"
                name="meetingTime"
                type="time"
                value={form.meetingTime}
                onChange={update}
              />

              <Field
                label="Meeting Place"
                name="meetingPlace"
                value={form.meetingPlace}
                onChange={update}
              />

              <Field
                label="Notice Date"
                name="noticeDate"
                type="date"
                value={form.noticeDate}
                onChange={update}
              />
            </div>
          </>
        )}

        <h2>Generate Document</h2>

        <div className="actions">
          <button
            type="button"
            className="word-btn"
            disabled={loading}
            onClick={() => generateDocument("docx")}
          >
            {loading ? "Generating..." : "📘 Download Word"}
          </button>

          <button
            type="button"
            className="pdf-btn"
            disabled={loading}
            onClick={() => generateDocument("pdf")}
          >
            {loading ? "Generating..." : "📕 Download PDF"}
          </button>

          <button
            type="button"
            className="reset-btn"
            disabled={loading}
            onClick={resetForm}
          >
            Reset
          </button>
        </div>

        {message && (
          <p className={`message ${messageType}`} role="status">
            {message}
          </p>
        )}
      </section>

      <footer>
        Legal Document Generator | Word and PDF Download
      </footer>
    </main>
  );
}
