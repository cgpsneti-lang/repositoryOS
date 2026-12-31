# RepositoryOS

A GitHub-connected desktop workspace with a browser-based OS shell for phone and desktop.

## Desktop

- Animated boot screen, desktop shortcuts, Start menu, taskbar and live clock.
- Draggable File Explorer and Settings windows.
- Midnight, Ocean and Forest themes.
- Public repository search and file/folder previews.

## Launch in GitHub Codespaces

1. Open the repository on GitHub.
2. Tap **Code** → **Codespaces** → **Create codespace on main**.
3. Wait for the workspace to start. The included configuration runs RepositoryOS on port 3000 and opens its browser preview.
4. Use the preview URL provided by Codespaces. This is a private development preview, not GitHub Pages or a public deployment.

You can also run it locally with Node.js 18 or newer:

```sh
npm start
```

Then open `http://localhost:3000`.

## GitHub connection

RepositoryOS supports GitHub OAuth App Device Flow. Create an OAuth App in GitHub Developer settings, enable **Device Flow**, and enter its Client ID in Connect GitHub. The app asks GitHub to authorize the account and then lists repositories the account can access. The client secret is not used. Access tokens are held in memory for the current page session and are not saved to local storage; refreshing the page returns to Guest mode.

This no-deployment build uses GitHub's Device Flow. GitHub primarily recommends Device Flow for constrained/headless apps and recommends the web flow with PKCE for ordinary browser apps when practical. Only enter the displayed code at `https://github.com/login/device` after checking that the request is for RepositoryOS. RepositoryOS requests `read:user` and `repo`; the `repo` scope is broad and grants read/write access to private repositories. Review the permissions GitHub displays before approving.
