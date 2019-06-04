#!/usr/bin/env bash

until cd /srv/dist && npm run build
do
	echo "Retrying npm run build"
done
