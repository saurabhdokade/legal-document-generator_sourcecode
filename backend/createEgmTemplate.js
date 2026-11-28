
const fs = require("fs");
const path = require("path");
const {
  Document,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel
} = require("docx");

const output = path.join(
  __dirname,
  "templates",
  "egm_notice.docx"
);

const doc = new Document({
  sections: [{
    properties: {},
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: "{{currentCompanyName}}",
            bold: true,
            size: 28
          })
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun("CIN: {{cin}}")
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun("Registered Office: {{registeredOffice}}")
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: "NOTICE OF EXTRAORDINARY GENERAL MEETING",
            bold: true,
            size: 26
          })
        ]
      }),
      new Paragraph("Date of Notice: {{noticeDate}}"),
      new Paragraph("To,"),
      new Paragraph("The Members of {{currentCompanyName}}"),
      new Paragraph({
        text: "NOTICE",
        heading: HeadingLevel.HEADING_1
      }),
      new Paragraph(
        "Notice is hereby given that an Extraordinary General Meeting of the members of {{currentCompanyName}} will be held on {{meetingDate}} at {{meetingTime}} at {{meetingPlace}} to consider the following business:"
      ),
      new Paragraph({
        text: "SPECIAL BUSINESS",
        heading: HeadingLevel.HEADING_2
      }),
      new Paragraph({
        text: "1. Change of Company Name",
        bold: true
      }),
      new Paragraph(
        "To consider and, if thought fit, to pass the following resolution as a Special Resolution:"
      ),
      new Paragraph(
        "RESOLVED THAT pursuant to the applicable provisions of the Companies Act, 2013 and subject to necessary approvals, the name of the Company be changed from {{currentCompanyName}} to {{proposedCompanyName}}."
      ),
      new Paragraph(
        "RESOLVED FURTHER THAT the Directors of the Company be and are hereby authorised to take necessary steps to give effect to this resolution."
      ),
      new Paragraph({
        text: "By Order of the Board",
        bold: true
      }),
      new Paragraph("For {{currentCompanyName}}"),
      new Paragraph(""),
      new Paragraph("{{directorName}}"),
      new Paragraph("Director"),
      new Paragraph("DIN: {{din}}"),
      new Paragraph("Place: {{meetingPlace}}"),
      new Paragraph({
        text: "NOTES",
        heading: HeadingLevel.HEADING_2
      }),
      new Paragraph(
        "1. A member entitled to attend and vote at the meeting is entitled to appoint a proxy, where permitted by law."
      ),
      new Paragraph(
        "2. Members are requested to bring their attendance details to the meeting."
      ),
      new Paragraph({
        text: "EXPLANATORY STATEMENT",
        heading: HeadingLevel.HEADING_2
      }),
      new Paragraph(
        "The proposed change of name is intended to reflect the Company's proposed business identity. The Board recommends the resolution for consideration by the members."
      )
    ]
  }]
});

async function createTemplate() {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const buffer = await require("docx").Packer.toBuffer(doc);
  fs.writeFileSync(output, buffer);
  console.log("EGM template created:", output);
  console.log("File size:", fs.statSync(output).size, "bytes");
}

createTemplate().catch(console.error);
