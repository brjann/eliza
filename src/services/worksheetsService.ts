import WorksheetDetails from '@/models/Worksheet';

class WorksheetsService {
  public async getById(moduleId: number, worksheetId: number): Promise<WorksheetDetails> {
    const response = await fetch(`/api/user/tx/module-worksheet/${moduleId}/${worksheetId}`);
    const data = await response.json();
    return data;
  }
}

export default new WorksheetsService();
