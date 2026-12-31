# Sur Caminantes V27.3: Nuxt SSR real en Node (no prerender estático).
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
# Temporary workaround for incomplete cross-platform npm lockfiles.
# Only removes the copied lockfile in the isolated build stage.
RUN rm -f package-lock.json && npm install --include=optional --no-audit --no-fund
# Normalize macOS decomposed Unicode filenames inside the Linux build only.
RUN node -e 'const fs=require("node:fs"),p=require("node:path");function walk(dir){for(const name of fs.readdirSync(dir)){const old=p.join(dir,name),next=p.join(dir,name.normalize("NFC"));if(old!==next){if(fs.existsSync(next))throw Error("Unicode filename collision: "+old);try{fs.renameSync(old,next)}catch(e){if(e.code!=="EXDEV")throw e;fs.cpSync(old,next,{recursive:true,force:false,errorOnExist:true,verbatimSymlinks:true});fs.rmSync(old,{recursive:true})}}if(fs.lstatSync(next).isDirectory())walk(next)}}walk("public");const photo="public/assets/images/web-optimizadas/Sendero Río Espolón/_DSC3880.jpg";if(!fs.existsSync(photo))throw Error("Missing public photo: "+photo);console.log("Public photo paths normalized")'
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=80
COPY --from=build /app/.output/ ./.output/
# Static files must be readable even when the source was extracted with umask 077.
RUN chmod -R a+rX,go-w /app/.output/public
EXPOSE 80
CMD ["node", ".output/server/index.mjs"]
