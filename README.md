This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

## Step 1: Start the Metro Server

First, you will need to start **Metro**, the JavaScript _bundler_ that ships _with_ React Native.

To start Metro, run the following command from the _root_ of your React Native project:

```bash
# using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Start your Application

Let Metro Bundler run in its _own_ terminal. Open a _new_ terminal from the _root_ of your React Native project. Run the following command to start your _Android_ or _iOS_ app:

### For Android

```bash
# using npm
npm run android

# OR using Yarn
yarn android
```

### For iOS

```bash
# using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up _correctly_, you should see your new app running in your _Android Emulator_ or _iOS Simulator_ shortly provided you have set up your emulator/simulator correctly.

This is one way to run your app — you can also run it directly from within Android Studio and Xcode respectively.

## Step 3: Modifying your App

Now that you have successfully run the app, let's modify it.

1. Open `App.tsx` in your text editor of choice and edit some lines.
2. For **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Developer Menu** (<kbd>Ctrl</kbd> + <kbd>M</kbd> (on Window and Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (on macOS)) to see your changes!

   For **iOS**: Hit <kbd>Cmd ⌘</kbd> + <kbd>R</kbd> in your iOS Simulator to reload the app and see your changes!

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [Introduction to React Native](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you can't get this to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.

# Splash Screen

- https://github.com/zoontek/react-native-bootsplash
- npx react-native generate-bootsplash ./assets/logo/splashscreen.png --background #000000

# Icon generator

- https://github.com/martiliones/icon-set-creator
- npm run create-appicon

# App versioning

- Run first `npm version major|minor|patch` before building an APK
- Then commit APK onto MangoMusicAPK github repository
- Add the "MangoMusicApk" inside the root folder, this will point to `git@github.com_mangoapp:mang0apps/mango-music-apk.git`

# Git Clone with Submodules

- git clone --recurse-submodules `git@github.com_gmail:richmondzcoca/mangomusic.git`

# Git Local config with Submodules

- git config push.recurseSubmodules on-demand
- git config status.submodulesummary 1
- Open submodule config and add user below. `code .git/modules/mango-music-apk/config`
  [user]
  name = mag0apps
  email = mangoapps7797@gmail.com

# Git Update Submodules

- git submodule update --remote --rebase

# Sample for new changes and version

1. On Root directory, `git add .`
2. `git commit -m {message}`
3. Then run update version, `bun version:major|minor|patch`, this will update the `package.json` on root directory and `mango-music-apk/version.txt` version
4. Change directory to `mango-music-apk` folder
5. `git add .`, `git commit -m Version {version number}`, `git push`
6. Change directory to root folder, `git add .`, `git commit -m Version {version number}`
7. Build the app, upload the apk on to MangoApp google drive
8. Once uploaded, go to root directory, `git add .`, `git commit -m Version {version number}`
9. `git push`, to push root folder

# Material Icon

https://github.com/oblador/react-native-vector-icons/blob/master/glyphmaps/MaterialIcons.json

# Extractor android_vr

https://github.com/yt-dlp/yt-dlp/blob/master/yt_dlp/extractor/youtube.py#L175

# APK Download

https://drive.usercontent.google.com/download?id=19vNn8HKS0J6WTY8D44FefOlcQZparJpz&export=download&confirm=t

# To Build

1. Run `bun build:android`
2. After successful build, open output apk folder `android/app/build/outputs/apk/release`

## Package Patching

## Step 1. Prepare the package for patching

To get started, use `bun patch <pkg>` to prepare the package for patching:

# you can supply the package name

`bun patch react`

# ...and a precise version in case multiple versions are installed

`bun patch react@17.0.2`

# or the path to the package

`bun patch node_modules/react`

## Step 2. Test your changes locally

`bun patch <pkg>` makes it safe to edit the `<pkg>` in `node_modules/` directly, while preserving the integrity of Bun's Global Cache. This works by re-creating an unlinked clone of the package in `node_modules/` and diffing it against the original package in the Global Cache.

## Step 3. Commit your changes

Once you're happy with your changes, run `bun patch --commit <path or pkg>`.
Bun will generate a patch file in `patches/`, update your package.json and lockfile, and Bun will start using the patched package.

## End package patching
