// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import Url from 'url-parse';

import modulesService from '../services/modulesService';
import progressDataService from '../services/progressDataService';
import worksheetInstances from './worksheetInstances'
import worksheet from './worksheet';
import bassApi from '../services/bassApi';
import { AppMode, WorksheetOverview } from '../models';
import { getFormattedModules } from '../other/moduleListUtils';

const template = /*html*/`
<div>
	<div v-if="loaded && worksheet && worksheet.instances.length === 1 && !isKeyExercise(worksheet)">
		<worksheet :module-id="String(worksheet.moduleId)" :worksheet-id="String(worksheet.id)" :instance-id="worksheet.instances[0].instanceId"></worksheet>
	</div>

	<div v-else-if="loaded && worksheet" class="d-flex flex-column align-items-center">
		<div>
			<h1>{{ worksheet.name }}</h1>
		</div>
		<div class="card container">
			<div class="card-content">
				<worksheet-instances :worksheet="worksheet" no-new/>
			</div>
		</div>
	</div>

	<div v-else-if="contentType !== 'worksheet'">
		Only content of type "worksheet" can be reviewed.
	</div>
</div>`;

type Data = {
	worksheet: WorksheetOverview | undefined,
	loaded: boolean,
	moduleId: string,
	contentId: string,
	contentType: string,
};

export default {
	template,
	data: (): Data => {
		return {
			worksheet: undefined,
			loaded: false,
			moduleId: '',
			contentId: '',
			contentType: '',
		}
	},
	async created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		// Load review info from url
		const query = new Url(window.location.href, '', true).query;
		const userId = query['user-id'] || '';
		const treatmentAccessId = query['treatment-access-id'] || '';
		const moduleId = query['module-id'] || '';
		const contentId = query['content-id'] || '';
		const contentType = query['content-type'] || '';

		that.contentType = contentType;
		// Configure BASS API to be in "review mode"
		bassApi.enableReviewMode({
			treatmentAccessId,
			userId,
		});

		// Configure app to review mode
		thatAny.mode = AppMode.Review;

		// Find worksheet to review
		const modules = await modulesService.getAll({ includeInactive: true });
		const progressData = await progressDataService.getAll();

		const formattedModules = getFormattedModules(modules, progressData);
		const module = formattedModules.find(module => String(module.id) === moduleId);

		if(!module) return;

		that.worksheet = module.worksheets.find(ws => String(ws.id) === contentId);

		that.loaded = true;
	},
	methods: {
		isKeyExercise(ws: WorksheetOverview): boolean {
			return ws.tags.some(tag => tag.startsWith('type=') &&
					(tag.split('=')[1] == 'key-exercise' || tag.split('=')[1] == 'progress-key-exercise'));
		}
	},
	computed: {
		...mapFields([
			'mode',
		]),
	},
	components: {
		worksheet,
		worksheetInstances,
	},
};
