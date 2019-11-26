const template = `
    <div class="sleep-window sleep-window-estimate">
		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0" for="sleepWindowEstimateGoToBed">När brukar du gå och lägga dig?</label>
			<input class="flex-shrink-1" id="sleepWindowEstimateGoToBed" name="sleepWindowEstimateGoToBed"/>
		</div>

		<div class="card-section d-flex align-items-center">
			<label class="flex-shrink-0 w-75 mb-0" for="sleepWindowEstimateWakeUp">När brukar du gå upp?</label>
			<input class="flex-shrink-1" id="sleepWindowEstimateWakeUp" name="sleepWindowEstimateWakeUp"/>
		</div>
    </div>
`;

type SleepWindowEstimateData = {
};

export default {
    props: {
	},
	template,
	data: (): SleepWindowEstimateData => {
		return {
		}
	},
	components: {
	},
	mounted() {
	},
	methods: {
	},
};
