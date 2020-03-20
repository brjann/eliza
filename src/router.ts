import Vue from 'vue';
import VueRouter from 'vue-router';
import Home from './components/home';
import KeyExercises from './components/keyExercises';
import Profile from './components/profile';
import Worksheet from './components/worksheet';
import Review from './components/review';

// @ts-ignore
Vue.use(VueRouter);

export function createDefaultRouter() {
	const routes = [
		{
			path: '/',
			name: 'home',
			component: Home,
		},
		{
			path: '/key-exercises',
			name: 'key-exercises',
			component: KeyExercises,
		},
		{
			path: '/profile',
			name: 'profile',
			component: Profile,
		},
		{
			path: '/worksheet/:moduleId/:worksheetId/:instanceId?',
			name: 'worksheet',
			component: Worksheet,
		},
		{
			path: '/review',
			name: 'review',
			component: Review,
		}
	];

	return new VueRouter({
		// @ts-ignore
		routes,
	});
}

export function createReviewRouter() {
	const routes = [
		{
			path: '/',
			name: 'review',
			component: Review,
		},
		{
			path: '/worksheet/:moduleId/:worksheetId/:instanceId?',
			name: 'worksheet',
			component: Worksheet,
		},
	];

	return new VueRouter({
		// @ts-ignore
		routes,
	});
}
