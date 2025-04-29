// const { ApplicationCommandType, AttachmentBuilder, ApplicationCommandOptionType } = require('discord.js')
// const {Role} = require('../../utils/utils')
// const config = require('../../../config.json')
// const {useMainPlayer} = require('discord-player')

// module.exports = {
//     name: 'play',
//     description: '播放音樂',
//     type: ApplicationCommandType.ChatInput,
//     options: [
//         {
//             name: 'song',
//             description: '想播的音樂。',
//             type: ApplicationCommandOptionType.String,
//             required: true
//         }
//     ],
//     music: true,
//     execute: async (interaction) => {
//         const player = useMainPlayer()
//         const query = interaction.options.getString('song', true)

//         const voiceChannel = interaction.member.voice.channel

//         if (!voiceChannel) 
//             return interaction.reply('你必須加入語音頻道。')

//         if (interaction.guild.members.me.voice.channel &&
//             interaction.guild.members.me.voice.channel !== voiceChannel
//         ) return interaction.reply("我已經加入了別的語音頻道。")

//         try {
//             const result = await player.play(voiceChannel, query, {
//                 nodeOptions: {
//                     metadata: {channel: interaction.channel}
//                 }
//             })

//             return interaction.reply(`已將 ${result.track.title} 加入了序列。`)
//         } catch(error) {
//             console.error(error)
//             return interaction.reply('發生錯誤')
//         }
//     }
// }
