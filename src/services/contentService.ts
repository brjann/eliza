/**
 * Get and set data to the API for content
 */

import bassApi from './bassApi';
import { APIContent } from '../models';
import eventBus from '../other/eventBus';

class ContentService {
	public async getContent(namespaces: string[]): Promise<APIContent> {
		return bassApi.getContent(namespaces);
	}

	public async putContent(data: APIContent) {
		await bassApi.putContent(data);
		eventBus.$emit('contentUpdated');
	}
}

export default new ContentService();
