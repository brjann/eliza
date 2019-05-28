/**
 * Get and set data to the API for modules
 */

import Module from '../models/Module';

interface ModuleWorksheetResponse {
  'content-id': number;
  'content-name': string;
  tags: string[];
}

interface ModuleResponse {
  'module-id': number;
  'module-name': string;
  worksheets: ModuleWorksheetResponse[];
}

class ModulesService {
  public async getAll(): Promise<Module[]> {
    const response = await fetch('/api/user/tx/modules');
    const data = await response.json() as ModuleResponse[];

    return data.map((d) => {
      return {
        id: d['module-id'],
        name: d['module-name'],
        worksheets: d.worksheets.map((ws) => {
          return {
            id: ws['content-id'],
            name: ws['content-name'],
            namespace: 'asdf',
            tags: ws.tags,
          };
        }),
      };
    });
  }
}

export default new ModulesService();
