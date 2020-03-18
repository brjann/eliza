// @ts-ignore
import { mapFields } from 'vuex-map-fields';

import worksheet from './worksheet';
import progressDataService from '../services/progressDataService';
import { logout } from '../other/utils';

import subSection from './subSection';
import treatmentInfo from './treatmentInfo';
import privacyNotice from './privacyNotice';

const template = /*html*/`
<div>
	<div v-if="loaded && myPage">
		<worksheet :module-id="String(myPage.moduleId)" :worksheet-id="String(myPage.id)" instance-id="00000000-0000-0000-0000-000000000000"></worksheet>
	</div>

	<div v-else-if="loaded">
		<div class="header"><h1 class="text-uppercase">Min sida</h1></div>
		<div class="card container">
			<div class="card-content">

				<center>
					<h1>Min behandlingstid</h1>
					<p/>
					<p>
						<treatment-info></treatment-info>
					</p>
					<br/>
				</center>

				<sub-section title="Support" collapsable>
					<p>
						Vill du få hjälp med verktyget? Väljer du att bli kontaktad kommer vi ringa upp dig inom 1-3 arbetsdagar.
					</p>

					<button class="btn btn-primary">Kontakta mig</button> egetelemtn

					<p>Eller så kan du kontakta projektets koordinator per telefon: 08-888 88 88</p>
				</sub-section>

				<sub-section title="Akut försämrat mående" collapsable>
					<p>
						Om du börjar må akut psykiskt dåligt kan du vända dig till:
					</p>

					<p>
						<strong>Jourmottagningen på Psykiatri Sydväst</strong><br>
						Alla dagar kl 08.00 - 22.00 <br>
						Telefon: 08-585 849 20
					</p>

					<p>
						Övriga tider kan du vända dig till:
					</p>

					<p>
						<strong>Akutmottagningen vid Sankt Görans sjukhus</strong><br>
						Telefon: 08-123 492 00
					</p>
				</sub-section>

				<sub-section title="Om sekretess" collapsable>
					<privacy-notice></privacy-notice>
				</sub-section>

				<button class="btn btn-primary mt-5" @click="onLogout">Logga ut</button>
				<button class="btn btn-secondary" @click="clearAllProgress()">Nollställ konto</button>
			</div>
		</div>
	</div>
</div>`;

type Data = {
	loaded: boolean;
};

export default {
	template,
	data: (): Data => {
		return {
			loaded: false,
		}
	},
	async created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		await thatAny.$store.dispatch('load');
		that.loaded = true;
	},
	methods: {
		onLogout() {
			logout();
		},
		async clearAllProgress() {
			await progressDataService.clearAll();
		},
	},
	computed: {
		...mapFields([
			'specialContent.myPage'
		]),
	},
	components: {
		worksheet,
		subSection,
		treatmentInfo,
		privacyNotice,
	},
};
