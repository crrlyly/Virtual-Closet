import fs from "fs";
// import path from "path";

export function convertBase64(imagePath) {
  if (!imagePath) {
    console.error("Please provide an image path.");
    process.exit(1);
  }

  const imageBuffer = fs.readFileSync(imagePath);
  const base64 = imageBuffer.toString("base64");

  return base64
}

// const imagePath = process.argv[2];

// if (!imagePath) {
//   console.error("Please provide an image path.");
//   process.exit(1);
// }

// const imageBuffer = fs.readFileSync(imagePath);
// const base64 = imageBuffer.toString("base64");

// const output = {
//   image: base64,
// };

// const outputPath = path.resolve("postman-image.json");

// fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), "utf8");

// console.log("Image converted successfully!");
// console.log("Saved to:", outputPath);
// console.log("Source image:", path.resolve(imagePath));
