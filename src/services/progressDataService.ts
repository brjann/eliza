/**
 * Get and set progress data
 */

import contentService from '@/services/contentService';
import { ProgressData } from '@/models';

class ProgressDataService {
	public async getAll(): Promise<ProgressData> {
		const progressData = await contentService.getContent(['progressData']);
		const returnData = {modules: []};

		console.log('GÅ IGENOM progressData och sätt dom upplåsta!');
		console.log(progressData);

		return returnData;
	}
}

export default new ProgressDataService();
