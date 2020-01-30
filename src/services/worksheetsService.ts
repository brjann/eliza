/**
 * Get and set data to the API for worksheets
 */

import { WorksheetDetails } from '../models';
import handleLoginTimeout from '../other/handleLoginTimeout';

class WorksheetsService {
	public async getById(moduleId: number, worksheetId: number): Promise<WorksheetDetails> {
		const response = await fetch(`/api/user/tx/module-worksheet/${moduleId}/${worksheetId}`, { credentials: 'include' });

		if (response.status !== 200) {
			handleLoginTimeout(response);
		}

		const data = await response.json();

		return {
			id: worksheetId,
			moduleId,
			name: data['content-name'],
			namespace: data.namespace,
			tags: data.tags,
			text: data.text,
		};
	}

	public async getContentData(moduleId: number, worksheetId: number): Promise<any> {
		const response = await fetch(`/api/user/tx/module-content-data/${moduleId}/${worksheetId}`, { credentials: 'include' });

		if (response.status !== 200) {
			handleLoginTimeout(response);
		}

		return await response.json();
	}

	public async saveContentData(moduleId: number, worksheetId: number, data: any): Promise<void> {
		// Get CSRF token
		const tokenResponse = await fetch(`/api/user/csrf`, { credentials: 'include' });

		if (tokenResponse.status !== 200) {
			handleLoginTimeout(tokenResponse);
		}

		const token = await tokenResponse.text();

		await fetch(`/api/user/tx/module-content-data/${moduleId}/${worksheetId}`, {
			body: JSON.stringify({ data }),
			headers: {
				'Content-Type': 'application/json',
				'X-CSRF-Token': token,
			},
			method: 'PUT',
			credentials: 'include',
		});
	}
}

export default new WorksheetsService();
