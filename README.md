# Discord Bot

A Discord bot for a single community server: activity logs, a leveling system, daily check-ins and redeem codes. The bot's messages are in Traditional Chinese.

Built with Node.js, discord.js 14 and MariaDB, from January 2024 to January 2026.

> This project is no longer maintained. The last major update was never finished.

## Features

### Logs

Each of these is posted to a log channel:

- Members joining and leaving the server
- Members joining, leaving and switching voice channels
- Edited and deleted messages
- Role, nickname, username, display name and avatar changes
- Bans and unbans

The bot also warns members who join, leave or switch voice channels 4 times within 6 seconds. Administrators are exempt.

### Leveling

| Source | XP |
|---|---|
| Text message | 6–10 at random, at most once per minute; doubled for server boosters |
| Voice channel | 5 per minute plus bonuses, up to 3,600 per day |

Voice XP is calculated every minute from the state of the channel at that moment:

| Condition | Effect |
|---|---|
| 3 / 4 / 5 or more people in the channel | +10% / +20% / +25% |
| Server booster | +20% |
| Streaming or camera on | +10% |
| 00:00–05:00 (Taipei time) | +10% |
| Weekend | +10% |
| Muted | Only 30% of the XP |
| Deafened, or in the AFK channel | No XP |

Bonuses add up and the result is rounded down, so a single +10% bonus makes no difference on its own.

**Overflow:** reaching level 100 resets the member to level 1 and gives them an Overflow badge and role. There are 8 Overflow tiers; at the last one, the level stops at 100.

### Other

- **Daily check-in:** counts consecutive days. Server boosters can make up for as many as 4 missed days, once every 28 days.
- **Redeem codes:** single-use or multi-use codes that give XP or levels, optionally limited to one role.
- **Statistics:** messages sent and time spent in voice channels.
- **ChatGPT:** ask a question with `!gpt <question>` in the chosen channel. Each question is answered on its own, without earlier messages.

## Commands

| Command | Description | Who can use it |
|---|---|---|
| `/experience-get` | Show a member's level card | Everyone |
| `/statistics-get` | Show a member's statistics | Everyone |
| `/dailycheck` | Check in for the day | Everyone |
| `/code-use` | Redeem a code | Everyone |
| `/clear` | Delete up to 100 messages, optionally from one member | Administrators |
| `/experience-add` | Add XP or levels | Developers |
| `/experience-remove` | Remove XP or levels | Developers |
| `/experience-set` | Set XP or level | Developers |
| `/experience-reset` | Reset one member or the whole server | Developers |
| `/code-generate` | Generate redeem codes | Developers |

"Developers" are the user IDs listed under `devs` in `config.json`.

## Setup

Requires Node.js (developed on 20.11) and MariaDB.

1. Run `npm install`.
2. Create the database and tables with `schema.sql`: `mariadb -u root -p < schema.sql`.
3. In the Discord Developer Portal, turn on the Presence, Server Members and Message Content intents.
4. Fill in `config.json`: the bot token, server ID, client ID, developer IDs, role IDs and channel IDs.
5. Set the database connection in `resources/database.js`. The default is the `discord` database on `127.0.0.1`.
6. To use `!gpt`, put an OpenAI API key in `resources/events/utilities/gpt.js`.
7. Install the fonts in `resources/assests/fonts` on the system. The level card uses them.
8. Run `node main.js`. An `ecosystem.config.js` for PM2 is also included.

Do not commit your token, API key or database password.

## History

This bot was first uploaded to GitHub in May 2026. Before that, versions were kept as backups on Google Drive. The commits from March 2024 to April 2025 were restored from those backups in December 2026 and use the dates of the backups. Private content, such as tokens and IDs, was removed from them.

## License

All rights reserved.
