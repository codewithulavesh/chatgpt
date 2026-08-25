import { fileService } from "./file.service";
import { AppError } from "../../utils/errors";

export class PatchService {
  async replace(
    projectRoot: string,
    relativePath: string,
    oldContent: string,
    newContent: string,
    expectedOccurrences = 1,
  ) {
    const current = await fileService.read(projectRoot, relativePath);
    const occurrences = current.split(oldContent).length - 1;

    if (occurrences !== expectedOccurrences) {
      throw new AppError(
        "PATCH_CONFLICT",
        `Expected ${expectedOccurrences} occurrence(s), found ${occurrences}`,
        409,
      );
    }

    const updated = current.replace(oldContent, newContent);
    await fileService.write(projectRoot, relativePath, updated);

    return {
      path: relativePath,
      occurrences,
      changed: updated !== current,
    };
  }
}

export const patchService = new PatchService();
