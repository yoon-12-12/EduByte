import {
  access,
  cp,
  readdir,
  rm,
} from "node:fs/promises";
import path from "node:path";
import { build } from "vite";

const projectRoot = process.cwd();
const buildId = `${process.pid}-${Date.now()}`;
const outputDirectory =
  path.join(projectRoot, "dist");
const stagingDirectory =
  path.join(projectRoot, `.dist-stage-${buildId}`);
const previousDirectory =
  path.join(projectRoot, `.dist-backup-${buildId}`);

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") {
      return false;
    }

    throw error;
  }
}

async function getFiles(
  root,
  relativeDirectory = ""
) {
  const entries =
    await readdir(
      path.join(root, relativeDirectory),
      { withFileTypes: true }
    );

  const files = [];

  for (const entry of entries) {
    const relativePath =
      path.join(
        relativeDirectory,
        entry.name
      );

    if (entry.isDirectory()) {
      files.push(
        ...await getFiles(
          root,
          relativePath
        )
      );
    } else {
      files.push(relativePath);
    }
  }

  return files;
}

let previousOutputBackedUp = false;

try {
  await build({
    configFile: path.join(
      projectRoot,
      "vite.config.ts"
    ),
    root: projectRoot,
    build: {
      outDir: stagingDirectory,
      emptyOutDir: true,
    },
  });

  if (await exists(outputDirectory)) {
    await cp(
      outputDirectory,
      previousDirectory,
      {
        recursive: true,
        errorOnExist: true,
      }
    );
    previousOutputBackedUp = true;
  }

  try {
    await cp(
      stagingDirectory,
      outputDirectory,
      {
        recursive: true,
        force: true,
      }
    );

    const stagedFiles =
      new Set(
        await getFiles(stagingDirectory)
      );

    const publishedFiles =
      await getFiles(outputDirectory);

    await Promise.all(
      publishedFiles
        .filter(
          (filePath) =>
            !stagedFiles.has(filePath)
        )
        .map((filePath) =>
          rm(
            path.join(
              outputDirectory,
              filePath
            )
          )
        )
    );
  } catch (copyError) {
    try {
      await rm(outputDirectory, {
        recursive: true,
        force: true,
      });

      if (previousOutputBackedUp) {
        await cp(
          previousDirectory,
          outputDirectory,
          {
            recursive: true,
            force: true,
          }
        );
      }
    } catch (restoreError) {
      throw new Error(
        `Publishing the build failed (${copyError.message}), and restoring the previous output failed (${restoreError.message}).`
      );
    }

    if (previousOutputBackedUp) {
      await rm(previousDirectory, {
        recursive: true,
      });
      previousOutputBackedUp = false;
    }

    throw copyError;
  }

  if (previousOutputBackedUp) {
    await rm(previousDirectory, {
      recursive: true,
    });
    previousOutputBackedUp = false;
  }
} finally {
  await rm(stagingDirectory, {
    recursive: true,
    force: true,
  });
}
