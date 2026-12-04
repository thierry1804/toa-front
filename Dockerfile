FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL
ARG VITE_MERCURE_URL
ARG VITE_APP_NAME
ARG VITE_MAPTILER_KEY

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_MERCURE_URL=$VITE_MERCURE_URL
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_MAPTILER_KEY=$VITE_MAPTILER_KEY

RUN npm run build

FROM nginx:stable-alpine AS serve

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
