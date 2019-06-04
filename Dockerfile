FROM node:11

WORKDIR /srv

COPY . /srv/

RUN npm i

# We do this because the mounting of the dist folder
# happens after the build is complete, so this script
# needs to wait for the folder to become available
CMD ./build_in_docker.sh
