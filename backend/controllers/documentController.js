const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");
const PizZip = require("pizzip");
const Docxtemplater = require("docxtemplater");
const DocxMerger = require("@valentiniljaz/docx-merger");

const TEMPLATE_DIR = path.join(__dirname, "..", "templates");

const TEMPLATE_FILES = [
  "declaration.docx",
  "egm_notice.docx",
  "bod_resolution_name_change.docx",
  "moa.docx"
];

// --------------------------------------
// FORMAT DATE
// --------------------------------------

function formatDate(value) {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

// --------------------------------------
// VALIDATE FORM DATA
// --------------------------------------

function validateData(data) {
  const requiredFields = [
    "oldCompanyName",
    "newCompanyName",
    "cin",
    "registeredOffice",
    "directorName",
    "din",
    "date",
    "place",
    "noticeDate",
    "meetingDate",
    "meetingTime",
    "meetingPlace"
  ];

  const missingFields = requiredFields.filter(
    (field) => !String(data[field] || "").trim()
  );

  if (missingFields.length) {
    return {
      valid: false,
      message: "Please fill all required fields.",
      missingFields
    };
  }

  if (
    data.oldCompanyName.trim().toLowerCase() ===
    data.newCompanyName.trim().toLowerCase()
  ) {
    return {
      valid: false,
      message: "New company name must be different from existing company name."
    };
  }

  if (!/^[A-Z0-9]{21}$/.test(data.cin.trim().toUpperCase())) {
    return {
      valid: false,
      message: "CIN must contain exactly 21 alphanumeric characters."
    };
  }

  if (!/^\d{8}$/.test(data.din.trim())) {
    return {
      valid: false,
      message: "DIN must contain exactly 8 digits."
    };
  }

  return { valid: true };
}

// --------------------------------------
// CHECK WORD TEMPLATES
// --------------------------------------

function checkTemplates() {
  const problems = [];

  for (const file of TEMPLATE_FILES) {
    const filePath = path.join(TEMPLATE_DIR, file);

    if (!fs.existsSync(filePath)) {
      problems.push(`${file} is missing`);
      continue;
    }

    if (fs.statSync(filePath).size === 0) {
      problems.push(`${file} is empty (0 bytes)`);
    }
  }

  if (problems.length) {
    throw new Error(problems.join("; "));
  }
}

// --------------------------------------
// PREPARE TEMPLATE DATA
// --------------------------------------

function prepareDocumentData(data) {
  const oldName = data.oldCompanyName.trim();
  const newName = data.newCompanyName.trim();
  const director = data.directorName.trim();

  return {
    oldCompanyName: oldName,
    currentCompanyName: oldName,
    existingCompanyName: oldName,

    newCompanyName: newName,
    proposedCompanyName: newName,

    cin: data.cin.trim().toUpperCase(),

    registeredOffice: data.registeredOffice.trim(),
    address: data.registeredOffice.trim(),

    directorName: director,
    director,
    din: data.din.trim(),

    date: formatDate(data.date),
    place: data.place.trim(),

    noticeDate: formatDate(data.noticeDate),
    meetingDate: formatDate(data.meetingDate),
    meetingTime: data.meetingTime,
    meetingPlace: data.meetingPlace.trim(),

    rawDate: data.date,
    rawNoticeDate: data.noticeDate,
    rawMeetingDate: data.meetingDate
  };
}

// --------------------------------------
// GENERATE ONE WORD DOCUMENT
// --------------------------------------

function generateWordDocument(templateName, documentData) {
  const templatePath = path.join(TEMPLATE_DIR, templateName);

  const content = fs.readFileSync(templatePath);
  const zip = new PizZip(content);

  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    delimiters: {
      start: "{{",
      end: "}}"
    }
  });

  doc.render(documentData);

  return doc.getZip().generate({
    type: "nodebuffer",
    compression: "DEFLATE"
  });
}

// --------------------------------------
// MERGE FOUR WORD DOCUMENTS
// --------------------------------------

async function mergeWordDocuments(documentBuffers) {
  const binaryFiles = documentBuffers.map((buffer) =>
    buffer.toString("binary")
  );

  const merger = new DocxMerger();

  await merger.initialize(
    { pageBreak: true },
    binaryFiles
  );

  const result = await merger.save("nodebuffer");

  return Buffer.isBuffer(result)
    ? result
    : Buffer.from(result);
}

// --------------------------------------
// PDF HELPER: ADD HEADING
// --------------------------------------

function addHeading(doc, heading) {
  doc.moveDown(1);

  doc
    .font("Helvetica-Bold")
    .fontSize(17)
    .fillColor("#172554")
    .text(heading, {
      align: "center"
    });

  doc.moveDown(1);

  doc
    .strokeColor("#94A3B8")
    .lineWidth(1)
    .moveTo(55, doc.y)
    .lineTo(540, doc.y)
    .stroke();

  doc.moveDown(1);
}

// --------------------------------------
// PDF HELPER: ADD PARAGRAPH
// --------------------------------------

function addParagraph(doc, text) {
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#222222")
    .text(String(text || ""), {
      align: "justify",
      lineGap: 4,
      paragraphGap: 7
    });

  doc.moveDown(0.5);
}

// --------------------------------------
// PDF HELPER: ADD FIELD
// --------------------------------------

function addField(doc, label, value) {
  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor("#222222")
    .text(`${label}: `, {
      continued: true
    });

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#222222")
    .text(String(value || ""));

  doc.moveDown(0.5);
}

// --------------------------------------
// CREATE COMBINED PDF USING PDFKIT
// --------------------------------------

function generateCombinedPDF(data) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: {
          top: 55,
          bottom: 60,
          left: 55,
          right: 55
        },
        bufferPages: true,
        autoFirstPage: true
      });

      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));

      doc.on("error", reject);

      doc.on("end", () => {
        resolve(Buffer.concat(chunks));
      });

      // --------------------------------
      // PAGE FOOTER
      // --------------------------------

      function addFooter() {
        const range = doc.bufferedPageRange();

        for (let i = range.start; i < range.start + range.count; i++) {
          doc.switchToPage(i);

          const footerY = doc.page.height - 40;
          

          doc
            .font("Helvetica")
            .fontSize(8)
            .fillColor("#64748B")
            .text(
              `Company Name Change | Page ${i + 1}`,
              55,
              footerY,
              {
                align: "center",
                width: doc.page.width - 110
              }
            );
        }
      }

      // =================================
      // DOCUMENT 1: DECLARATION
      // =================================

      addHeading(doc, "DECLARATION");

      addParagraph(
        doc,
        "Declaration regarding the proposed change of company name."
      );

      addParagraph(
        doc,
        `I, ${data.directorName}, Director of ${data.oldCompanyName}, bearing DIN ${data.din}, hereby provide the following company details and declaration information.`
      );

      addField(doc, "Existing Company Name", data.oldCompanyName);
      addField(doc, "Proposed Company Name", data.newCompanyName);
      addField(doc, "CIN", data.cin);
      addField(doc, "Registered Office", data.registeredOffice);
      addField(doc, "Director Name", data.directorName);
      addField(doc, "DIN", data.din);
      addField(doc, "Date", data.date);
      addField(doc, "Place", data.place);

      addParagraph(
        doc,
        "I hereby declare that the information provided above is true and correct to the best of my knowledge."
      );

      addParagraph(doc, "Signature of Director: __________________________");

      // =================================
      // DOCUMENT 2: EGM NOTICE
      // =================================

      doc.addPage();

      addHeading(doc, "NOTICE OF EXTRAORDINARY GENERAL MEETING");

      addParagraph(
        doc,
        `Notice is hereby given that an Extraordinary General Meeting of the members of ${data.oldCompanyName} will be held on the following date, time and place.`
      );

      addField(doc, "Company Name", data.oldCompanyName);
      addField(doc, "CIN", data.cin);
      addField(doc, "Notice Date", data.noticeDate);
      addField(doc, "Meeting Date", data.meetingDate);
      addField(doc, "Meeting Time", data.meetingTime);
      addField(doc, "Meeting Place", data.meetingPlace);

      addParagraph(
        doc,
        "SPECIAL BUSINESS"
      );

      addParagraph(
        doc,
        `To consider and, if thought fit, approve the proposal to change the name of the company from ${data.oldCompanyName} to ${data.newCompanyName}, subject to applicable approvals.`
      );

      addParagraph(
        doc,
        "By Order of the Board"
      );

      addField(doc, "Director", data.directorName);
      addField(doc, "DIN", data.din);
      addField(doc, "Place", data.place);
      addField(doc, "Date", data.noticeDate);

      // =================================
      // DOCUMENT 3: BOD RESOLUTION
      // =================================

      doc.addPage();

      addHeading(doc, "BOARD OF DIRECTORS RESOLUTION");

      addParagraph(
        doc,
        `Certified true copy of the resolution passed at the meeting of the Board of Directors of ${data.oldCompanyName}.`
      );

      addField(doc, "Company Name", data.oldCompanyName);
      addField(doc, "CIN", data.cin);
      addField(doc, "Registered Office", data.registeredOffice);
      addField(doc, "Meeting Date", data.meetingDate);
      addField(doc, "Meeting Time", data.meetingTime);
      addField(doc, "Meeting Place", data.meetingPlace);

      addParagraph(
        doc,
        `RESOLVED THAT, subject to the approval of the members and other applicable authorities, the name of the company be changed from ${data.oldCompanyName} to ${data.newCompanyName}.`
      );

      addParagraph(
        doc,
        "RESOLVED FURTHER THAT the directors of the company be and are hereby authorised to take necessary steps, make applications and complete the required statutory formalities."
      );

      addField(doc, "Director Name", data.directorName);
      addField(doc, "DIN", data.din);
      addField(doc, "Date", data.date);
      addField(doc, "Place", data.place);

      // =================================
      // DOCUMENT 4: MOA
      // =================================

      doc.addPage();

      addHeading(doc, "MEMORANDUM OF ASSOCIATION");

      addParagraph(
        doc,
        `MEMORANDUM OF ASSOCIATION OF ${data.newCompanyName}`
      );

      addField(doc, "Existing Company Name", data.oldCompanyName);
      addField(doc, "Proposed Company Name", data.newCompanyName);
      addField(doc, "CIN", data.cin);
      addField(doc, "Registered Office", data.registeredOffice);

      addParagraph(
        doc,
        `The name of the company is ${data.newCompanyName}.`
      );

      addParagraph(
        doc,
        "The registered office of the company shall be situated in the State or Union Territory as applicable, subject to the provisions of the Companies Act and the approved constitutional documents."
      );

      addParagraph(
        doc,
        "All other clauses of the Memorandum of Association shall remain subject to the original approved Memorandum and applicable law."
      );

      addField(doc, "Director Name", data.directorName);
      addField(doc, "DIN", data.din);
      addField(doc, "Date", data.date);
      addField(doc, "Place", data.place);

      // Add page numbers and footer
      addFooter();

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
}

// --------------------------------------
// MAIN API CONTROLLER
// --------------------------------------

exports.generateCompanyNameChangeDocuments = async (req, res) => {
  try {
    const data = req.body || {};

    const outputFormat = String(
      data.outputFormat || req.query.outputFormat || "docx"
    ).toLowerCase();

    if (!["docx", "pdf"].includes(outputFormat)) {
      return res.status(400).json({
        success: false,
        message: "outputFormat must be docx or pdf."
      });
    }

    const validation = validateData(data);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
        missingFields: validation.missingFields || []
      });
    }

    let fileBuffer;
    let contentType;
    let extension;

    if (outputFormat === "docx") {
      // Check and generate original Word templates
      checkTemplates();

      const documentData = prepareDocumentData(data);

      const documentBuffers = TEMPLATE_FILES.map((templateName) =>
        generateWordDocument(templateName, documentData)
      );

      fileBuffer = await mergeWordDocuments(documentBuffers);

      contentType =
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

      extension = "docx";

    } else {
      // Generate one PDF directly using PDFKit
      fileBuffer = await generateCombinedPDF(data);

      contentType = "application/pdf";
      extension = "pdf";
    }

    const fileName = `Company_Name_Change_Complete.${extension}`;

    res.setHeader("Content-Type", contentType);

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );

    res.setHeader("Content-Length", fileBuffer.length);

    return res.send(fileBuffer);

  } catch (error) {
    console.error("Document generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not generate the company name change document.",
      error: error.message
    });
  }
};
