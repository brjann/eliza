/**
 * Get and set data to the API for modules
 */

import bassApi from './bassApi';
import { Module, WorksheetOverview } from '../models';

class ModulesService {
	public async getAll(options?: {
		tags?: string[],
		includeInactive?: boolean,
	}): Promise<Module[]> {
		const tags = options?.tags ?? [];
		const includeInactive = options?.includeInactive ?? false;

		const modulesFromAPI = await bassApi.getModules();
		const returnData = [] as Module[];

		for (const module of modulesFromAPI) {
			if (includeInactive || module['active?'] === true) {
				const moduleTags = module.tags || [];
				let discardModule = false;

				// Check for tags if provided, otherwise filter out special content modules
				if (tags.length) {
					for (const tag of tags) {
						if (!moduleTags.includes(tag)) {
							discardModule = true;
							break;
						}
					}
				} else if (moduleTags.includes('eliza-special-content')) {
					discardModule = true;
				}

				if (discardModule) continue;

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
		}

		return returnData;
	}
}

export default new ModulesService()
