import { schemaService } from "./schema.service";

export class MigrationService {
  async verify() {
    return schemaService.healthCheck();
  }
}

export const migrationService = new MigrationService();
