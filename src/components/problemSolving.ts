import contentService from '../services/contentService';
import { APIContent } from '../models';

const template = /*html*/`
	<div :id="id" class="problemsolving">
		<p><slot></slot></p>
		<input type="text" placeholder="Skriv en lösning här" v-on:keypress.enter="addSolution"/>

		<div class="solution" v-for="solution in solutions">
			<p @click="toggle(solution)" :class="{ showing: solution.show === 'true' }"><span>{{ solution.summary }}</span></p>
			<div v-if="solution.show === 'true'">
				<label>
					<p>Planera när, var och hur det ska göras:</p>
					<input type="text" placeholder="Skriv din plan här" v-model="solution.plan" />
				</label>
				<label>
					<p>Välj när du ska utvärdera din lösning:</p>
					<input type="datetime-local" placeholder="Välj datum och tid" v-model="solution.when" />
				</label>

				<button class="btn btn-block btn-primary" @click="save">Spara</button>
			</div>
		</div>
		<button class="btn btn-block btn-primary" @click="clear" v-if="solutions.length">Ta bort alla</button>
	</div>`;

export default {
	props: ['id'],
	template,

	data: () => {
		return {
			solutions: [],
		};
	},

	methods: {
		addSolution(event: any) {
			// @ts-ignore
			this.solutions.unshift({
				summary: event.srcElement.value,
				plan: '',
				when: '',
				haveTried: 'false',
				show: 'true',
			});

			event.srcElement.value = '';
		},
		async clear() {
			const that = this as any;
			const apiContent: APIContent = {};
			apiContent['problemsolving_' + that.id] = { solutions: '' };
			await contentService.putContent(apiContent);

			for (let i = that.solutions.length; i !== -1; i--) {
				that.solutions.splice(i, 1);
			}
		},
		async save() {
			const that = this as any;

			const apiContent: APIContent = {};
			const solutionsCopy = JSON.parse(JSON.stringify(that.solutions));
			for (let i = 0; solutionsCopy.length !== i; i++) {
				solutionsCopy[i].show = 'false';
			}
			apiContent['problemsolving_' + that.id] = { solutions: JSON.stringify(solutionsCopy) };

			if (that.solutions.length === 1) {
				// tslint:disable-next-line
				console.log('Borde visas....');
				that.$emit('action_popup', 'problemsolving_first');
			}

			await contentService.putContent(apiContent);
		},
		toggle(solution: any) {
			if (solution.show === 'true') {
				solution.show = 'false';
			} else {
				solution.show = 'true';
			}
		},
	},

	async mounted() {
		const that = this as any;
		const apiContent = await contentService.getContent(['problemsolving_' + that.id]) || {} as APIContent;

		if (!apiContent['problemsolving_' + that.id]) {
			apiContent['problemsolving_' + that.id] = {
				solutions: '[]',
			};
		}

		const solutionsStr = apiContent['problemsolving_' + that.id].solutions;

		if (solutionsStr) {
			that.solutions = JSON.parse(solutionsStr);
		}
	},

	// We need the watcher, because when the component is created, the prop "initVal" is actually missing
	// It is first loaded later when the server respons with an actual value
	// watch: {
	// 	initValue(newVal: any) {
	// 		// @ts-ignore
	// 		this.curValue = newVal;
	// 	},
	// },
};
