// const {Events, Client, EmbedBuilder, Message} = require('discord.js')
// const config = require('../../../config.json')
// const client = require('../../../main')

// /**
// * @param {Client} client
// */

// module.exports = {
//     name: Events.VoiceStateUpdate,
//     execute: async (oldState, newState) => {
//         if (newState.member.user.bot || oldState.member.user.bot || oldState.member.user.system || oldState.member.user.system) return

//         if (oldState.channelId===null&&newState.channelId!==null) {
//             const vcUser = newState.member.user
//             const vcChannel = newState.channel
//             const channel = client.channels.cache.get(config.channel.record)

//             channel.send({embeds: [
//                 new EmbedBuilder()
//                 .setColor(0x00DC00)
//                 .setAuthor({ name: vcUser.username, iconURL: vcUser.avatarURL()})
//                 .setDescription(`${vcUser} **加入了語音頻道** ${vcChannel}`)
//                 .setTimestamp()
//             ]})
//         }

//         if (oldState.channelId!==null&&newState.channelId===null) {
//             const vcUser = oldState.member.user
//             const vcChannel = oldState.channel
//             const channel = client.channels.cache.get(config.channel.record)

//             channel.send({embeds: [
//                 new EmbedBuilder()
//                 .setColor(0xDC0000)
//                 .setAuthor({ name: vcUser.username, iconURL: vcUser.avatarURL()})
//                 .setDescription(`${vcUser} **離開了語音頻道** ${vcChannel}`)
//                 .setTimestamp()
//             ]})
//         }

        
//         if (oldState.channelId!==null&&newState.channelId!==null&&(oldState.member.user.id===newState.member.user.id)) {
//             const vcUser = oldState.member.user
//             const channel = client.channels.cache.get(config.channel.record)

//             channel.send({embeds: [
//                 new EmbedBuilder()
//                 .setColor(0xDC0000)
//                 .setAuthor({ name: vcUser.username, iconURL: vcUser.avatarURL()})
//                 .setDescription(`${vcUser} 從 ${oldState.channel} 切換至 ${newState.channel}`)
//                 .setTimestamp()
//             ]})
//         }
//     }
// }