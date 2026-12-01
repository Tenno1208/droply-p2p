import { zip } from "fflate";

export async function bundleFilesToZip(
  files: File[],
  zipName?: string
): Promise<File> {
  const fileMap: Record<string, Uint8Array> = {};

  for (const file of files) {
    const buffer = await file.arrayBuffer();
    const rawPath = file.webkitRelativePath || file.name;
    const safePath = rawPath in fileMap ? `${Date.now()}_${rawPath}` : rawPath;
    fileMap[safePath] = new Uint8Array(buffer);
  }

  return new Promise((resolve, reject) => {
    zip(fileMap, { level: 1 }, (err, compressed) => {
      if (err) {
        reject(new Error("Gagal membungkus file menjadi ZIP."));
        return;
      }
      const finalName =
        zipName ||
        `Droply_Bundle_${new Date().toISOString().slice(0, 10)}_${files.length}files.zip`;
      const blob = new Blob([compressed], { type: "application/zip" });
      resolve(new File([blob], finalName, { type: "application/zip" }));
    });
  });
}