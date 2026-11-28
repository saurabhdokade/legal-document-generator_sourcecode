
// // // const fs = require("fs");
// // // const path = require("path");
// // // const os = require("os");
// // // const { execFile } = require("child_process");
// // // const { promisify } = require("util");

// // // const PizZip = require("pizzip");
// // // const Docxtemplater = require("docxtemplater");
// // // const db = require("../config/db");

// // // const execFileAsync = promisify(execFile);

// // // const TEMPLATE_FILES = {
// // //   declaration: "declaration.docx",
// // //   egm: "egm_notice.docx"
// // // };

// // // /* --------------------------------
// // //    DATE FORMATTER
// // // --------------------------------- */

// // // function formatDate(value) {
// // //   if (!value) return "";

// // //   const parts = String(value).split("-");

// // //   if (parts.length !== 3) {
// // //     throw new Error(`Invalid date format: ${value}. Use YYYY-MM-DD.`);
// // //   }

// // //   const [year, month, day] = parts.map(Number);
// // //   const date = new Date(year, month - 1, day);

// // //   if (
// // //     Number.isNaN(date.getTime()) ||
// // //     date.getFullYear() !== year ||
// // //     date.getMonth() !== month - 1 ||
// // //     date.getDate() !== day
// // //   ) {
// // //     throw new Error(`Invalid date: ${value}`);
// // //   }

// // //   const suffix =
// // //     day % 10 === 1 && day !== 11 ? "st" :
// // //     day % 10 === 2 && day !== 12 ? "nd" :
// // //     day % 10 === 3 && day !== 13 ? "rd" : "th";

// // //   const monthName = date.toLocaleString("en-IN", {
// // //     month: "long"
// // //   });

// // //   return `${day}${suffix} ${monthName}, ${year}`;
// // // }

// // // /* --------------------------------
// // //    DOCX TO PDF CONVERSION
// // // --------------------------------- */

// // // async function convertDocxToPdf(docxBuffer) {
// // //   const tempDir = await fs.promises.mkdtemp(
// // //     path.join(os.tmpdir(), "legal-document-")
// // //   );

// // //   const docxPath = path.join(tempDir, "document.docx");
// // //   const pdfPath = path.join(tempDir, "document.pdf");

// // //   const sofficePath =
// // //     process.env.SOFFICE_PATH ||
// // //     (process.platform === "win32"
// // //       ? "C:\\Program Files\\LibreOffice\\program\\soffice.exe"
// // //       : "soffice");

// // //   try {
// // //     await fs.promises.writeFile(docxPath, docxBuffer);

// // //     await execFileAsync(
// // //       sofficePath,
// // //       [
// // //         "--headless",
// // //         "--convert-to",
// // //         "pdf",
// // //         "--outdir",
// // //         tempDir,
// // //         docxPath
// // //       ],
// // //       {
// // //         timeout: 60000,
// // //         maxBuffer: 10 * 1024 * 1024
// // //       }
// // //     );

// // //     if (!fs.existsSync(pdfPath)) {
// // //       throw new Error("LibreOffice did not create the PDF file.");
// // //     }

// // //     const pdfBuffer = await fs.promises.readFile(pdfPath);

// // //     if (!pdfBuffer.length) {
// // //       throw new Error("Generated PDF file is empty.");
// // //     }

// // //     return pdfBuffer;

// // //   } finally {
// // //     await fs.promises.rm(tempDir, {
// // //       recursive: true,
// // //       force: true
// // //     });
// // //   }
// // // }

// // // /* --------------------------------
// // //    TEMPLATE ERROR FORMATTER
// // // --------------------------------- */

// // // function getTemplateErrors(error) {
// // //   const errors = error.properties?.errors;

// // //   if (Array.isArray(errors)) {
// // //     return errors.map((item) => ({
// // //       message: item.message,
// // //       id: item.properties?.id,
// // //       explanation: item.properties?.explanation,
// // //       context: item.properties?.context
// // //     }));
// // //   }

// // //   return [{
// // //     message: error.message
// // //   }];
// // // }

// // // /* --------------------------------
// // //    DATABASE HEALTH CHECK
// // // --------------------------------- */

// // // exports.healthCheck = async (req, res) => {
// // //   try {
// // //     await db.query("SELECT 1");

// // //     return res.status(200).json({
// // //       success: true,
// // //       database: "connected",
// // //       message: "Database connected successfully"
// // //     });

// // //   } catch (error) {
// // //     console.error("Database health error:", error);

// // //     return res.status(500).json({
// // //       success: false,
// // //       database: "disconnected",
// // //       message: error.message
// // //     });
// // //   }
// // // };

// // // /* --------------------------------
// // //    GENERATE DECLARATION / EGM
// // // --------------------------------- */

// // // exports.generateDocument = async (req, res) => {
// // //   let connection = null;
// // //   let transactionStarted = false;

// // //   try {
// // //     const {
// // //       documentType,
// // //       outputFormat = "docx",
// // //       companyName,
// // //       proposedCompanyName,
// // //       cin,
// // //       registeredOffice,
// // //       directorName,
// // //       din,
// // //       date,
// // //       place,
// // //       meetingDate,
// // //       meetingTime,
// // //       meetingPlace,
// // //       noticeDate
// // //     } = req.body;

// // //     /* STEP 1: VALIDATE DOCUMENT TYPE */

// // //     if (!TEMPLATE_FILES[documentType]) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: "Invalid document type. Use declaration or egm."
// // //       });
// // //     }

// // //     /* STEP 2: VALIDATE OUTPUT FORMAT */

// // //     if (!["docx", "pdf"].includes(outputFormat)) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: "Invalid output format. Use docx or pdf."
// // //       });
// // //     }

// // //     /* STEP 3: REQUIRED FIELDS */

// // //     const requiredFields = [
// // //       "companyName",
// // //       "cin",
// // //       "registeredOffice",
// // //       "directorName",
// // //       "din"
// // //     ];

// // //     if (documentType === "declaration") {
// // //       requiredFields.push("date", "place");
// // //     }

// // //     if (documentType === "egm") {
// // //       requiredFields.push(
// // //         "proposedCompanyName",
// // //         "meetingDate",
// // //         "meetingTime",
// // //         "meetingPlace",
// // //         "noticeDate"
// // //       );
// // //     }

// // //     const missingFields = requiredFields.filter((field) => {
// // //       const value = req.body[field];

// // //       return (
// // //         value === undefined ||
// // //         value === null ||
// // //         String(value).trim() === ""
// // //       );
// // //     });

// // //     if (missingFields.length > 0) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: "Required fields are missing.",
// // //         missingFields
// // //       });
// // //     }

// // //     /* STEP 4: FORMAT DATES */

// // //     let formattedDate = "";
// // //     let formattedMeetingDate = "";
// // //     let formattedNoticeDate = "";

// // //     try {
// // //       if (documentType === "declaration") {
// // //         formattedDate = formatDate(date);
// // //       }

// // //       if (documentType === "egm") {
// // //         formattedMeetingDate = formatDate(meetingDate);
// // //         formattedNoticeDate = formatDate(noticeDate);
// // //       }

// // //     } catch (error) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: "Invalid date.",
// // //         error: error.message
// // //       });
// // //     }

// // //     /* STEP 5: FIND TEMPLATE */

// // //     const templatePath = path.join(
// // //       __dirname,
// // //       "..",
// // //       "templates",
// // //       TEMPLATE_FILES[documentType]
// // //     );

// // //     if (!fs.existsSync(templatePath)) {
// // //       return res.status(404).json({
// // //         success: false,
// // //         message: "Word template not found.",
// // //         expectedFile: templatePath
// // //       });
// // //     }

// // //     if (fs.statSync(templatePath).size === 0) {
// // //       return res.status(400).json({
// // //         success: false,
// // //         message: "Word template is empty.",
// // //         template: TEMPLATE_FILES[documentType]
// // //       });
// // //     }

// // //     /* STEP 6: READ DOCX TEMPLATE */

// // //     const content = fs.readFileSync(templatePath);
// // //     const zip = new PizZip(content);

// // //     /* STEP 7: PREPARE PLACEHOLDER DATA */

// // //     const data = {
// // //       companyName: String(companyName).trim(),
// // //       currentCompanyName: String(companyName).trim(),
// // //       proposedCompanyName: String(proposedCompanyName || "").trim(),

// // //       cin: String(cin).trim(),
// // //       registeredOffice: String(registeredOffice).trim(),

// // //       directorName: String(directorName).trim(),
// // //       din: String(din).trim(),

// // //       date: formattedDate,
// // //       place: String(place || "").trim(),

// // //       meetingDate: formattedMeetingDate,
// // //       meetingTime: String(meetingTime || "").trim(),
// // //       meetingPlace: String(meetingPlace || "").trim(),
// // //       noticeDate: formattedNoticeDate
// // //     };

// // //     /* STEP 8: RENDER WORD TEMPLATE */

// // //     let doc;

// // //     try {
// // //       doc = new Docxtemplater(zip, {
// // //         paragraphLoop: true,
// // //         linebreaks: true,

// // //         // Word placeholders must use {{placeholderName}}
// // //         delimiters: {
// // //           start: "{{",
// // //           end: "}}"
// // //         }
// // //       });

// // //       doc.render(data);

// // //     } catch (error) {
// // //       console.error("Template rendering error:", error);

// // //       return res.status(400).json({
// // //         success: false,
// // //         message: "Word template contains invalid placeholders.",
// // //         template: TEMPLATE_FILES[documentType],
// // //         errors: getTemplateErrors(error)
// // //       });
// // //     }

// // //     /* STEP 9: GENERATE DOCX BUFFER */

// // //     const docxBuffer = doc.getZip().generate({
// // //       type: "nodebuffer",
// // //       compression: "DEFLATE"
// // //     });

// // //     /* STEP 10: GENERATE REQUESTED OUTPUT */

// // //     let outputBuffer;
// // //     let filename;
// // //     let contentType;

// // //     if (outputFormat === "pdf") {
// // //       try {
// // //         outputBuffer = await convertDocxToPdf(docxBuffer);

// // //       } catch (error) {
// // //         console.error("PDF conversion error:", error);

// // //         return res.status(500).json({
// // //           success: false,
// // //           message: "PDF conversion failed.",
// // //           error: error.message,
// // //           hint: "Check LibreOffice installation and SOFFICE_PATH."
// // //         });
// // //       }

// // //       filename =
// // //         documentType === "declaration"
// // //           ? "Declaration.pdf"
// // //           : "EGM_Notice.pdf";

// // //       contentType = "application/pdf";

// // //     } else {
// // //       outputBuffer = docxBuffer;

// // //       filename =
// // //         documentType === "declaration"
// // //           ? "Declaration.docx"
// // //           : "EGM_Notice.docx";

// // //       contentType =
// // //         "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
// // //     }

// // //     /* STEP 11: CONNECT MYSQL */

// // //     connection = await db.getConnection();

// // //     await connection.beginTransaction();
// // //     transactionStarted = true;

// // //     /* STEP 12: FIND OR INSERT COMPANY */

// // //     const [companyRows] = await connection.execute(
// // //       `SELECT id
// // //        FROM companies
// // //        WHERE cin = ?
// // //        LIMIT 1`,
// // //       [data.cin]
// // //     );

// // //     let companyId;

// // //     if (companyRows.length > 0) {
// // //       companyId = companyRows[0].id;

// // //       await connection.execute(
// // //         `UPDATE companies
// // //          SET company_name = ?,
// // //              registered_office = ?
// // //          WHERE id = ?`,
// // //         [
// // //           data.companyName,
// // //           data.registeredOffice,
// // //           companyId
// // //         ]
// // //       );

// // //     } else {
// // //       const [companyResult] = await connection.execute(
// // //         `INSERT INTO companies
// // //          (company_name, cin, registered_office)
// // //          VALUES (?, ?, ?)`,
// // //         [
// // //           data.companyName,
// // //           data.cin,
// // //           data.registeredOffice
// // //         ]
// // //       );

// // //       companyId = companyResult.insertId;
// // //     }

// // //     /* STEP 13: FIND OR INSERT DIRECTOR */

// // //     const [directorRows] = await connection.execute(
// // //       `SELECT id
// // //        FROM directors
// // //        WHERE company_id = ?
// // //        AND din = ?
// // //        LIMIT 1`,
// // //       [
// // //         companyId,
// // //         data.din
// // //       ]
// // //     );

// // //     if (directorRows.length > 0) {
// // //       await connection.execute(
// // //         `UPDATE directors
// // //          SET director_name = ?
// // //          WHERE id = ?`,
// // //         [
// // //           data.directorName,
// // //           directorRows[0].id
// // //         ]
// // //       );

// // //     } else {
// // //       await connection.execute(
// // //         `INSERT INTO directors
// // //          (company_id, director_name, din)
// // //          VALUES (?, ?, ?)`,
// // //         [
// // //           companyId,
// // //           data.directorName,
// // //           data.din
// // //         ]
// // //       );
// // //     }

// // //     /* STEP 14: SAVE DOCUMENT METADATA */

// // //     await connection.execute(
// // //       `INSERT INTO generated_documents
// // //        (
// // //          company_id,
// // //          document_type,
// // //          meeting_date,
// // //          created_by_director_din
// // //        )
// // //        VALUES (?, ?, ?, ?)`,
// // //       [
// // //         companyId,
// // //         documentType,
// // //         documentType === "egm" ? meetingDate : null,
// // //         data.din
// // //       ]
// // //     );

// // //     /* STEP 15: COMMIT */

// // //     await connection.commit();
// // //     transactionStarted = false;

// // //     connection.release();
// // //     connection = null;

// // //     /* STEP 16: SEND DOWNLOAD */

// // //     res.setHeader("Content-Type", contentType);

// // //     res.setHeader(
// // //       "Content-Disposition",
// // //       `attachment; filename="${filename}"`
// // //     );

// // //     res.setHeader("Content-Length", outputBuffer.length);

// // //     return res.status(200).send(outputBuffer);

// // //   } catch (error) {
// // //     /* ROLLBACK */

// // //     if (connection && transactionStarted) {
// // //       try {
// // //         await connection.rollback();
// // //       } catch (rollbackError) {
// // //         console.error("Rollback error:", rollbackError);
// // //       }

// // //       transactionStarted = false;
// // //     }

// // //     console.error("Document generation error:", error);

// // //     if (!res.headersSent) {
// // //       return res.status(500).json({
// // //         success: false,
// // //         message: "Document generation failed.",
// // //         error: error.message
// // //       });
// // //     }

// // //   } finally {
// // //     if (connection) {
// // //       connection.release();
// // //     }
// // //   }
// // // };

// // const fs = require("fs");
// // const path = require("path");
// // const PDFDocument = require("pdfkit");

// // const PizZip = require("pizzip");
// // const Docxtemplater = require("docxtemplater");

// // const db = require("../config/db");

// // const TEMPLATE_FILES = {
// //   declaration: "declaration.docx",
// //   egm: "egm_notice.docx"
// // };

// // /* --------------------------------
// //    DATE FORMATTER
// // --------------------------------- */

// // function formatDate(value) {
// //   if (!value) return "";

// //   const parts = String(value).split("-");

// //   if (parts.length !== 3) {
// //     throw new Error("Invalid date format. Use YYYY-MM-DD.");
// //   }

// //   const [year, month, day] = parts.map(Number);

// //   const date = new Date(year, month - 1, day);

// //   if (
// //     Number.isNaN(date.getTime()) ||
// //     date.getFullYear() !== year ||
// //     date.getMonth() !== month - 1 ||
// //     date.getDate() !== day
// //   ) {
// //     throw new Error(`Invalid date: ${value}`);
// //   }

// //   const suffix =
// //     day % 10 === 1 && day !== 11 ? "st" :
// //     day % 10 === 2 && day !== 12 ? "nd" :
// //     day % 10 === 3 && day !== 13 ? "rd" : "th";

// //   const monthName = date.toLocaleString("en-IN", {
// //     month: "long"
// //   });

// //   return `${day}${suffix} ${monthName}, ${year}`;
// // }

// // /* --------------------------------
// //    PDF GENERATOR
// // --------------------------------- */

// // function generatePDF(data, documentType) {
// //   return new Promise((resolve, reject) => {
// //     try {
// //       const pdf = new PDFDocument({
// //         size: "A4",
// //         margins: {
// //           top: 55,
// //           bottom: 55,
// //           left: 60,
// //           right: 60
// //         },
// //         bufferPages: true
// //       });

// //       const chunks = [];

// //       pdf.on("data", (chunk) => {
// //         chunks.push(chunk);
// //       });

// //       pdf.on("end", () => {
// //         resolve(Buffer.concat(chunks));
// //       });

// //       pdf.on("error", reject);

// //       const pageWidth =
// //         pdf.page.width -
// //         pdf.page.margins.left -
// //         pdf.page.margins.right;

// //       function addTitle(title) {
// //         pdf
// //           .font("Helvetica-Bold")
// //           .fontSize(15)
// //           .text(title, {
// //             align: "center",
// //             width: pageWidth
// //           });

// //         pdf.moveDown(1.5);
// //       }

// //       function addHeading(heading) {
// //         pdf
// //           .font("Helvetica-Bold")
// //           .fontSize(12)
// //           .text(heading);

// //         pdf.moveDown(0.5);
// //       }

// //       function addField(label, value) {
// //         pdf
// //           .font("Helvetica-Bold")
// //           .fontSize(10)
// //           .text(`${label}: `, {
// //             continued: true
// //           });

// //         pdf
// //           .font("Helvetica")
// //           .fontSize(10)
// //           .text(String(value || ""));

// //         pdf.moveDown(0.5);
// //       }

// //       function addFooter() {
// //         const range = pdf.bufferedPageRange();

// //         for (
// //           let index = range.start;
// //           index < range.start + range.count;
// //           index++
// //         ) {
// //           pdf.switchToPage(index);

// //           pdf
// //             .font("Helvetica")
// //             .fontSize(8)
// //             .text(
// //               `Page ${index + 1}`,
// //               60,
// //               pdf.page.height - 35,
// //               {
// //                 width: pageWidth,
// //                 align: "center"
// //               }
// //             );
// //         }
// //       }

// //       /* DECLARATION PDF */

// //       if (documentType === "declaration") {
// //         addTitle("DECLARATION");

// //         addHeading("Company Details");

// //         addField("Company Name", data.companyName);
// //         addField("CIN", data.cin);
// //         addField("Registered Office", data.registeredOffice);

// //         pdf.moveDown();

// //         addHeading("Director Details");

// //         addField("Director Name", data.directorName);
// //         addField("DIN", data.din);

// //         pdf.moveDown();

// //         addHeading("Declaration");

// //         pdf
// //           .font("Helvetica")
// //           .fontSize(10)
// //           .text(
// //             "Insert the approved fixed Declaration legal text here. " +
// //             "The original Word document's legal paragraphs are not " +
// //             "automatically copied by PDFKit.",
// //             {
// //               align: "justify",
// //               lineGap: 4
// //             }
// //           );

// //         pdf.moveDown(2);

// //         addField("Date", data.date);
// //         addField("Place", data.place);

// //         pdf.moveDown(2);

// //         addHeading("Verification");

// //         pdf
// //           .font("Helvetica")
// //           .fontSize(10)
// //           .text(
// //             "Insert the approved fixed Verification legal text here.",
// //             {
// //               align: "justify",
// //               lineGap: 4
// //             }
// //           );

// //         pdf.moveDown(3);

// //         pdf
// //           .font("Helvetica-Bold")
// //           .fontSize(10)
// //           .text(data.directorName);

// //         pdf
// //           .font("Helvetica")
// //           .fontSize(9)
// //           .text("Director");

// //         pdf.text(`DIN: ${data.din}`);
// //       }

// //       /* EGM NOTICE PDF */

// //       if (documentType === "egm") {
// //         addTitle("NOTICE OF EXTRAORDINARY GENERAL MEETING");

// //         addHeading("Company Details");

// //         addField("Current Company Name", data.currentCompanyName);
// //         addField("CIN", data.cin);
// //         addField("Registered Office", data.registeredOffice);

// //         pdf.moveDown();

// //         addHeading("Proposed Company Name");

// //         addField(
// //           "Proposed Name",
// //           data.proposedCompanyName
// //         );

// //         pdf.moveDown();

// //         addHeading("Meeting Details");

// //         addField("Meeting Date", data.meetingDate);
// //         addField("Meeting Time", data.meetingTime);
// //         addField("Meeting Place", data.meetingPlace);
// //         addField("Notice Date", data.noticeDate);

// //         pdf.moveDown();

// //         addHeading("Special Business and Resolutions");

// //         pdf
// //           .font("Helvetica")
// //           .fontSize(10)
// //           .text(
// //             "Insert the approved fixed Notice, Special Business, " +
// //             "Resolutions, Notes and Explanatory Statement here.",
// //             {
// //               align: "justify",
// //               lineGap: 4
// //             }
// //           );

// //         pdf.moveDown(3);

// //         pdf
// //           .font("Helvetica-Bold")
// //           .fontSize(10)
// //           .text(data.directorName);

// //         pdf
// //           .font("Helvetica")
// //           .fontSize(9)
// //           .text("Director");

// //         pdf.text(`DIN: ${data.din}`);
// //       }

// //       addFooter();

// //       pdf.end();

// //     } catch (error) {
// //       reject(error);
// //     }
// //   });
// // }

// // /* --------------------------------
// //    TEMPLATE ERROR FORMATTER
// // --------------------------------- */

// // function getTemplateErrors(error) {
// //   const errors = error.properties?.errors;

// //   if (Array.isArray(errors)) {
// //     return errors.map((item) => ({
// //       message: item.message,
// //       id: item.properties?.id,
// //       explanation: item.properties?.explanation,
// //       context: item.properties?.context
// //     }));
// //   }

// //   return [{
// //     message: error.message
// //   }];
// // }

// // /* --------------------------------
// //    DATABASE HEALTH CHECK
// // --------------------------------- */

// // exports.healthCheck = async (req, res) => {
// //   try {
// //     await db.query("SELECT 1");

// //     return res.status(200).json({
// //       success: true,
// //       database: "connected",
// //       message: "Database connected successfully"
// //     });

// //   } catch (error) {
// //     console.error("Database health error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       database: "disconnected",
// //       message: error.message
// //     });
// //   }
// // };

// // /* --------------------------------
// //    GENERATE DOCUMENT
// // --------------------------------- */

// // exports.generateDocument = async (req, res) => {
// //   let connection = null;
// //   let transactionStarted = false;

// //   try {
// //     const {
// //       documentType,
// //       outputFormat = "docx",
// //       companyName,
// //       proposedCompanyName,
// //       cin,
// //       registeredOffice,
// //       directorName,
// //       din,
// //       date,
// //       place,
// //       meetingDate,
// //       meetingTime,
// //       meetingPlace,
// //       noticeDate
// //     } = req.body;

// //     /* STEP 1: VALIDATE TYPE */

// //     if (!TEMPLATE_FILES[documentType]) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Use declaration or egm."
// //       });
// //     }

// //     /* STEP 2: VALIDATE FORMAT */

// //     if (!["docx", "pdf"].includes(outputFormat)) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Use docx or pdf."
// //       });
// //     }

// //     /* STEP 3: REQUIRED FIELDS */

// //     const requiredFields = [
// //       "companyName",
// //       "cin",
// //       "registeredOffice",
// //       "directorName",
// //       "din"
// //     ];

// //     if (documentType === "declaration") {
// //       requiredFields.push("date", "place");
// //     }

// //     if (documentType === "egm") {
// //       requiredFields.push(
// //         "proposedCompanyName",
// //         "meetingDate",
// //         "meetingTime",
// //         "meetingPlace",
// //         "noticeDate"
// //       );
// //     }

// //     const missingFields = requiredFields.filter((field) => {
// //       const value = req.body[field];

// //       return (
// //         value === undefined ||
// //         value === null ||
// //         String(value).trim() === ""
// //       );
// //     });

// //     if (missingFields.length) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Required fields are missing.",
// //         missingFields
// //       });
// //     }

// //     /* STEP 4: FORMAT DATA */

// //     let formattedDate = "";
// //     let formattedMeetingDate = "";
// //     let formattedNoticeDate = "";

// //     try {
// //       if (documentType === "declaration") {
// //         formattedDate = formatDate(date);
// //       }

// //       if (documentType === "egm") {
// //         formattedMeetingDate = formatDate(meetingDate);
// //         formattedNoticeDate = formatDate(noticeDate);
// //       }

// //     } catch (error) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Invalid date.",
// //         error: error.message
// //       });
// //     }

// //     const data = {
// //       companyName: String(companyName).trim(),
// //       currentCompanyName: String(companyName).trim(),
// //       proposedCompanyName: String(proposedCompanyName || "").trim(),
// //       cin: String(cin).trim(),
// //       registeredOffice: String(registeredOffice).trim(),
// //       directorName: String(directorName).trim(),
// //       din: String(din).trim(),
// //       date: formattedDate,
// //       place: String(place || "").trim(),
// //       meetingDate: formattedMeetingDate,
// //       meetingTime: String(meetingTime || "").trim(),
// //       meetingPlace: String(meetingPlace || "").trim(),
// //       noticeDate: formattedNoticeDate
// //     };

// //     /* STEP 5: GENERATE REQUESTED FILE */

// //     let outputBuffer;
// //     let filename;
// //     let contentType;

// //     if (outputFormat === "pdf") {
// //       // Direct PDFKit generation. No LibreOffice required.
// //       outputBuffer = await generatePDF(data, documentType);

// //       filename =
// //         documentType === "declaration"
// //           ? "Declaration.pdf"
// //           : "EGM_Notice.pdf";

// //       contentType = "application/pdf";

// //     } else {
// //       // DOCX generation using original Word template.
// //       const templatePath = path.join(
// //         __dirname,
// //         "..",
// //         "templates",
// //         TEMPLATE_FILES[documentType]
// //       );

// //       if (!fs.existsSync(templatePath)) {
// //         return res.status(404).json({
// //           success: false,
// //           message: "Word template not found.",
// //           expectedFile: templatePath
// //         });
// //       }

// //       if (fs.statSync(templatePath).size === 0) {
// //         return res.status(400).json({
// //           success: false,
// //           message: "Word template is empty."
// //         });
// //       }

// //       const content = fs.readFileSync(templatePath);
// //       const zip = new PizZip(content);

// //       try {
// //         const doc = new Docxtemplater(zip, {
// //           paragraphLoop: true,
// //           linebreaks: true,
// //           delimiters: {
// //             start: "{{",
// //             end: "}}"
// //           }
// //         });

// //         doc.render(data);

// //         outputBuffer = doc.getZip().generate({
// //           type: "nodebuffer",
// //           compression: "DEFLATE"
// //         });

// //       } catch (error) {
// //         return res.status(400).json({
// //           success: false,
// //           message: "Word template contains invalid placeholders.",
// //           errors: getTemplateErrors(error)
// //         });
// //       }

// //       filename =
// //         documentType === "declaration"
// //           ? "Declaration.docx"
// //           : "EGM_Notice.docx";

// //       contentType =
// //         "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
// //     }

// //     /* STEP 6: CONNECT DATABASE */

// //     connection = await db.getConnection();

// //     await connection.beginTransaction();
// //     transactionStarted = true;

// //     /* STEP 7: FIND OR INSERT COMPANY */

// //     const [companyRows] = await connection.execute(
// //       `SELECT id
// //        FROM companies
// //        WHERE cin = ?
// //        LIMIT 1`,
// //       [data.cin]
// //     );

// //     let companyId;

// //     if (companyRows.length > 0) {
// //       companyId = companyRows[0].id;

// //       await connection.execute(
// //         `UPDATE companies
// //          SET company_name = ?,
// //              registered_office = ?
// //          WHERE id = ?`,
// //         [
// //           data.companyName,
// //           data.registeredOffice,
// //           companyId
// //         ]
// //       );

// //     } else {
// //       const [companyResult] = await connection.execute(
// //         `INSERT INTO companies
// //          (company_name, cin, registered_office)
// //          VALUES (?, ?, ?)`,
// //         [
// //           data.companyName,
// //           data.cin,
// //           data.registeredOffice
// //         ]
// //       );

// //       companyId = companyResult.insertId;
// //     }

// //     /* STEP 8: FIND OR INSERT DIRECTOR */

// //     const [directorRows] = await connection.execute(
// //       `SELECT id
// //        FROM directors
// //        WHERE company_id = ?
// //        AND din = ?
// //        LIMIT 1`,
// //       [companyId, data.din]
// //     );

// //     if (directorRows.length > 0) {
// //       await connection.execute(
// //         `UPDATE directors
// //          SET director_name = ?
// //          WHERE id = ?`,
// //         [
// //           data.directorName,
// //           directorRows[0].id
// //         ]
// //       );

// //     } else {
// //       await connection.execute(
// //         `INSERT INTO directors
// //          (company_id, director_name, din)
// //          VALUES (?, ?, ?)`,
// //         [
// //           companyId,
// //           data.directorName,
// //           data.din
// //         ]
// //       );
// //     }

// //     /* STEP 9: SAVE DOCUMENT METADATA */

// //     await connection.execute(
// //       `INSERT INTO generated_documents
// //        (
// //          company_id,
// //          document_type,
// //          meeting_date,
// //          created_by_director_din
// //        )
// //        VALUES (?, ?, ?, ?)`,
// //       [
// //         companyId,
// //         documentType,
// //         documentType === "egm" ? meetingDate : null,
// //         data.din
// //       ]
// //     );

// //     /* STEP 10: COMMIT */

// //     await connection.commit();
// //     transactionStarted = false;

// //     connection.release();
// //     connection = null;

// //     /* STEP 11: DOWNLOAD FILE */

// //     res.setHeader("Content-Type", contentType);

// //     res.setHeader(
// //       "Content-Disposition",
// //       `attachment; filename="${filename}"`
// //     );

// //     res.setHeader("Content-Length", outputBuffer.length);

// //     return res.status(200).send(outputBuffer);

// //   } catch (error) {
// //     if (connection && transactionStarted) {
// //       try {
// //         await connection.rollback();
// //       } catch (rollbackError) {
// //         console.error("Rollback error:", rollbackError.message);
// //       }

// //       transactionStarted = false;
// //     }

// //     console.error("Document generation error:", error);

// //     if (!res.headersSent) {
// //       return res.status(500).json({
// //         success: false,
// //         message: "Document generation failed.",
// //         error: error.message
// //       });
// //     }

// //   } finally {
// //     if (connection) {
// //       connection.release();
// //     }
// //   }
// // };

// const fs = require("fs");
// const path = require("path");
// const PDFDocument = require("pdfkit");
// const PizZip = require("pizzip");
// const Docxtemplater = require("docxtemplater");
// const db = require("../config/db");

// const TEMPLATE_FILES = {
//   declaration: "declaration.docx",
//   egm: "egm_notice.docx"
// };

// // Format date: 2026-11-28 => 28th November, 2026
// function formatDate(value) {
//   if (!value) return "";

//   const date = new Date(`${value}T00:00:00`);

//   if (Number.isNaN(date.getTime())) {
//     return value;
//   }

//   const day = date.getDate();

//   const suffix =
//     day % 10 === 1 && day !== 11 ? "st" :
//     day % 10 === 2 && day !== 12 ? "nd" :
//     day % 10 === 3 && day !== 13 ? "rd" : "th";

//   const month = date.toLocaleString("en-IN", {
//     month: "long"
//   });

//   return `${day}${suffix} ${month}, ${date.getFullYear()}`;
// }

// // PDF generation
// function generatePDF(data, documentType) {
//   return new Promise((resolve, reject) => {
//     const doc = new PDFDocument({
//       size: "A4",
//       margins: {
//         top: 65,
//         bottom: 65,
//         left: 65,
//         right: 65
//       },
//       bufferPages: true
//     });

//     const chunks = [];

//     doc.on("data", chunk => chunks.push(chunk));
//     doc.on("error", reject);
//     doc.on("end", () => resolve(Buffer.concat(chunks)));

//     const contentWidth =
//       doc.page.width -
//       doc.page.margins.left -
//       doc.page.margins.right;

//     function center(text, size = 11, bold = false) {
//       doc
//         .font(bold ? "Helvetica-Bold" : "Helvetica")
//         .fontSize(size)
//         .text(String(text || ""), {
//           width: contentWidth,
//           align: "center",
//           lineGap: 4
//         });

//       doc.moveDown(0.5);
//     }

//     function heading(text, size = 14) {
//       doc.moveDown(0.6);

//       doc
//         .font("Helvetica-Bold")
//         .fontSize(size)
//         .text(text, {
//           width: contentWidth,
//           align: "center"
//         });

//       doc.moveDown(0.7);
//     }

//     function section(text) {
//       doc.moveDown(0.5);

//       doc
//         .font("Helvetica-Bold")
//         .fontSize(12)
//         .text(text, {
//           width: contentWidth,
//           align: "center",
//           underline: true
//         });

//       doc.moveDown(0.6);
//     }

//     function companyDetails() {
//       center(data.companyName, 13, true);
//       center(`CIN: ${data.cin}`);
//       center(`Registered Office: ${data.registeredOffice}`);
//     }

//     function directorDetails() {
//       center(data.directorName, 12, true);
//       center(`DIN: ${data.din}`);
//     }

//     if (documentType === "declaration") {
//       heading("DECLARATION", 18);

//       companyDetails();

//       doc.moveDown(1);

//       section("DECLARATION");

//       // Replace with exact approved legal text from original template.
//       center(
//         "I hereby declare that the information and particulars " +
//         "provided in this document are true and correct to the best " +
//         "of my knowledge and belief."
//       );

//       center(
//         "The above declaration is made for the purpose of applicable " +
//         "company records and statutory requirements."
//       );

//       doc.moveDown(1);

//       section("VERIFICATION");

//       center(
//         "I hereby verify that the contents of this declaration " +
//         "are true and correct to the best of my knowledge and belief."
//       );

//       doc.moveDown(1);

//       center(`Date: ${data.date}`);
//       center(`Place: ${data.place}`);

//       doc.moveDown(2);

//       directorDetails();

//       doc.moveDown(0.5);

//       center("____________________________");
//       center("Signature of Director", 11, true);

//     } else {
//       heading("NOTICE OF EXTRAORDINARY GENERAL MEETING", 16);

//       companyDetails();

//       doc.moveDown(1);

//       section("NOTICE");

//       center(`Notice Date: ${data.noticeDate}`);

//       center(
//         `Notice is hereby given that an Extraordinary General Meeting ` +
//         `of ${data.companyName} will be held on ${data.meetingDate} ` +
//         `at ${data.meetingTime} at ${data.meetingPlace}.`
//       );

//       doc.moveDown(1);

//       section("SPECIAL BUSINESS");

//       center(
//         "To consider and, if thought fit, to pass the proposed resolution " +
//         "regarding the change of the company's name."
//       );

//       doc.moveDown(1);

//       section("PROPOSED COMPANY NAME");

//       center(`Current Name: ${data.companyName}`, 11, true);
//       center(`Proposed New Name: ${data.proposedCompanyName}`, 11, true);

//       doc.moveDown(1);

//       section("RESOLUTION");

//       center(
//         `To consider and approve the proposal for changing the name ` +
//         `of the company from ${data.companyName} to ` +
//         `${data.proposedCompanyName}, subject to applicable approvals.`
//       );

//       doc.moveDown(1);

//       section("NOTES");

//       center(
//         "Members are requested to attend the meeting at the date, " +
//         "time and place mentioned in this notice."
//       );

//       doc.moveDown(1);

//       section("EXPLANATORY STATEMENT");

//       center(
//         `The proposed change of name from ${data.companyName} to ` +
//         `${data.proposedCompanyName} is placed before the members ` +
//         `for their consideration and approval.`
//       );

//       doc.moveDown(1);

//       center(`Date: ${data.noticeDate}`);

//       doc.moveDown(1);

//       directorDetails();

//       doc.moveDown(0.5);

//       center("____________________________");
//       center("Signature of Director", 11, true);
//     }

//     // Page numbers
//     const range = doc.bufferedPageRange();

//     for (let i = 0; i < range.count; i++) {
//       doc.switchToPage(range.start + i);

//       doc
//         .font("Helvetica")
//         .fontSize(9)
//         .text(
//           `Page ${i + 1}`,
//           doc.page.margins.left,
//           doc.page.height - 40,
//           {
//             width: contentWidth,
//             align: "center"
//           }
//         );
//     }

//     doc.end();
//   });
// }

// // Database health check
// async function healthCheck(req, res) {
//   try {
//     await db.query("SELECT 1");

//     res.json({
//       success: true,
//       message: "Database connected successfully"
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Database connection failed",
//       error: error.message
//     });
//   }
// }

// // Generate Word or PDF
// async function generateDocument(req, res) {
//   let connection;

//   try {
//     const {
//       documentType,
//       outputFormat,
//       companyName,
//       cin,
//       registeredOffice,
//       directorName,
//       din,
//       date,
//       place,
//       proposedCompanyName,
//       meetingDate,
//       meetingTime,
//       meetingPlace,
//       noticeDate
//     } = req.body;

//     if (!["declaration", "egm"].includes(documentType)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid document type."
//       });
//     }

//     if (!["docx", "pdf"].includes(outputFormat)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid output format. Use docx or pdf."
//       });
//     }

//     const requiredFields = [
//       "companyName",
//       "cin",
//       "registeredOffice",
//       "directorName",
//       "din"
//     ];

//     if (documentType === "declaration") {
//       requiredFields.push("date", "place");
//     } else {
//       requiredFields.push(
//         "proposedCompanyName",
//         "meetingDate",
//         "meetingTime",
//         "meetingPlace",
//         "noticeDate"
//       );
//     }

//     const missingFields = requiredFields.filter(field => {
//       return !req.body[field] ||
//         String(req.body[field]).trim() === "";
//     });

//     if (missingFields.length) {
//       return res.status(400).json({
//         success: false,
//         message: "Please fill all required fields.",
//         missingFields
//       });
//     }

//     const data = {
//       companyName: companyName.trim(),
//       currentCompanyName: companyName.trim(),
//       cin: cin.trim(),
//       registeredOffice: registeredOffice.trim(),
//       directorName: directorName.trim(),
//       din: din.trim(),
//       date: formatDate(date),
//       place: place || "",
//       proposedCompanyName: proposedCompanyName || "",
//       meetingDate: formatDate(meetingDate),
//       meetingTime: meetingTime || "",
//       meetingPlace: meetingPlace || "",
//       noticeDate: formatDate(noticeDate)
//     };

//     let fileBuffer;
//     let filename;
//     let contentType;

//     if (outputFormat === "pdf") {
//       fileBuffer = await generatePDF(data, documentType);

//       filename =
//         documentType === "declaration"
//           ? "Declaration.pdf"
//           : "EGM_Notice.pdf";

//       contentType = "application/pdf";

//     } else {
//       const templateName = TEMPLATE_FILES[documentType];

//       const templatePath = path.join(
//         __dirname,
//         "../templates",
//         templateName
//       );

//       if (!fs.existsSync(templatePath)) {
//         return res.status(404).json({
//           success: false,
//           message: "Word template not found.",
//           template: templateName
//         });
//       }

//       const content = fs.readFileSync(templatePath);

//       if (!content.length) {
//         return res.status(400).json({
//           success: false,
//           message: "Word template is empty.",
//           template: templateName
//         });
//       }

//       const zip = new PizZip(content);

//       const doc = new Docxtemplater(zip, {
//         delimiters: {
//           start: "{{",
//           end: "}}"
//         },
//         paragraphLoop: true,
//         linebreaks: true
//       });

//       doc.render(data);

//       fileBuffer = doc.getZip().generate({
//         type: "nodebuffer",
//         compression: "DEFLATE"
//       });

//       filename =
//         documentType === "declaration"
//           ? "Declaration.docx"
//           : "EGM_Notice.docx";

//       contentType =
//         "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
//     }

//     // Save company and director details in MySQL
//     connection = await db.getConnection();

//     await connection.beginTransaction();

//     const [companies] = await connection.query(
//       "SELECT id FROM companies WHERE cin = ?",
//       [data.cin]
//     );

//     let companyId;

//     if (companies.length) {
//       companyId = companies[0].id;

//       await connection.query(
//         `UPDATE companies
//          SET company_name = ?, registered_office = ?
//          WHERE id = ?`,
//         [
//           data.companyName,
//           data.registeredOffice,
//           companyId
//         ]
//       );

//     } else {
//       const [result] = await connection.query(
//         `INSERT INTO companies
//          (company_name, cin, registered_office)
//          VALUES (?, ?, ?)`,
//         [
//           data.companyName,
//           data.cin,
//           data.registeredOffice
//         ]
//       );

//       companyId = result.insertId;
//     }

//     const [directors] = await connection.query(
//       `SELECT id FROM directors
//        WHERE company_id = ? AND din = ?`,
//       [companyId, data.din]
//     );

//     if (directors.length) {
//       await connection.query(
//         `UPDATE directors
//          SET director_name = ?
//          WHERE company_id = ? AND din = ?`,
//         [
//           data.directorName,
//           companyId,
//           data.din
//         ]
//       );

//     } else {
//       await connection.query(
//         `INSERT INTO directors
//          (company_id, director_name, din)
//          VALUES (?, ?, ?)`,
//         [
//           companyId,
//           data.directorName,
//           data.din
//         ]
//       );
//     }

//     await connection.query(
//       `INSERT INTO generated_documents
//        (company_id, document_type, meeting_date, created_by_director_din)
//        VALUES (?, ?, ?, ?)`,
//       [
//         companyId,
//         documentType,
//         documentType === "egm" ? meetingDate : null,
//         data.din
//       ]
//     );

//     await connection.commit();

//     connection.release();
//     connection = null;

//     // Send generated file
//     res.setHeader("Content-Type", contentType);
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename="${filename}"`
//     );
//     res.setHeader("Content-Length", fileBuffer.length);

//     return res.send(fileBuffer);

//   } catch (error) {
//     if (connection) {
//       try {
//         await connection.rollback();
//       } catch (rollbackError) {
//         console.error("Rollback error:", rollbackError);
//       }

//       connection.release();
//     }

//     console.error("Document generation error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Document generation failed.",
//       error: error.message
//     });
//   }
// }

// module.exports = {
//   generateDocument,
//   healthCheck
// };

// const fs = require("fs");
// const path = require("path");
// const PDFDocument = require("pdfkit");
// const PizZip = require("pizzip");
// const Docxtemplater = require("docxtemplater");
// const db = require("../config/db");

// const TEMPLATE_FILES = {
//   declaration: "declaration.docx",
//   egm: "egm_notice.docx"
// };

// function formatDate(value) {
//   if (!value) return "";

//   const date = new Date(`${value}T00:00:00`);

//   if (Number.isNaN(date.getTime())) return value;

//   const day = date.getDate();

//   const suffix =
//     day % 10 === 1 && day !== 11 ? "st" :
//     day % 10 === 2 && day !== 12 ? "nd" :
//     day % 10 === 3 && day !== 13 ? "rd" : "th";

//   const month = date.toLocaleString("en-IN", {
//     month: "long"
//   });

//   return `${day}${suffix} ${month}, ${date.getFullYear()}`;
// }

// function generatePDF(data, documentType) {
//   return new Promise((resolve, reject) => {
//     const doc = new PDFDocument({
//       size: "A4",
//       margins: {
//         top: 65,
//         bottom: 65,
//         left: 65,
//         right: 65
//       },
//       bufferPages: true
//     });

//     const chunks = [];

//     doc.on("data", chunk => chunks.push(chunk));
//     doc.on("error", reject);
//     doc.on("end", () => resolve(Buffer.concat(chunks)));

//     const width =
//       doc.page.width -
//       doc.page.margins.left -
//       doc.page.margins.right;

//     function center(text, size = 11, bold = false) {
//       doc
//         .font(bold ? "Helvetica-Bold" : "Helvetica")
//         .fontSize(size)
//         .text(String(text || ""), {
//           width,
//           align: "center",
//           lineGap: 4
//         });

//       doc.moveDown(0.5);
//     }

//     function heading(text, size = 14) {
//       doc.moveDown(0.6);

//       doc
//         .font("Helvetica-Bold")
//         .fontSize(size)
//         .text(text, {
//           width,
//           align: "center"
//         });

//       doc.moveDown(0.7);
//     }

//     function section(text) {
//       doc.moveDown(0.5);

//       doc
//         .font("Helvetica-Bold")
//         .fontSize(12)
//         .text(text, {
//           width,
//           align: "center",
//           underline: true
//         });

//       doc.moveDown(0.6);
//     }

//     function companyDetails() {
//       center(data.companyName, 13, true);
//       center(`CIN: ${data.cin}`);
//       center(`Registered Office: ${data.registeredOffice}`);
//     }

//     function directorDetails() {
//       center(data.directorName, 12, true);
//       center(`DIN: ${data.din}`);
//     }

//     if (documentType === "declaration") {
//       heading("DECLARATION", 18);

//       companyDetails();

//       section("DECLARATION");

//       // Replace sample wording with the approved original legal text.
//       center(
//         "I hereby declare that the information and particulars provided " +
//         "in this document are true and correct to the best of my knowledge."
//       );

//       section("VERIFICATION");

//       center(
//         "I hereby verify that the contents of this declaration are true " +
//         "and correct to the best of my knowledge and belief."
//       );

//       center(`Date: ${data.date}`);
//       center(`Place: ${data.place}`);

//       doc.moveDown(2);

//       directorDetails();
//       center("____________________________");
//       center("Signature of Director", 11, true);

//     } else {
//       heading("NOTICE OF EXTRAORDINARY GENERAL MEETING", 16);

//       companyDetails();

//       section("NOTICE");

//       center(`Notice Date: ${data.noticeDate}`);

//       center(
//         `Notice is hereby given that an Extraordinary General Meeting ` +
//         `of ${data.companyName} will be held on ${data.meetingDate} ` +
//         `at ${data.meetingTime} at ${data.meetingPlace}.`
//       );

//       section("SPECIAL BUSINESS");

//       center(
//         "To consider and, if thought fit, to pass the proposed resolution " +
//         "regarding the change of the company's name."
//       );

//       section("PROPOSED COMPANY NAME");

//       center(`Current Name: ${data.companyName}`, 11, true);
//       center(`Proposed New Name: ${data.proposedCompanyName}`, 11, true);

//       section("RESOLUTION");

//       center(
//         `To consider and approve the proposal for changing the name ` +
//         `from ${data.companyName} to ${data.proposedCompanyName}, ` +
//         `subject to applicable approvals.`
//       );

//       section("NOTES");

//       center(
//         "Members are requested to attend the meeting at the date, time " +
//         "and place mentioned in this notice."
//       );

//       section("EXPLANATORY STATEMENT");

//       center(
//         `The proposed change of name from ${data.companyName} to ` +
//         `${data.proposedCompanyName} is placed before the members ` +
//         `for their consideration and approval.`
//       );

//       center(`Date: ${data.noticeDate}`);

//       doc.moveDown(1);

//       directorDetails();
//       center("____________________________");
//       center("Signature of Director", 11, true);
//     }

//     const range = doc.bufferedPageRange();

//     for (let i = 0; i < range.count; i++) {
//       doc.switchToPage(range.start + i);

//       doc
//         .font("Helvetica")
//         .fontSize(9)
//         .text(
//           `Page ${i + 1}`,
//           doc.page.margins.left,
//           doc.page.height - 40,
//           {
//             width,
//             align: "center"
//           }
//         );
//     }

//     doc.end();
//   });
// }

// async function healthCheck(req, res) {
//   try {
//     await db.query("SELECT 1");

//     res.json({
//       success: true,
//       message: "Database connected successfully"
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Database connection failed",
//       error: error.message
//     });
//   }
// }

// async function generateDocument(req, res) {
//   let connection;

//   try {
//     const {
//       documentType,
//       outputFormat,
//       companyName,
//       cin,
//       registeredOffice,
//       directorName,
//       din,
//       date,
//       place,
//       proposedCompanyName,
//       meetingDate,
//       meetingTime,
//       meetingPlace,
//       noticeDate
//     } = req.body;

//     if (!["declaration", "egm"].includes(documentType)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid document type."
//       });
//     }

//     if (!["docx", "pdf"].includes(outputFormat)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid output format."
//       });
//     }

//     const requiredFields = [
//       "companyName",
//       "cin",
//       "registeredOffice",
//       "directorName",
//       "din"
//     ];

//     if (documentType === "declaration") {
//       requiredFields.push("date", "place");
//     } else {
//       requiredFields.push(
//         "proposedCompanyName",
//         "meetingDate",
//         "meetingTime",
//         "meetingPlace",
//         "noticeDate"
//       );
//     }

//     const missingFields = requiredFields.filter(
//       field => !req.body[field] ||
//         !String(req.body[field]).trim()
//     );

//     if (missingFields.length) {
//       return res.status(400).json({
//         success: false,
//         message: "Please fill all required fields.",
//         missingFields
//       });
//     }

//     const data = {
//       companyName: companyName.trim(),
//       currentCompanyName: companyName.trim(),
//       cin: cin.trim(),
//       registeredOffice: registeredOffice.trim(),
//       directorName: directorName.trim(),
//       din: din.trim(),
//       date: formatDate(date),
//       place: place || "",
//       proposedCompanyName: proposedCompanyName || "",
//       meetingDate: formatDate(meetingDate),
//       meetingTime: meetingTime || "",
//       meetingPlace: meetingPlace || "",
//       noticeDate: formatDate(noticeDate)
//     };

//     let fileBuffer;
//     let filename;
//     let contentType;

//     if (outputFormat === "pdf") {
//       fileBuffer = await generatePDF(data, documentType);

//       filename = documentType === "declaration"
//         ? "Declaration.pdf"
//         : "EGM_Notice.pdf";

//       contentType = "application/pdf";

//     } else {
//       const templatePath = path.join(
//         __dirname,
//         "../templates",
//         TEMPLATE_FILES[documentType]
//       );

//       if (!fs.existsSync(templatePath)) {
//         return res.status(404).json({
//           success: false,
//           message: "Word template not found.",
//           template: TEMPLATE_FILES[documentType]
//         });
//       }

//       const content = fs.readFileSync(templatePath);

//       if (!content.length) {
//         return res.status(400).json({
//           success: false,
//           message: "Word template is empty."
//         });
//       }

//       const zip = new PizZip(content);

//       const doc = new Docxtemplater(zip, {
//         delimiters: {
//           start: "{{",
//           end: "}}"
//         },
//         paragraphLoop: true,
//         linebreaks: true
//       });

//       doc.render(data);

//       fileBuffer = doc.getZip().generate({
//         type: "nodebuffer",
//         compression: "DEFLATE"
//       });

//       filename = documentType === "declaration"
//         ? "Declaration.docx"
//         : "EGM_Notice.docx";

//       contentType =
//         "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
//     }

//     connection = await db.getConnection();
//     await connection.beginTransaction();

//     // One company per CIN
//     const [companies] = await connection.query(
//       "SELECT id FROM companies WHERE cin = ? LIMIT 1",
//       [data.cin]
//     );

//     let companyId;

//     if (companies.length > 0) {
//       companyId = companies[0].id;

//       await connection.query(
//         `UPDATE companies
//          SET company_name = ?, registered_office = ?
//          WHERE id = ?`,
//         [
//           data.companyName,
//           data.registeredOffice,
//           companyId
//         ]
//       );

//     } else {
//       const [result] = await connection.query(
//         `INSERT INTO companies
//          (company_name, cin, registered_office)
//          VALUES (?, ?, ?)`,
//         [
//           data.companyName,
//           data.cin,
//           data.registeredOffice
//         ]
//       );

//       companyId = result.insertId;
//     }

//     // One director per company + DIN
//     const [directors] = await connection.query(
//       `SELECT id FROM directors
//        WHERE company_id = ? AND din = ?
//        LIMIT 1`,
//       [companyId, data.din]
//     );

//     if (directors.length > 0) {
//       await connection.query(
//         `UPDATE directors
//          SET director_name = ?
//          WHERE company_id = ? AND din = ?`,
//         [
//           data.directorName,
//           companyId,
//           data.din
//         ]
//       );

//     } else {
//       await connection.query(
//         `INSERT INTO directors
//          (company_id, director_name, din)
//          VALUES (?, ?, ?)`,
//         [
//           companyId,
//           data.directorName,
//           data.din
//         ]
//       );
//     }

//     // Every generated document gets its own history record
//     await connection.query(
//       `INSERT INTO generated_documents
//        (company_id, document_type, meeting_date, created_by_director_din)
//        VALUES (?, ?, ?, ?)`,
//       [
//         companyId,
//         documentType,
//         documentType === "egm" ? meetingDate : null,
//         data.din
//       ]
//     );

//     await connection.commit();

//     connection.release();
//     connection = null;

//     res.setHeader("Content-Type", contentType);
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename="${filename}"`
//     );
//     res.setHeader("Content-Length", fileBuffer.length);

//     return res.send(fileBuffer);

//   } catch (error) {
//     if (connection) {
//       try {
//         await connection.rollback();
//       } catch (rollbackError) {
//         console.error(rollbackError);
//       }

//       connection.release();
//     }

//     console.error("Document generation error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Document generation failed.",
//       error: error.message
//     });
//   }
// }

// module.exports = {
//   generateDocument,
//   healthCheck
// };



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
