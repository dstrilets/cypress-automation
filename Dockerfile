FROM cypress/included:15.0.0

WORKDIR /app

COPY package*.json ./

RUN CYPRESS_INSTALL_BINARY=0 npm ci

COPY . .

ENTRYPOINT ["npx", "cypress", "run"]

CMD ["--browser", "firefox", "--config-file", "cypress.qauto.config.js"]
