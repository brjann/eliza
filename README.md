# ELIZA

## Project setup

### Install dependencies

    npm i

### Connect to BASS docker

First you must install dependencies and build this Eliza application (see other sections).

First create your docker-compose.dev.yml in the bass docker folder, see the example for how it could be done.

Then i bass docker repo, do:

1)

    docker-compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d

2) Wait for everything to start.
3) Make sure you've ran the migrations (go to http://localhost/dev/).
4) Log into BASS4 on http://dev.localhost:3000
5) Manually change the URL to http://dev.localhost:3000/user/ui

### Compiles and minifies for production

    npm run build

### Compiles for development and rebuilds upon file changes

    npm run build:dev

### Compiles and hot-reloads for development

This only works for local development, does not work for hosting via the Clojure app.

    npm run serve


### Run your tests

    npm run test

### Lints and fixes files

    npm run lint

### Run your end-to-end tests

    npm run test:e2e

### Run your unit tests

    npm run test:unit

### Customize configuration

See [Configuration Reference](https://cli.vuejs.org/config/).
