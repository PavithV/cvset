FROM node:22-bookworm-slim

# Only the TeX Live parts the resumake templates use, to keep the image small
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    texlive-latex-base \
    texlive-latex-recommended \
    texlive-latex-extra \
    texlive-fonts-recommended \
    texlive-xetex \
    lmodern \
    cm-super \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY server.js .

USER node
ENV NODE_ENV=production PORT=8080
EXPOSE 8080
CMD ["node", "server.js"]
