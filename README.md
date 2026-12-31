# RepositoryOS

A GitHub-connected desktop workspace with a browser-based OS shell for phone and desktop.

## Desktop

- Animated boot screen, desktop shortcuts, Start menu, taskbar and live clock.
- Draggable File Explorer and Settings windows.
- Midnight, Ocean and Forest themes.
- Public repository search and file/folder previews.

## GitHub connection

RepositoryOS supports GitHub OAuth App Device Flow. Create an OAuth App in GitHub Developer settings, enable **Device Flow**, and enter its Client ID in Connect GitHub. The app asks GitHub to authorize the account and then lists repositories the account can access. The client secret is not used. Access tokens are held in memory for the current page session and are not saved to local storage; refreshing the page returns to Guest mode.

The device flow is intended for constrained-device/headless experiences. Review the GitHub authorization screen and only enter the displayed code at `https://github.com/login/device`. RepositoryOS requests `read:user` and `repo` permissions so it can list private repositories and support future repository operations. Review the permissions GitHub displays before approving.

## Run

Open `index.html` in a modern browser. GitHub API rate limits may apply to unauthenticated public searches.
