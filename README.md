# Homigo

Your local friend abroad. An AI student buddy app for international students. Pick a country and chat with that country's buddy, who helps with cheap food, student deals, making friends, transport, paperwork, part-time work rules, culture and emergencies.

| Country | Buddy | Country | Buddy |
|---|---|---|---|
| Malaysia | Aina | Japan | Haruto |
| United States | Jordan | Germany | Jonas |
| United Kingdom | Ollie | Russia | Dasha |
| Australia | Mia | China | Wei |
| France | Léa | Turkey | Elif |
| | | South Korea | Minjun |

## How it fits together

- `app/`: the phone app (Expo / React Native, works on iPhone and Android).
- `server/`: a small Node server that talks to the Claude API. It holds your API key, so the key never ships inside the app.
- Each buddy's personality and local knowledge is in `server/buddies.js`. Edit it to change how a buddy talks or what it knows.

## Run it

You need Node.js 20+ and the **Expo Go** app on your phone.

### 1. Start the server

```bash
cd server
npm install
export ANTHROPIC_API_KEY=sk-ant-...   # from console.anthropic.com
npm start
```

### 2. Start the app

Find your computer's local IP address (e.g. `192.168.1.20`). Your phone must be on the same Wi-Fi.

```bash
cd app
npm install
npx expo install --fix
EXPO_PUBLIC_API_URL=http://192.168.1.20:8787 npx expo start
```

Scan the QR code with your phone camera (iPhone) or the Expo Go app (Android).

## Publishing to the App Store / Play Store

1. Deploy `server/` somewhere public (Render, Railway, Fly.io) and set `ANTHROPIC_API_KEY` there.
2. Build the app with that URL: `EXPO_PUBLIC_API_URL=https://your-server.com npx eas build`.
3. Submit with `npx eas submit`.

Before going public, add sign-in or rate limiting to the server, since every chat costs API credits.
