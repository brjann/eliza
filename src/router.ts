import Vue from 'vue';
import Router from 'vue-router';
import Home from '@/views/Home.vue';

Vue.use(Router);

export default new Router({
	mode: 'history',
	base: process.env.BASE_URL,
	routes: [
		{
			path: '/',
			name: 'home',
			component: Home,
		},
		{
			path: '/key-exercises',
			name: 'key-exercises',
			// route level code-splitting
			// this generates a separate chunk (key-exercises.[hash].js) for this route
			// which is lazy-loaded when the route is visited.
			component: () => import(/* webpackChunkName: "key-exercises" */ './views/KeyExercises.vue'),
		},
		{
			path: '/profile',
			name: 'profile',
			component: () => import(/* webpackChunkName: "profile" */ './views/Profile.vue'),
		},
		{
			path: '/worksheet/:moduleId/:worksheetId',
			name: 'worksheet',
			component: () => import(/* webpackChunkName: "worksheet" */ './views/Worksheet.vue'),
		},
	],
});
