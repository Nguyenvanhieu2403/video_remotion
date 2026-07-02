FROM node:24-bookworm
RUN apt-get update && apt-get install -y chromium ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "render.js", "--input", "./input/storyboard.json", "--output", "./output/video.mp4"]
