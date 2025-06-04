/**
 * Get and set progress data
 */

import contentService from './contentService';
import { APIContent, WorksheetDetails, InstanceProgressData, NamespaceProgressData, ModuleProgressData, ModulesProgressData } from '../models';

class ProgressDataService {
	public async getAll(): Promise<ModulesProgressData> {
		const apiResponse = await contentService.getContent(['progressData']);
		const returnData = {} as ModulesProgressData;

		if (apiResponse && apiResponse.progressData) {
			for (const moduleStr of Object.keys(apiResponse.progressData)) {
				const moduleId = String(moduleStr.split('_')[1]);

				// Parse JSON in APIContent
				let moduleData: ModuleProgressData = {};
				try {
					if (apiResponse.progressData[`module_${moduleId}`]) {
						moduleData = JSON.parse(apiResponse.progressData[`module_${moduleId}`]);
					}
				} catch (err) {
					console.log(`Bad module progress data loaded, err: ${err.message}. data: ${apiResponse.progressData[`module_${moduleId}`]}`);
				}

				returnData[moduleId] = moduleData;
			}
		}

		return returnData;
	}

	public async completeInstance(worksheet: WorksheetDetails, instanceId: string, instanceName: string): Promise<void> {
		await this.updateInstance(worksheet, instanceId, instanceName, true);
	}

	public async updateInstance(worksheet: WorksheetDetails, instanceId: string, instanceName: string, complete: boolean | undefined = undefined): Promise<void> {
		const moduleData = await this.getModuleData(worksheet);
		const namespaceData = this.getNamespaceData(moduleData, worksheet);

		// Complete existing instance or create a new one
		let instanceData: InstanceProgressData = {
			instanceId,
			instanceName,
			complete: complete ? true : false
		};
		const existingInstanceData = namespaceData.instances.find((instance: InstanceProgressData) => {
			return instance.instanceId === instanceId;
		});

		if (!existingInstanceData) {
			// New instance, increase instance counter (used for naming postfix)
			namespaceData.instanceCounter = (namespaceData.instanceCounter || 0) + 1;
			namespaceData.instances.push(instanceData);
		} else {
			// Update existing instance
			instanceData = existingInstanceData;
		}

		instanceData.instanceName = instanceName;

		if (complete !== undefined) {
			instanceData.complete = complete;
		}

		await this.saveModuleData(moduleData, worksheet);
	}

	public async getInstance(worksheet: WorksheetDetails, instanceId: string): Promise<InstanceProgressData | undefined> {
		const moduleData = await this.getModuleData(worksheet);
		const namespaceData = this.getNamespaceData(moduleData, worksheet);

		const existingInstanceData = namespaceData.instances.find((instance: InstanceProgressData) => {
			return instance.instanceId === instanceId;
		});

		return existingInstanceData;
	}

	public async deleteInstance(worksheet: WorksheetDetails, instanceId: string) {
		const moduleData: ModuleProgressData = await this.getModuleData(worksheet);
		const namespaceData: NamespaceProgressData = this.getNamespaceData(moduleData, worksheet);

		const existingInstanceDataIndex = namespaceData.instances.findIndex((instance: InstanceProgressData) => {
			return instance.instanceId === instanceId;
		});

		// Nothing to to if it doesn't exist
		if (existingInstanceDataIndex === -1) return;

		// .. otherwise remove the instance
		namespaceData.instances.splice(existingInstanceDataIndex, 1);

		// .. and save
		await this.saveModuleData(moduleData, worksheet);
	}

	public async clearAll(): Promise<void> {
		const apiContent = await contentService.getContent(['progressData']) || {} as APIContent;

		for (const module in apiContent.progressData) {
			apiContent.progressData[module] = '';
		}


		await contentService.putContent(apiContent);
	}

	public async getNamespaceProgressData(worksheet: WorksheetDetails) {
		const moduleData = await this.getModuleData(worksheet);
		const namespaceData = this.getNamespaceData(moduleData, worksheet);

		return namespaceData;
	}

	private async getModuleData(worksheet: WorksheetDetails): Promise<ModuleProgressData> {
		const apiContent = await contentService.getContent(['progressData']) || {} as APIContent;

		if (!apiContent.progressData) {
			apiContent.progressData = {};
		}

		if (!apiContent.progressData[`module_${worksheet.moduleId}`]) {
			apiContent.progressData[`module_${worksheet.moduleId}`] = '{}';
		}

		// Parse JSON in APIContent
		let moduleData: ModuleProgressData = {};
		try {
			moduleData = JSON.parse(apiContent.progressData[`module_${worksheet.moduleId}`]);
		} catch (err) {
			console.log(`Bad module progress data loaded, err: ${err.message}`);
		}

		return moduleData;
	}

	private async saveModuleData(moduleData: ModuleProgressData, worksheet: WorksheetDetails): Promise<void> {
		const apiContent: APIContent = {
			progressData: {}
		};
		apiContent.progressData['module_' + worksheet.moduleId] = JSON.stringify(moduleData);

		await contentService.putContent(apiContent);
		console.log('Saved progress data: ' + JSON.stringify(apiContent));
	}

	private getNamespaceData(moduleData: ModuleProgressData, worksheet: WorksheetDetails): NamespaceProgressData {
		if (!moduleData[worksheet.namespace]) {
			moduleData[worksheet.namespace] = new Array<NamespaceProgressData>();
		}

		// Find existing namespace progress data or create a new one
		let namespaceData: NamespaceProgressData = { worksheetId: worksheet.id, instances: [] };
		const existingNamespaceData = moduleData[worksheet.namespace].find((namespaceData: NamespaceProgressData) => {
			return namespaceData.worksheetId === worksheet.id;
		});

		if (!existingNamespaceData) {
			moduleData[worksheet.namespace].push(namespaceData);
		} else {
			namespaceData = existingNamespaceData;
		}

		return namespaceData;
	}
}

export default new ProgressDataService();
