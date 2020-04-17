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

		const names: string[] = thatAny.name.split(',').map((n: string) => n.trim());
		const expectedNames = names.map(name => `formData-${name}`);

		const contentKey = createWorksheetContentKey(thatAny.instanceId);
		console.log('--- contentdata: ' + JSON.stringify(contentData));
		if (contentData[contentKey]) {
			let instanceData: any = {};
			try {
				instanceData = JSON.parse(contentData[contentKey]);
			} catch (err) {
				console.log('Badly formated instance content data: ' + contentData[contentKey] + ', err: ' + err.message);
			}

			console.log('Instancedata: ' + JSON.stringify(Object.keys(instanceData)));

			const values = [];
			const instanceDataKeys = Object.keys(instanceData);
			for (const expectedName of expectedNames) {
				if (instanceDataKeys.includes(expectedName)) {
					values.push(instanceData[expectedName]);
				}
			}

			that.value = values.join('\n');
		}
	}
};
