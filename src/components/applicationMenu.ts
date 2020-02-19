// @ts-ignore
import { mapFields } from 'vuex-map-fields';

const template = `
	<div id="footer" class="on-top-of-overlay order-3 order-sm-3 order-md-3 order-lg-1 order-xl-1">
		<div class="menu-items">
			<router-link to="/" :class="routerLinkActiveClass('carousel')">
				<img src="icons/huvudspar.svg" alt="Huvudmeny" class="menu-icon">
				<span>Huvudmeny</span>
			</router-link>

			<router-link to="/key-exercises" :class="routerLinkActiveClass(['key-exercise', 'progress-key-exercise'])">
				<img src="icons/nyckelovningar.svg" alt="Verktyg" class="menu-icon">
				<span>Verktyg</span>
			</router-link>

			<router-link to="/profile">
				<img src="icons/minprofil.svg" alt="Min Profil" class="menu-icon">
				<span>Min profil</span>
			</router-link>
		</div>
	</div>
`;

type Data = {
};

export default {
	props: {
		index: Number,
	},
	template,
	data: (): Data => {
		return {
		}
	},
	created() {
		// const that = this as unknown as Data;
		// const thatAny = this as any;

		// eventBus.$on('sectionFooterMenuSet', thatAny.onSet);
	},
	mounted() {
	},
	destroyed() {
		// const that = this as any;
		// eventBus.$off('sectionFooterMenuSet', that.onSet);
	},
	methods: {
		routerLinkActiveClass(exerciseType: string | string[]) {
			const thatAny = this as any;

			if (!Array.isArray(exerciseType)) {
				exerciseType = [exerciseType];
			}

			if (exerciseType.includes(thatAny.activeExerciseType)) {
				return 'router-link-exact-active';
			} else {
				return '';
			}
		}
	},
	computed: {
		...mapFields(['activeExerciseType']),
	},
	components: {
	},
};
