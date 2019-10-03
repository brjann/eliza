FROM node:12

WORKDIR /srv

# We do this because the mounting of the dist folder
# happens after the build is complete, so this script
# needs to wait for the folder to become available
CMD ./build_in_docker.sh
