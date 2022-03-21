import Vue from 'vue';
import VueRouter from 'vue-router';
import ReportHome from './components/reportHome';
import LoadOverlay from './components/loadOverlay';

// @ts-ignore
Vue.use(VueRouter);

const router = new VueRouter({
	// @ts-ignore
	routes: [
		{
			path: '/',
			name: 'reportHome',
			component: ReportHome,
		}
	],
});

const app = new Vue({
	// @ts-ignore
	router,
	components: {
		LoadOverlay,
	},
	methods: {
	}
});

app.$mount('#report_app');
