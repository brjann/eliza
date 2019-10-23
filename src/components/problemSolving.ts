import contentService from '../services/contentService';
import { APIContent } from '../models';

const template = /*html*/`
	<div :id="id" class="problemsolving">
		<p><slot></slot></p>
		<input type="text" placeholder="Skriv en lösning här" v-on:keypress.enter="addSolution"/>

		<div class="solution" v-for="solution in solutions">
			<p @click="toggleSolution(solution)" :class="{ showing: solution.show }">
				<span class="solution-summary">{{ solution.summary }}</span>
				<span class="solution-summary-icons">
					<span class="solution-try-count solution-summary-icon" v-if="solution.tryCount">{{ solution.tryCount }}x</span>
					<span v-if="solution.tryCount" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/starActive.svg" alt="Har testat!"/></span>
					<span v-if="!solution.tryCount" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/starInactive.svg" alt="Ej testat"/></span>
					<span v-if="solution.planned" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/clockActive.svg" alt="Planerad!"/></span>
					<span v-if="!solution.planned" class="solution-summary-icon"><img class="icon-problemsolving" src="icons/problemsolving/clockInactive.svg" alt="Ej planerad"/></span>
				</span>
			</p>

			<div v-if="solution.show">
				<label>
					<p v-if="!solution.planned">Planera när, var och hur det ska göras:</p>
					<p v-if="solution.planned">Jag ska:</p>
				</label>
				<textarea rows="3" placeholder="Skriv din plan här" v-model="solution.plan"></textarea>

				<div v-if="!solution.showReview" id="planningAndTryingDiv">
					<label>
						<p v-if="!solution.planned">Välj när du ska utvärdera din lösning:</p>
						<p v-if="solution.planned">Utvärdera senast:</p>
					</label>
					<input type="datetime-local" placeholder="Välj datum och tid" v-model="solution.when" />

					<button class="btn btn-block btn-primary" @click="save(solution)" v-if="!solution.planned">Spara</button>
					<button class="btn btn-block btn-primary" @click="trySolution(solution)" v-if="solution.planned && !solution.tryCount">Har testat</button>

					<div class="horizontal-button-group">
						<div><button class="btn btn-block btn-secondary" @click="trySolution(solution)" v-if="solution.tryCount">Testa igen</button></div>
						<div><button class="btn btn-block btn-primary" @click="review(solution)" v-if="solution.tryCount">Utvärdera</button></div>
					</div>
				</div>

				<div v-if="solution.showReview" id="reviewDiv">
					<label>
						<p>Hur kände du dig när du gjorde det?</p>
					</label>
					<div class="review-group">
						<div class="review-group-item" :class="{ checked: isOptionSelected(reviewOption, solution) }" @click="toggleReviewOption(solution, reviewOption)" v-for="reviewOption in reviewOptions">
							<img v-if="!isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/problemsolving/checkInactive.svg"/>
							<img v-if="isOptionSelected(reviewOption, solution)" class="icon-review-option" src="icons/problemsolving/checkActive.svg"/>
							<label>{{ reviewOption }}</label>
						</div>
					</div>

					<label>
						<p>Utveckla gärna:</p>
					</label>
					<textarea rows="3" placeholder="Skriv din text här" v-model="solution.reviewText"></textarea>

					<button class="btn btn-block btn-primary" @click="saveReview(solution)">Spara</button>
				</div>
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
			reviewOptions: ['Glad', 'Hoppfull', 'Ledsen', 'Skeptisk', 'Lugn', 'Fokuserad', 'Orolig', 'Splittrad']
		};
	},

	methods: {
		addSolution(event: any) {
			// @ts-ignore
			this.solutions.unshift({
				summary: event.srcElement.value,
				plan: '',
				when: '',
				show: true,
				tryCount: 0,
				planned: false,
				showReview: false,
				reviewText: '',
				reviewOptions: []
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
		async save(solution: any) {
			const that = this as any;

			solution.planned = true;

			if (that.solutions.length === 1) {
				that.$emit('action_popup', 'problemsolving_first');
			}

			await that.putContent();
		},

		async saveReview(solution: any) {
			const that = this as any;

			solution.showReview = false;
			solution.show = false;

			that.$emit('action_popup', 'problemsolving_reviewed');
			await that.putContent();
		},
		async trySolution(solution: any) {
			const that = this as any;

			solution.tryCount += 1;
			that.$emit('action_popup', 'problemsolving_tried');

			await that.putContent();
		},
		async review(solution: any) {
			solution.showReview = true;
		},
		async putContent() {
			const that = this as any;

			const apiContent: APIContent = {};
			const solutionsCopy = JSON.parse(JSON.stringify(that.solutions));
			for (let i = 0; solutionsCopy.length !== i; i++) {
				solutionsCopy[i].show = false;
				solutionsCopy[i].showReview = false;
			}
			apiContent['problemsolving_' + that.id] = { solutions: JSON.stringify(solutionsCopy) };

			await contentService.putContent(apiContent);
		},
		toggleSolution(solution: any) {
			if (solution.show) {
				solution.show = false;
			} else {
				solution.show = true;
			}
		},
		toggleReviewOption(solution: any, option: string) {
			const existingIndex = solution.reviewOptions.indexOf(option);

			if (existingIndex !== -1) {
				solution.reviewOptions.splice(existingIndex, 1);
			} else {
				solution.reviewOptions.push(option);
			}
		},
		isOptionSelected(option: string, solution:any) {
			return solution.reviewOptions.includes(option)
		}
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
	}
};
