#!/usr/bin/env bash

until cd /srv/dist
do
	echo "Retrying npm run build"
done

cd /srv
npm ci
npm run build
