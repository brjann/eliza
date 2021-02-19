// @ts-ignore
import { mapFields } from 'vuex-map-fields';

import worksheet from './worksheet';
import progressDataService from '../services/progressDataService';
import { logout, defaultInstanceId } from '../other/utils';
import messagesButton from './messagesButton';

import subSection from './subSection';
import treatmentInfo from './treatmentInfo';
import privacyNotice from './privacyNotice';

const template = /*html*/`
<div>
	<div v-if="loaded && myPage">
		<worksheet :module-id="String(myPage.moduleId)" :worksheet-id="String(myPage.id)" instance-id="${defaultInstanceId}"></worksheet>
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

				<messages-button>Meddelanden</messages-button>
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
		onMessages() {
			// @ts-ignore
			this.$router.push('/profile/messages');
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
		messagesButton,
	},
};
