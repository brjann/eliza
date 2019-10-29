/**
 * Get and set progress data
 */

import contentService from './contentService';
import { ProgressData, APIContent } from '../models';

class ProgressDataService {
	public async getAll(): Promise<ProgressData> {
		const apiResponse = await contentService.getContent(['progressData']);
		const returnData = {modules: {}} as ProgressData;

		if (apiResponse && apiResponse.progressData) {
			for (const moduleStr of Object.keys(apiResponse.progressData)) {
				const moduleId = String(moduleStr.split('_')[1]);
				const worksheetNamespaces = apiResponse.progressData[moduleStr].split(',');

				returnData.modules[moduleId] = worksheetNamespaces;
			}
		}

		return returnData;
	}

	public async complete(moduleId: number, worksheetName: string): Promise<void> {
		const apiContent = await contentService.getContent(['progressData']) || {} as APIContent;

		if (!apiContent.progressData) {
			apiContent.progressData = {};
		}

		if (!apiContent.progressData['module_' + moduleId]) {
			apiContent.progressData['module_' + moduleId] = worksheetName;
		} else {
			const currentCompletedWorksheets = apiContent.progressData['module_' + moduleId].split(',');
			if (!currentCompletedWorksheets.includes(worksheetName)) {
				currentCompletedWorksheets.push(worksheetName);
			}
			apiContent.progressData['module_' + moduleId] = currentCompletedWorksheets.join(',');
		}

		await contentService.putContent(apiContent);
	}

	public async clearAll(): Promise<void> {
		const apiContent = await contentService.getContent(['progressData']) || {} as APIContent;

		for (const module in apiContent.progressData) {
			apiContent.progressData[module] = '';
		}


		await contentService.putContent(apiContent);
	}
}

export default new ProgressDataService();
