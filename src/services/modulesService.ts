/**
 * Get and set data to the API for modules
 */

import bassApi from './bassApi';
import { Module, WorksheetOverview } from '../models';

class ModulesService {
	public async getAll(): Promise<Module[]> {
		const modulesFromAPI = await bassApi.getModules();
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
						namespace: worksheet.namespace,
						tags: worksheet.tags,
						unlocked: false,
						moduleId: moduleToReturn.id,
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
