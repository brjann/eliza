# ELIZA

!!! These instructions are depricated, see readme in docker-repo instead !!!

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

### About the code

As a baseline to this project we use [vue cli service](https://cli.vuejs.org/guide/cli-service.html). Use conventions by default, try to minimize custom configuration.

#### Folders and important files

[directory]
file

[dist] - The compiled files for distribution (this is the actual app that BASS4 uses)
[docs] - Project documentation
[public] - Static files, will be copied to the dist-folder on build time. (The index file will be modified though)
[src] - The application source files
 - [assets] - Non-code source files. Like SCSS, icons etc that can be used by the code and compiled in on various levels
 - [components] - Vue components (Small or large components of a view. Where a view-component in contrast is a full page (kind of))
 - [models] - Typescript interfaces, data structures
 - [services] - Communication with the API
 - [views] - Vue components for full views (in contrast to the partitial views above)
[tests] - Application tests
.browserslistrc - Info to babel about what browers to support how
postcss.config.js - CSS compile config (comes from vue cli service)

### Customize configuration

See [Configuration Reference](https://cli.vuejs.org/config/).
