/**
 * Get and set data to the API for modules
 */

import { Module, WorksheetOverview } from '@/models';
import contentService from '@/services/contentService';
import handleLoginTimeout from '@/other/handleLoginTimeout';

interface ModuleWorksheetFromAPI {
	'content-id': number;
	'content-name': string;
	tags: string[];
}

interface ModuleFromAPI {
	'module-id': number;
	'module-name': string;
	'active?': boolean;
	worksheets: ModuleWorksheetFromAPI[];
}

class ModulesService {
	public async getAll(): Promise<Module[]> {
		const response = await fetch('/api/user/tx/modules');

		if (response.status !== 200) {
			handleLoginTimeout(response);
			// handleLoginTimeout() always kills further execution
		}

		const modulesFromAPI = await response.json() as ModuleFromAPI[];
		const progressData = await contentService.getContent(['progress']);
		const returnData = [] as Module[];

		modulesFromAPI.forEach(module => {
			if (module['active?'] === true) {
				const moduleToReturn = {
					id: module['module-id'],
					name: module['module-name'],
					worksheets: [],
				} as Module;

				module.worksheets.forEach(worksheet => {
					const worksheetToReturn = {
						id: worksheet['content-id'],
						name: worksheet['content-name'],
						namespace: 'bogus-hittepå-namespace',
						tags: worksheet.tags,
					} as WorksheetOverview;

					moduleToReturn.worksheets.push(worksheetToReturn);
				});

				returnData.push(moduleToReturn);
			}
		});

		return returnData;
	}
}

export default new ModulesService();
