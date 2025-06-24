import contentService from '../services/contentService';
import eventBus from '../other/eventBus';
import { createWorksheetContentKey, defaultInstanceId } from '../other/utils';
import { FormDataPrefix } from '../models';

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
			default: "3",
		},
	},
	template,
	data(): Data {
		return {
			value: '',
		};
	},
	methods: {
		async loadValue() {
			const that = this as unknown as Data;
			const thatAny = this as any;
			const content = await contentService.getContent([thatAny.namespace]) || {};
			const contentData = content[thatAny.namespace] || {};

			const names: string[] = thatAny.name.split(',').map((n: string) => n.trim());
			const expectedNames = names.map(name => `${FormDataPrefix}${name}`);

			const contentKey = createWorksheetContentKey(thatAny.instanceId);
			if (contentData[contentKey]) {
				let instanceData: any = {};
				try {
					instanceData = JSON.parse(contentData[contentKey]);
				} catch (err) {
					console.log('Badly formated instance content data: ' + contentData[contentKey] + ', err: ' + err.message);
				}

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
	},
	async created() {
		const thatAny = this as any;
		await thatAny.loadValue();

		eventBus.$on('contentUpdated', thatAny.loadValue);
	},
	async destroyed() {
		const thatAny = this as any;
		eventBus.$off('contentUpdated', thatAny.loadValue);
	},
};
