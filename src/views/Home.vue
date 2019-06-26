<template>
	<div>
		<h1 class="header">Huvudspår</h1>
		<div class="container">
			<modules-list-view :modules="modules" :progressData="progressData"></modules-list-view>
		</div>
	</div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';

import { Module, ProgressData } from '@/models';

import ModulesListView from '@/components/ModulesListView.vue';
import modulesService from '@/services/modulesService';
import progressDataService from '@/services/progressDataService';
import { createDecorator } from 'vue-class-component';

@Component({
	components: {
		ModulesListView,
	},
})
export default class Home extends Vue {
	private modules: Module[] = [];
	private progressData: ProgressData = {modules: {}};

	public async mounted() {
		this.modules = await modulesService.getAll();
		this.progressData = await progressDataService.getAll();
	}
}
</script>

<style lang="scss">
</style>
