# SnippetHaven

A Chrome extension for finding and saving code snippets.

## What it does

SnippetHaven searches public GitHub Gists and Stack Overflow, shows both result lists, and saves or removes snippets using `chrome.storage.sync`.

The Gist search fetches the public Gists feed and filters it in the browser by file content. The Stack Overflow search uses the Stack Exchange API.

## Features

- Search public GitHub Gists
- Search Stack Overflow
- Save snippets
- Remove saved snippets

## Tech stack

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chrome](https://img.shields.io/badge/Chrome-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)

- Vanilla JavaScript and HTML
- Chrome Extensions Manifest V3, version 1.0
- GitHub Gists API
- Stack Exchange API
- No build tool, backend, or own database

## How to run

1. Open `chrome://extensions` in Chrome.
2. Turn on Developer Mode.
3. Choose Load unpacked and select this folder.

## Screenshots

Screenshots to be added.

## Known limitations

- There is no `package.json` and no test setup in the repo.
- The Gist search is basic: it fetches the public Gists feed and filters locally.
- `popup.html` and the `icons/` folder were not reviewed here.
