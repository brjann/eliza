import { Module, ProgressData, WorksheetOverview } from '../models';
import { getFormattedModules, getGroupedWorksheets, getIcon } from '../other/moduleListUtils';

const template = /*html*/`
	<div>
		<div class="card" v-for="mod in getFormattedModules(modules, progressData)" :key="mod.id">
			<h2>{{ mod.name }}</h2>

			<ul class="icon-list">
				<li v-for="(worksheets, group) in getGroupedWorksheets(mod)" :key="group">
					<router-link v-for="ws in worksheets" :key="ws.id" :to="'/worksheet/' + mod.id + '/' + ws.id" :class="{ unlocked: ws.unlocked }" :disabled="!ws.unlocked">
						<img :src="getIcon(ws)" alt="Icon" class="ws-icon">
						<img v-if="ws.completed" src="icons/check.svg" alt="Completed" class="ws-completed-icon"/>
						{{ ws.name }}
					</router-link>
				</li>
			</ul>
		</div>
	</div>
`;

const instance = {
	template,
	props: ['modules', 'progressData'],
	methods: {
		getFormattedModules: (modules: Module[], progressData: ProgressData): Module[] => {
			return getFormattedModules(modules, progressData);
		},
		getGroupedWorksheets: (module: Module): any => {
			return getGroupedWorksheets(module);
		},
		getIcon: (ws: WorksheetOverview): string => {
			return getIcon(ws);
		},
	},
};

export default instance;
