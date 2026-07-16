// const fs = require('fs');
// const pdfParse = require('pdf-parse');
// const AppError = require('../utils/AppError');
// console.log(pdfParse,"pdfparse")
// class DocumentService {
//   async extractText(file) {
//     if (!file) throw new AppError('No file provided', 400);

//     const buffer = file.buffer || fs.readFileSync(file.path);
//     console.log(buffer,"soil buffer")
//     if (file.mimetype === 'application/pdf') {
//       console.log(buffer,"buffer")
//       const data = await pdfParse(buffer);
//       return data.text;
//     }

//     if (file.mimetype === 'text/plain') {
//       return buffer.toString('utf-8');
//     }

//     if (file.mimetype?.startsWith('image/')) {
//       return `[Image file: ${file.originalname}]`;
//     }

//     return buffer.toString('utf-8').slice(0, 50000);
//   }
// }

// module.exports = new DocumentService();

const fs = require("fs");
const { PDFParse } = require("pdf-parse");
const AppError = require("../utils/AppError");
const path = require("path");

class DocumentService {
  async extractText(file) {
    console.log("Inside extractText:", file);
    console.log("File path:", file.path);
console.log("Exists:", fs.existsSync(file.path));

console.log("Files inside extract:");
console.log(fs.readdirSync(path.dirname(file.path)));
    if (!file) {
      throw new AppError("No file provided", 400);
    }

    const buffer = file.buffer || fs.readFileSync(file.path);

    if (file.mimetype === "application/pdf") {
      const parser = new PDFParse({
        data: buffer,
      });

      const result = await parser.getText();

      await parser.destroy?.();

      return result.text;
    }

    if (file.mimetype === "text/plain") {
      return buffer.toString("utf8");
    }

    if (file.mimetype?.startsWith("image/")) {
      return `[Image file: ${file.originalname}]`;
    }

    return buffer.toString("utf8").slice(0, 50000);
  }
}

module.exports = new DocumentService();