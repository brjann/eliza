#!/usr/bin/env bash

until cd /srv/dist
do
	echo "Retrying npm run build"
done

cd /srv
npm i
npm run build
