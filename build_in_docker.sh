#!/usr/bin/env bash

until cd /srv/dist
do
	echo "Retrying npm run build"
done

cd /srv
npm ci
npm run build

# Set the owner on dist and node_modules to the same as the root folder
# We do this since this script is usually ran by docker and hence
# the files will get owned by root, and that screws things up
# when we want to work with them as a regular user
chown -R `stat . -c %u:%g` ./node_modules
chown -R `stat . -c %u:%g` ./dist

