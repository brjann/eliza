import contentService from '../services/contentService';
import { createWorksheetContentKey, defaultInstanceId } from '../other/utils';

const template = /*html*/`
<div class="linked-input">
	<textarea v-if="nodeName === 'TEXTAREA'" v-model="value" :rows="textareaRows" disabled></textarea>

	<input v-else-if="nodeName === 'INPUT'" v-model="value" disabled />
</div>`;

type Data = {
	value: string,
}

export default {
	props: {
		nodeName: String,
		name: String,
		namespace: String,
		instanceId: {
			type: String,
			default: defaultInstanceId,
		},
		textareaRows: {
			type: String,
			default: 3,
		},
	},
	template,
	data(): Data {
		return {
			value: '',
		};
	},
	methods: {
	},
	async created() {
		const that = this as unknown as Data;
		const thatAny = this as any;
		const content = await contentService.getContent([thatAny.namespace]) || {};
		const contentData = content[thatAny.namespace] || {};

		const contentKey = createWorksheetContentKey(thatAny.instanceId);
		if (contentData[contentKey]) {
			let instanceData: any = {};
			try {
				instanceData = JSON.parse(contentData[contentKey]);
			} catch (err) {
				console.log('Badly formated instance content data: ' + contentData[contentKey] + ', err: ' + err.message);
			}

			for (const formFieldName of Object.keys(instanceData)) {
				const expectedName = `formData-${thatAny.name}`;

				if (formFieldName === expectedName) {
					that.value = instanceData[expectedName];
				}
			}
		}
	}
};
