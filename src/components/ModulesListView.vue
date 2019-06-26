<template>
	<div>
		<div class="card" v-for="mod in getFormattedModules(modules, progressData)" :key="mod.id">
			<h2>{{ mod.name }}</h2>

			<ul class="icon-list">
				<li v-for="(worksheets, group) in getGroupedWorksheets(mod)" :key="group">
					<router-link v-for="ws in worksheets" :key="ws.id" :to="`/worksheet/${mod.id}/${ws.id}`" :class="{ unlocked: ws.unlocked }" :disabled="ws.unlocked ? disabled : ''">
						<component :is="getIcon(ws)" v-if="getIcon(ws)" class="ws-icon" />
						{{ ws.name }}
					</router-link>
				</li>
			</ul>
		</div>
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';

import { Module, WorksheetOverview, ProgressData } from '@/models';
import contentService from '@/services/contentService';

import { iconComponents, getFormattedModules, getGroupedWorksheets, getWsIcon } from '@/other/moduleListUtils';

@Component({ components: iconComponents })
export default class ModulesListView extends Vue {
	@Prop() private modules!: Module[];
	@Prop() private progressData!: ProgressData;

	public getFormattedModules(modules: Module[], progressData: ProgressData): Module[] {
		return getFormattedModules(modules, progressData);
	}

	public getGroupedWorksheets(mod: Module): any {
		return getGroupedWorksheets(mod);
	}

	public getIcon(ws: WorksheetOverview): Vue.Component | null {
		return getWsIcon(ws);
	}
}
</script>

<style lang="scss">
</style>
