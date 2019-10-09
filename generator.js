const fs = require("fs").promises;
const path = require("path");

function withoutExtension(fileName) {
  return fileName.substring(0, fileName.lastIndexOf("."));
}

function generateMarkdownLine(depth, dir, file, numbering) {
  const nameWithoutExtension = withoutExtension(file);
  return numbering
    ? new Array(depth + 1).join("  ") +
        `${numbering}. [${
          nameWithoutExtension.match(/[0-9]+. +(.+)$/)[1]
        }](${nameWithoutExtension})`
    : new Array(depth + 1).join("  ") +
        `- [${nameWithoutExtension}](${nameWithoutExtension})`;
}

async function walk(dir, fileList = [], depth = 0) {
  const files = await fs.readdir(dir);

  for (const file of files) {
    if (file === ".git" || file === "_Sidebar.md" || file === "generator.js")
      continue;

    const stat = await fs.stat(path.join(dir, file));
    if (stat.isDirectory()) {
      fileList = await walk(path.join(dir, file), fileList, depth + 1);
    } else {
      const numbering = parseInt(file, 10);
      if (isNaN(numbering)) {
        fileList.push(generateMarkdownLine(depth, dir, file));
      } else {
        const title = file.match(/[0-9]+. +(.+)$/)[1];
        if (title) {
          fileList.push(generateMarkdownLine(depth, dir, file, numbering));
        } else {
          fileList.push(generateMarkdownLine(depth, dir, file));
        }
      }
    }
  }

  return fileList;
}

walk("./").then(res => {
  console.log(res.join("\n"));
  fs.writeFile("./_Sidebar.md", res.join("\n"));
});
