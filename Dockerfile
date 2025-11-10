FROM node:18-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm install --production

FROM node:18-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm install
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:18-alpine
WORKDIR /app

ENV NODE_ENV=production

COPY --from=base /app/node_modules ./node_modules
COPY package*.json ./
COPY --from=build /app/dist ./dist
COPY ./.env.example ./

EXPOSE 3000

CMD ["node", "dist/main.js"]
