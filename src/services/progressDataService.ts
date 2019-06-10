/**
 * Get and set progress data
 */

import contentService from '@/services/contentService';
import { ProgressData, APIContent } from '@/models';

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

	public async unlock(moduleId: number, worksheetName: string): Promise<void> {
		const apiContent = await contentService.getContent(['progressData']) || {} as APIContent;

		if (!apiContent.progressData) {
			apiContent.progressData = {};
		}

		if (!apiContent.progressData['module_' + moduleId]) {
			apiContent.progressData['module_' + moduleId] = worksheetName;
		} else {
			const currentUnlockedWorksheets = apiContent.progressData['module_' + moduleId].split(',');
			if (!currentUnlockedWorksheets.includes(worksheetName)) {
				currentUnlockedWorksheets.push(worksheetName);
			}
			apiContent.progressData['module_' + moduleId] = currentUnlockedWorksheets.join(',');
		}

		await contentService.putContent(apiContent);
	}
}

export default new ProgressDataService();
