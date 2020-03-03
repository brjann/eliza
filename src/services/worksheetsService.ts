/**
 * Get and set data to the API for worksheets
 */

import bassApi from './bassApi';
import { WorksheetDetails } from '../models';

class WorksheetsService {
	public async getById(moduleId: number, worksheetId: number): Promise<WorksheetDetails> {
		const response = await bassApi.getWorksheet(moduleId, worksheetId);

		return {
			id: worksheetId,
			moduleId,
			name: response['content-name'],
			namespace: response.namespace,
			tags: response.tags,
			text: response.text,
		};
	}
}

export default new WorksheetsService();
