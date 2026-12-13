# Jagruti Tiffin Service App

This is a **tiffin delivery app** (home-cooked meal delivery).

## Tech stack

- **React Native + Expo** (TypeScript), runs on Android, iOS and **web**
- **Expo Router** for navigation — screens live in `src/app/`
- **Supabase** for the backend (`@supabase/supabase-js`)
  - `@react-native-async-storage/async-storage` stores the login session
  - `react-native-url-polyfill` is needed for Supabase on React Native (import `react-native-url-polyfill/auto` before creating the client)

## How to work on this code

- **Keep code simple.** Prefer plain, readable code over clever abstractions.
- **Write clear comments** that explain what each screen, function and non-obvious block does.
- **Ask me before making big changes** — e.g. new libraries, restructuring folders, changing the database schema, or rewriting existing screens. Small fixes are fine without asking.
- Never commit Supabase keys or other secrets; keep them in a `.env` file (use `EXPO_PUBLIC_` variables for values the app needs).

## Run the app

```bash
npx expo start        # then press w (web), a (Android) or scan the QR code with Expo Go
npx expo start --web  # web only
```

## Expo guidance

@AGENTS.md
