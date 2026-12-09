FROM nginx:1.30-alpine

COPY site/ /usr/share/nginx/html/

ARG BUILD_VERSION=local
RUN sed -i "s/__BUILD_VERSION__/${BUILD_VERSION}/g" /usr/share/nginx/html/*.html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/health.html || exit 1