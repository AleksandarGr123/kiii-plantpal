FROM nginxinc/nginx-unprivileged:1.27-alpine

ENV BACKEND_URL=http://backend:5001

COPY nginx.conf.template /etc/nginx/templates/default.conf.template

COPY index.html app.js style.css /usr/share/nginx/html/

COPY config.docker.js /usr/share/nginx/html/config.js

EXPOSE 8080
