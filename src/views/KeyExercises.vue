<template>
	<div>
		<h1 class="header">Nyckelövningar</h1>

		<b-alert dismissable variant="info" v-model="showDismissibleAlert">
			<h2>Låst innehåll</h2>
			<p>När du kommit längre i ditt huvudspår kommer du kunna jobba med nyckelövningar här!</p>
			<font-awesome-icon icon="lock" size="4x"></font-awesome-icon>
			<button v-on:click="showDismissibleAlert = false" class="no-button close">
				<font-awesome-icon icon="times-circle" size="2x"></font-awesome-icon>
			</button>
		</b-alert>

		<div class="card key-exercises">
			<h2>Dina nyckelövningar</h2>

			<router-link v-for="ws in getKeyExercises()" :key="ws.id" :to="`/worksheet/${ws.parentModule.id}/${ws.id}`" :class="{ unlocked: ws.unlocked }" :disabled="ws.unlocked ? disabled : ''">
				<component :is="getIcon(ws)" v-if="getIcon(ws)" class="ws-icon" />
				<p>{{ ws.name }}</p>
			</router-link>
		</div>
	</div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { createDecorator } from 'vue-class-component';
import { Module, ProgressData, WorksheetOverview } from '@/models';
import modulesService from '@/services/modulesService';
import progressDataService from '@/services/progressDataService';
import { getFormattedModules, getWsIcon } from '@/other/moduleListUtils';

@Component({})
export default class KeyExercises extends Vue {
	private showDismissibleAlert: boolean = true;
	private modules: Module[] = [];
	private progressData: ProgressData = {modules: {}};

	public getKeyExercises(): WorksheetOverview[] {
		const keyExercises: WorksheetOverview[] = [];
		const formattedModules = getFormattedModules(this.modules, this.progressData);

		for (const module of formattedModules) {
			for (const ws of module.worksheets) {
				ws.tags.forEach(tag => {
					if (tag === 'type=key-exercise') {
						keyExercises.push(ws);
						if (ws.unlocked) {
							this.showDismissibleAlert = false;
						}
					}
				});
			}
		}

		return keyExercises;
	}

	public getIcon(ws: WorksheetOverview): Vue.Component | null {
		return getWsIcon(ws);
	}

	public async mounted() {
		this.modules = await modulesService.getAll();
		this.progressData = await progressDataService.getAll();
	}
}
</script>

<style lang="scss">
	.key-exercises a {
		display: block;
		margin-left: auto;
		margin-right: auto;
		width: 60vw;
		margin-top: 10vw;
		clear: both;
	}

		.key-exercises a svg {
			float: left;
		}

		.key-exercises a p {
			display: flex;
			align-items: center;
			height: 18vw;
			padding-left: 3vw;
			font-size: 3vw;
		}
</style>
