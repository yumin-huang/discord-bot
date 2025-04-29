// const client = require('./main.js')
// const { Player, GuildQueueEvent } = require('discord-player');
// const { SpotifyExtractor } = require('@discord-player/extractor');

// const player = new Player(client, {
//     ytdlOptions: {
//         quality: 'highestaudio',
//         highWaterMark: 1 << 25
//     }
// });

// client.once('ready', async () => {

//     console.log('✅ 機器人已準備，載入 SoundCloud Extractor');
//     await player.extractors.loadMulti([SpotifyExtractor]); // 🔹 確保在 client ready 後載入
// });

// player.events.on(GuildQueueEvent.PlayerStart, async (queue, track) => {
//     const { channel } = queue.metadata;
//     await channel.send(`🎵 現在正在播放：**${track.title}**`);
// });

// player.events.on(GuildQueueEvent.PlayerFinish, async (queue, track) => {
//     const { channel } = queue.metadata;
//     await channel.send(`🎵 **${track.title}** 播放完畢！`);
// });

// module.exports = player;
