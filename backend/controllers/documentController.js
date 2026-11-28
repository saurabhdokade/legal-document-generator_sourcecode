const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");
const PizZip = require("pizzip");
const Docxtemplater = require("docxtemplater");
const db = require("../config/db");

const TEMPLATE_FILES = {
  declaration: "declaration.docx",
  egm: "egm_notice.docx"
};

// ------------------------------------
// FORMAT DATE
// ------------------------------------
function formatDate(value) {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  const day = date.getDate();

  const suffix =
    day % 10 === 1 && day !== 11 ? "st" :
    day % 10 === 2 && day !== 12 ? "nd" :
    day % 10 === 3 && day !== 13 ? "rd" : "th";

  const month = date.toLocaleString("en-IN", {
    month: "long"
  });

  return `${day}${suffix} ${month}, ${date.getFullYear()}`;
}

// ------------------------------------
// GENERATE PDF
// ------------------------------------
function generatePDF(data, documentType) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: 65,
        bottom: 65,
        left: 65,
        right: 65
      },
      bufferPages: true
    });

    const chunks = [];

    doc.on("data", chunk => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    const width =
      doc.page.width -
      doc.page.margins.left -
      doc.page.margins.right;

    function center(text, size = 11, bold = false) {
      doc
        .font(bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(size)
        .text(String(text || ""), {
          width,
          align: "center",
          lineGap: 4
        });

      doc.moveDown(0.5);
    }

    function heading(text, size = 14) {
      doc.moveDown(0.6);

      doc
        .font("Helvetica-Bold")
        .fontSize(size)
        .text(text, {
          width,
          align: "center"
        });

      doc.moveDown(0.7);
    }

    function section(text) {
      doc.moveDown(0.5);

      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .text(text, {
          width,
          align: "center",
          underline: true
        });

      doc.moveDown(0.6);
    }

    function companyDetails() {
      center(data.companyName, 13, true);
      center(`CIN: ${data.cin}`);
      center(`Registered Office: ${data.registeredOffice}`);
    }

    function directorDetails() {
      center(data.directorName, 12, true);
      center(`DIN: ${data.din}`);
    }

    if (documentType === "declaration") {
      heading("DECLARATION", 18);

      companyDetails();

      section("DECLARATION");

      center(
        "I hereby declare that the information and particulars provided " +
        "in this document are true and correct to the best of my knowledge."
      );

      section("VERIFICATION");

      center(
        "I hereby verify that the contents of this declaration are true " +
        "and correct to the best of my knowledge and belief."
      );

      center(`Date: ${data.date}`);
      center(`Place: ${data.place}`);

      doc.moveDown(2);

      directorDetails();
      center("____________________________");
      center("Signature of Director", 11, true);

    } else {
      heading("NOTICE OF EXTRAORDINARY GENERAL MEETING", 16);

      companyDetails();

      section("NOTICE");

      center(`Notice Date: ${data.noticeDate}`);

      center(
        `Notice is hereby given that an Extraordinary General Meeting ` +
        `of ${data.companyName} will be held on ${data.meetingDate} ` +
        `at ${data.meetingTime} at ${data.meetingPlace}.`
      );

      section("SPECIAL BUSINESS");

      center(
        "To consider and, if thought fit, to pass the proposed resolution " +
        "regarding the change of the company's name."
      );

      section("PROPOSED COMPANY NAME");

      center(`Current Name: ${data.companyName}`, 11, true);
      center(`Proposed New Name: ${data.proposedCompanyName}`, 11, true);

      section("RESOLUTION");

      center(
        `To consider and approve the proposal for changing the name ` +
        `from ${data.companyName} to ${data.proposedCompanyName}, ` +
        `subject to applicable approvals.`
      );

      section("NOTES");

      center(
        "Members are requested to attend the meeting at the date, time " +
        "and place mentioned in this notice."
      );

      section("EXPLANATORY STATEMENT");

      center(
        `The proposed change of name from ${data.companyName} to ` +
        `${data.proposedCompanyName} is placed before the members ` +
        `for their consideration and approval.`
      );

      center(`Date: ${data.noticeDate}`);

      doc.moveDown(1);

      directorDetails();
      center("____________________________");
      center("Signature of Director", 11, true);
    }

    const range = doc.bufferedPageRange();

    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(range.start + i);

      doc
        .font("Helvetica")
        .fontSize(9)
        .text(
          `Page ${i + 1}`,
          doc.page.margins.left,
          doc.page.height - 40,
          {
            width,
            align: "center"
          }
        );
    }

    doc.end();
  });
}

// ------------------------------------
// DATABASE HEALTH CHECK
// ------------------------------------
async function healthCheck(req, res) {
  try {
    await db.query("SELECT 1");

    return res.json({
      success: true,
      message: "Database connected successfully"
    });

  } catch (error) {
    console.error("Database error:", error);

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message
    });
  }
}

// ------------------------------------
// GENERATE DOCUMENT
// ------------------------------------
async function generateDocument(req, res) {
  let connection = null;

  try {
    const {
      documentType,
      outputFormat,
      companyName,
      cin,
      registeredOffice,
      directorName,
      din,
      date,
      place,
      proposedCompanyName,
      meetingDate,
      meetingTime,
      meetingPlace,
      noticeDate
    } = req.body || {};

    // 1. VALIDATE DOCUMENT TYPE
    if (!["declaration", "egm"].includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type."
      });
    }

    // 2. VALIDATE OUTPUT FORMAT
    if (!["docx", "pdf"].includes(outputFormat)) {
      return res.status(400).json({
        success: false,
        message: "Invalid output format."
      });
    }

    // 3. VALIDATE REQUIRED FIELDS
    const requiredFields = [
      "companyName",
      "cin",
      "registeredOffice",
      "directorName",
      "din"
    ];

    if (documentType === "declaration") {
      requiredFields.push("date", "place");
    } else {
      requiredFields.push(
        "proposedCompanyName",
        "meetingDate",
        "meetingTime",
        "meetingPlace",
        "noticeDate"
      );
    }

    const missingFields = requiredFields.filter(field => {
      const value = req.body[field];

      return (
        value === undefined ||
        value === null ||
        !String(value).trim()
      );
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
        missingFields
      });
    }

    // 4. PREPARE DATA
    const data = {
      companyName: companyName.trim(),
      currentCompanyName: companyName.trim(),
      cin: cin.trim().toUpperCase(),
      registeredOffice: registeredOffice.trim(),
      directorName: directorName.trim(),
      din: din.trim().toUpperCase(),
      date: formatDate(date),
      place: (place || "").trim(),
      proposedCompanyName: (proposedCompanyName || "").trim(),
      meetingDate: formatDate(meetingDate),
      meetingTime: (meetingTime || "").trim(),
      meetingPlace: (meetingPlace || "").trim(),
      noticeDate: formatDate(noticeDate)
    };

    // 5. START DATABASE TRANSACTION
    connection = await db.getConnection();

    await connection.beginTransaction();

    // ------------------------------------
    // 6. CHECK DUPLICATE COMPANY BY CIN
    // ------------------------------------
    const [companies] = await connection.query(
      `SELECT id
       FROM companies
       WHERE cin = ?
       LIMIT 1
       FOR UPDATE`,
      [data.cin]
    );

    if (companies.length > 0) {
      await connection.rollback();
      connection.release();
      connection = null;

      return res.status(409).json({
        success: false,
        message: "Company or Director already exists.",
        duplicateType: "company",
        field: "cin"
      });
    }

    // ------------------------------------
    // 7. CHECK DUPLICATE DIRECTOR BY DIN
    // ------------------------------------
    const [directors] = await connection.query(
      `SELECT id
       FROM directors
       WHERE din = ?
       LIMIT 1
       FOR UPDATE`,
      [data.din]
    );

    if (directors.length > 0) {
      await connection.rollback();
      connection.release();
      connection = null;

      return res.status(409).json({
        success: false,
        message: "Company or Director already exists.",
        duplicateType: "director",
        field: "din"
      });
    }

    // ------------------------------------
    // 8. INSERT NEW COMPANY
    // ------------------------------------
    const [companyResult] = await connection.query(
      `INSERT INTO companies
       (company_name, cin, registered_office)
       VALUES (?, ?, ?)`,
      [
        data.companyName,
        data.cin,
        data.registeredOffice
      ]
    );

    const companyId = companyResult.insertId;

    // ------------------------------------
    // 9. INSERT NEW DIRECTOR
    // ------------------------------------
    await connection.query(
      `INSERT INTO directors
       (company_id, director_name, din)
       VALUES (?, ?, ?)`,
      [
        companyId,
        data.directorName,
        data.din
      ]
    );

    // ------------------------------------
    // 10. GENERATE PDF OR WORD
    // ------------------------------------
    let fileBuffer;
    let filename;
    let contentType;

    if (outputFormat === "pdf") {
      fileBuffer = await generatePDF(data, documentType);

      filename =
        documentType === "declaration"
          ? "Declaration.pdf"
          : "EGM_Notice.pdf";

      contentType = "application/pdf";

    } else {
      const templatePath = path.join(
        __dirname,
        "../templates",
        TEMPLATE_FILES[documentType]
      );

      if (!fs.existsSync(templatePath)) {
        throw new Error(
          `Word template not found: ${TEMPLATE_FILES[documentType]}`
        );
      }

      const content = fs.readFileSync(templatePath);

      if (!content.length) {
        throw new Error("Word template is empty.");
      }

      const zip = new PizZip(content);

      const doc = new Docxtemplater(zip, {
        delimiters: {
          start: "{{",
          end: "}}"
        },
        paragraphLoop: true,
        linebreaks: true
      });

      doc.render(data);

      fileBuffer = doc.getZip().generate({
        type: "nodebuffer",
        compression: "DEFLATE"
      });

      filename =
        documentType === "declaration"
          ? "Declaration.docx"
          : "EGM_Notice.docx";

      contentType =
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      throw new Error("Generated document is empty.");
    }

    // ------------------------------------
    // 11. SAVE DOCUMENT HISTORY
    // ------------------------------------
    // Date is not used for duplicate checking.
    // Every successful generation gets a history row.

    await connection.query(
      `INSERT INTO generated_documents
       (
         company_id,
         document_type,
         meeting_date,
         created_by_director_din
       )
       VALUES (?, ?, ?, ?)`,
      [
        companyId,
        documentType,
        documentType === "egm" ? meetingDate : null,
        data.din
      ]
    );

    // ------------------------------------
    // 12. COMMIT TRANSACTION
    // ------------------------------------
    await connection.commit();

    connection.release();
    connection = null;

    // ------------------------------------
    // 13. DOWNLOAD FILE
    // ------------------------------------
    res.setHeader("Content-Type", contentType);

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    res.setHeader("Content-Length", fileBuffer.length);

    return res.send(fileBuffer);

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Rollback error:", rollbackError);
      }

      connection.release();
      connection = null;
    }

    console.error("Document generation error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Company or Director already exists."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Document generation failed.",
      error: error.message
    });
  }
}

module.exports = {
  generateDocument,
  healthCheck
};
