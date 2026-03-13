FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json ./
COPY shared/package.json shared/
COPY frontend/package.json frontend/

RUN npm install --workspaces

COPY shared/ shared/
COPY frontend/ frontend/
COPY tsconfig.base.json ./

RUN cd shared && npm run build
RUN cd frontend && npm run build

FROM nginx:alpine
COPY --from=builder /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
