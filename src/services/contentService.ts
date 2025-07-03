/**
 * Get and set data to the API for content
 */

import bassApi from './bassApi';
import { APIContent, FormDataPrefix } from '../models';
import { createWorksheetContentKey } from '../other/utils';

class ContentService {
	public async getContent(namespaces: string[]): Promise<APIContent> {
		return bassApi.getContent(namespaces);
	}

	public async putContent(data: APIContent) {
		await bassApi.putContent(data);
	}

	public async getFormFields(namespace: string, names: string, instanceId: string): Promise<string[]> {
		const content = await this.getContent([namespace]) || {};
		const contentData = content[namespace] || {};

		const namesParts: string[] = names.split(',').map((n: string) => n.trim());
		const expectedNames = namesParts.map(name => `${FormDataPrefix}${name}`);

		const values = [];

		const contentKey = createWorksheetContentKey(instanceId);
		if (contentData[contentKey]) {
			let instanceData: any = {};
			try {
				instanceData = JSON.parse(contentData[contentKey]);
			} catch (err) {
				console.log('Badly formated instance content data: ' + contentData[contentKey] + ', err: ' + err.message);
			}

			const instanceDataKeys = Object.keys(instanceData);
			for (const expectedName of expectedNames) {
				if (instanceDataKeys.includes(expectedName)) {
					values.push(instanceData[expectedName]);
				}
			}

		}

		return values;
	}

	public async getNamespaceFormFields(namespace: string, instanceId: string): Promise<Record<string, string>> {
		const content = await this.getContent([namespace]) || {};
		const contentData = content[namespace] || {};
		const contentKey = createWorksheetContentKey(instanceId);
		const result: Record<string, string> = {};

		if (contentData[contentKey]) {
			let instanceData: any = {};
			try {
				instanceData = JSON.parse(contentData[contentKey]);
			} catch (err) {
				console.log('Badly formated instance content data: ' + contentData[contentKey] + ', err: ' + err.message);
			}

			const instanceDataKeys = Object.keys(instanceData);
			const formDataKeys = instanceDataKeys.filter(key => key.startsWith(FormDataPrefix));
			for (const key of formDataKeys) {
				const keyWithoutPrefix = key.replace(FormDataPrefix, '');
				result[keyWithoutPrefix] = instanceData[key];
			}
		}

		return result;
	}
}

export default new ContentService();
