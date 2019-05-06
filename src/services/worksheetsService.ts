
class WorksheetsService {
  public async getById(moduleId: number, worksheetId: number): Promise<any> {
    const response = await fetch(`/api/user/tx/module-worksheet/${moduleId}/${worksheetId}`);
    const data = await response.json();
    return data;
  }
}

export default new WorksheetsService();
